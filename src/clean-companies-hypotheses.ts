import { parse } from "csv/sync";
import * as csv from "csv";
import { stdout as output } from "process";
import fs from "fs";
import { CleanCompany } from "./types";

const PREFIXES = [`first.last`, `firstlast`, `f.last`, `flast`];

function priority(h: string): number {
  const hasAt = h.includes("@");
  const hasFirst = h.includes("first");
  const hasLast = h.includes("last");

  if (hasAt && hasFirst && hasLast) {
    return 0;
  }

  if (hasAt) {
    return 1;
  }

  return 2;
}

function isFreeDomain(h: string): boolean {
  return !h.includes("gmail") && !h.includes("free") && !h.includes("outlook");
}

function hypothesisFromDomain(domain: string): string[] {
  return PREFIXES.map((p) => `${p}@${domain}`);
}

function toDeduplicated<T>(array: T[]): T[] {
  const seen = new Set();
  const dedup = [];

  for (const a of array) {
    if (seen.has(a)) {
      continue;
    }
    seen.add(a);
    dedup.push(a);
  }

  return dedup;
}

const filepath = process.argv[2];
const file = fs.readFileSync(filepath, "utf-8");
const data = parse(file, { columns: true });

const hypothesesByKeyword: Map<string, Set<string>> = new Map();
data.forEach((row: CleanCompany) => {
  if (row.keyword.trim() === "") {
    return;
  }
  const existing = hypothesesByKeyword.get(row.keyword.trim());
  const current = new Set(row.hypotheses.trim().split(" "));
  if (current.size === 0) {
    return;
  }
  const extended = existing === undefined ? current : existing.union(current);
  hypothesesByKeyword.set(row.keyword, extended);
});

const stringifyer = csv.stringify({ header: true });
stringifyer.pipe(output);

const cleanedHypothesesByKeyword = new Map(
  Array.from(hypothesesByKeyword.entries()).map(([keyword, hypotheses]) => [
    keyword,
    toDeduplicated(
      Array.from(hypotheses)
        .filter((h) => h !== "")
        .filter(isFreeDomain)
        .toSorted((a, b) => priority(a) - priority(b))
        .flatMap((h) =>
          ["com", "fr", "net", "eu", "io", "space"].some(
            (ext) => ext === h.split(".").slice(-1)[0],
          )
            ? h.includes("@")
              ? PREFIXES.some((p) => p === h.split("@")[0])
                ? [h]
                : []
              : hypothesisFromDomain(h)
            : [],
        ),
    ),
  ]),
);

data.forEach((row: CleanCompany) => {
  const extended = cleanedHypothesesByKeyword.get(row.keyword.trim());
  const hypotheses =
    extended === undefined ? row.hypotheses : extended.join(" ");
  stringifyer.write({ ...row, hypotheses });
});
