import * as csv from "csv";
import fs from "fs";
import { stdin as input, stdout as output } from "process";
import tldts from "tldts";
import { EnrichedCompany } from "./types";

function isFailedHost(hostname: string) {
  return (
    hostname.includes("linkedin.com") ||
    hostname.includes("google.com") ||
    hostname.includes("bing.com") ||
    hostname.includes("facebook.com") ||
    hostname.includes("twitter.com") ||
    hostname.includes("instagram.com") ||
    hostname.includes("tiktok.com") ||
    hostname.includes("pinterest.com") ||
    hostname.includes("reddit.com") ||
    hostname.includes("quora.com") ||
    hostname.includes("youtube.com") ||
    hostname.includes("twitch.tv") ||
    hostname.includes("snapchat.com") ||
    hostname.includes("whatsapp.com") ||
    hostname.includes("telegram.org") ||
    hostname.includes("discord.com") ||
    hostname.includes("github.com") ||
    hostname.includes("gitlab.com") ||
    hostname.includes("bitbucket.org") ||
    hostname.includes("stackoverflow.com") ||
    hostname.includes("medium.com") ||
    hostname.includes("reddit.com") ||
    hostname.includes("quora.com") ||
    hostname.includes("wikipedia.org") ||
    hostname.includes("imdb.com") ||
    hostname.includes("yelp.com") ||
    hostname.includes("tripadvisor.com") ||
    hostname.includes("zomato.com") ||
    hostname.includes("foursquare.com") ||
    hostname.includes("yelp.com") ||
    hostname.includes("tripadvisor.com") ||
    hostname.includes("zomato.com") ||
    hostname.includes("foursquare.com") ||
    hostname.includes("ete.com") ||
    hostname.includes("societe.com")
  );
}

function cleanWords(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .split(" ")
    .map((w) => w.trim());
}

function frenchCommonNames() {
  const feminineNames = JSON.parse(
    fs.readFileSync(
      "static/Noms communs, féminin singulier (complet).json",
      "utf-8",
    ),
  );
  const masculineNames = JSON.parse(
    fs.readFileSync(
      "static/Noms communs, masculin singulier (complet).json",
      "utf-8",
    ),
  );
  return [...feminineNames, ...masculineNames, "france"].map((s) =>
    s.trim().toLowerCase(),
  );
}

const names = frenchCommonNames();

const companiesKeywords: [string[], string][] = [];

input
  .pipe(csv.parse({ columns: true }))
  .map((row: EnrichedCompany) => {
    if (row.hostname !== "") {
      companiesKeywords.push([cleanWords(row.company), row.hostname]);
    }
    return row;
  })
  .map((row: EnrichedCompany) => ({
    ...row,
    company: row.company,
    hostname: isFailedHost(row.hostname) ? "" : row.hostname,
    keyword:
      cleanWords(row.company).find((w) => !names.includes(w) && w.length > 2) ||
      "",
  }))
  .map((row: EnrichedCompany & { keyword: string }) => {
    if (row.hostname !== "" || row.keyword === "") {
      return row;
    }

    const found = companiesKeywords.find((keywords) =>
      keywords.includes(row.keyword),
    );

    if (!found) {
      return row;
    }

    const [_, hostname] = found;
    return { ...row, hostname };
  })
  .map((row: EnrichedCompany) => ({
    ...row,
    domain: tldts.getDomain(row.hostname),
  }))
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
