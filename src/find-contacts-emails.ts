import * as csv from "csv";
import { parse } from "csv/sync";
import fs from "fs";
import dns from "dns/promises";
import { stdin as input, stdout as output } from "process";
import { CleanCompany, FullContact } from "./types";

async function findBestMX(domain: string): Promise<string | null> {
  try {
    const records = await dns.resolveMx(domain);
    if (!records || records.length === 0) {
      return null;
    }
    return records.reduce(
      (prev, curr) => (prev.priority < curr.priority ? prev : curr),
      records[0],
    ).exchange;
  } catch (err) {
    console.error(`Error resolving MX records for ${domain}: ${err}`);
    return null;
  }
}

async function isValidEmail(email: string): Promise<boolean> {
  try {
    const res = await fetch(`https://api.mails.so/v1/validate?email=${email}`, {
      method: "GET",
      headers: {
        "x-mails-api-key": apiKey,
      },
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}: ${await res.text()}`);
    }

    const json = await res.json();
    const data = json.data;
    if (
      !data.isv_domain ||
      !data.isv_nocatchall ||
      data.reason === "no_connect"
    ) {
      console.error(`Blacklisting ${email} domain`);
      domainBlacklist.set(email.split("@")[1], true);
    }

    if (data.result !== "deliverable") {
      console.error(`${email} is ${data.result} reason: ${data.reason}`);
      return false;
    }
    console.error(data);
    return data.isv_noblock && data.isv_nogeneric && data.isv_nogeneric;
  } catch (err) {
    console.error(`Error verifying email ${email}: ${err}`);
    return false;
  }
}

function applyHypothesis(row: FullContact, pattern: string): string {
  const [address, domain] = pattern.split("@");
  if (address.includes("first")) {
    if (row.firstName.includes("last")) {
      console.error(`Name containing forbidden string ${row.firstName}`);
      return "";
    }

    return `${address
      .replace("first", row.firstName)
      .replace("last", row.lastName)}@${domain}`;
  }

  if (address.includes("f")) {
    if (row.firstName.includes("last")) {
      console.error(`Name containing forbidden string ${row.firstName}`);
      return "";
    }

    return `${address.replace("f", row.firstName).replace("last", row.lastName)}@${domain}`;
  }

  if (address.includes("last")) {
    return `${address.replace("last", row.lastName)}@${domain}`;
  }

  console.error(`Invalid pattern ${address}`);
  return "";
}

async function hasValidMx(domain: string): Promise<boolean> {
  const existing = domainMx.get(domain);

  if (existing === "") {
    return false;
  }

  if (existing !== undefined) {
    return true;
  }

  const mx = await findBestMX(domain);
  domainMx.set(domain, mx || "");
  if (mx === null) {
    return false;
  }

  return true;
}

const EXCLUDED_DOMAINS = ["akka.eu", "siemensgamesa.com", "navalstar.com"];

const domainMx = new Map<string, string>();
const domainBlacklist = new Map<string, boolean>();

const apiKey = process.argv[3];
const rejectedFilepath = process.argv[4];
const rejected = new Set(
  fs
    .readFileSync(rejectedFilepath, "ascii")
    .split("\n")
    .map((s) => s.trim()),
);
const acceptedFilepath = process.argv[5];
const accepted = new Set(
  fs
    .readFileSync(acceptedFilepath, "ascii")
    .split("\n")
    .map((s) => s.trim()),
);

const filepath = process.argv[2];
const file = fs.readFileSync(filepath, "utf-8");
const data = parse(file, { columns: true });
const scores: Map<string, number> = new Map();
const hypothesesByKeyword: Map<string, string[]> = new Map();
const keywordsByComapny: Map<string, string> = new Map();
data.forEach((row: CleanCompany) => {
  const hypotheses = row.hypotheses.split(" ");
  if (row.keyword.trim() === "") {
    return;
  }
  keywordsByComapny.set(row.company, row.keyword);
  hypothesesByKeyword.set(row.keyword, hypotheses);
  hypotheses.forEach((hypothesis) => scores.set(hypothesis, 0));
});

input
  .pipe(csv.parse({ columns: true }))
  .map(async (row: FullContact) => {
    console.error(`*** Testing ${row.name} ***`);
    const keyword = keywordsByComapny.get(row.company)!;
    const hypotheses = hypothesesByKeyword.get(keyword);
    if (!hypotheses) {
      console.error(`No hypothesis found for ${row.name}`);
      return { ...row, email: "" };
    }

    const sorted = hypotheses.toSorted(
      (a, b) => scores.get(b)! - scores.get(a)!,
    );
    for (const hypothesis of sorted) {
      const domain = hypothesis.split("@")[1];
      const email = applyHypothesis(row, hypothesis);

      if (EXCLUDED_DOMAINS.some((d) => domain === d)) {
        console.error(`Exluded domain: ${domain}`);
        continue;
      }

      if (rejected.has(email)) {
        console.error(`${email} already rejected`);
        continue;
      }

      if (accepted.has(email)) {
        scores.set(hypothesis, scores.get(hypothesis)! + 1);
        console.error(`${email} already ACCEPTED`);
        return { ...row, email };
      }

      if (!(await hasValidMx(domain))) {
        continue;
      }

      if (domainBlacklist.get(domain)) {
        continue;
      }

      if (await isValidEmail(email)) {
        scores.set(hypothesis, scores.get(hypothesis)! + 1);
        return { ...row, email };
      }
    }
    return { ...row, email: "" };
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
