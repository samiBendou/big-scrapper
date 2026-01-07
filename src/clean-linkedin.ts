import * as csv from "csv";
import { stdout as output, stdin as input } from "process";
import { LinkedinContact, ScrappedContact } from "./types";

const EMOJI_PATTERN =
  /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2702}-\u{27B0}\u{24C2}-\u{1F251}]/gu;

function cleaned(s: string) {
  return s
    .replace(EMOJI_PATTERN, "")
    .replace(/\s+/, " ")
    .replace(/,/g, ";")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const uniqueLinkedins = new Set<string>();

input
  .pipe(csv.parse({ columns: true }))
  .map((row: LinkedinContact) => ({
    name: cleaned(row.name),
    subtitle: cleaned(row.subtitle),
    info: cleaned(row.info),
    location: cleaned(row.location),
    linkedin: row.linkedin.split("?")[0],
    job: "",
    company: "",
  }))
  .filter((row: LinkedinContact) => {
    if (!row.linkedin.includes("linkedin.com/in")) {
      return false;
    }

    if (uniqueLinkedins.has(row.linkedin)) {
      return false;
    }
    uniqueLinkedins.add(row.linkedin);
    return true;
  })
  .map((row: LinkedinContact & ScrappedContact) => {
    const re = /current:\s+(.+)\s+at\s+(\w+([\s&]+\w+)*(\s+\(.+\))?)(\.\.\.)?/;
    const matches = row.info.match(re);

    if (matches === null) {
      return row;
    }

    if (matches[5] !== undefined) {
      return { ...row, job: matches[1] };
    }

    return { ...row, job: matches[1], company: matches[2] };
  })
  .map((row: LinkedinContact & ScrappedContact) => {
    if (row.job !== "" && row.company !== "") {
      return row;
    }

    const re = /(.+)?\s+(at|chez|pour|@)\s+(\w+([\s&]+\w+)*(\s+\(.+\))?)/;
    const matches = row.subtitle.match(re);

    if (matches === null) {
      return row;
    }

    return { ...row, job: matches[1], company: matches[3] };
  })
  .map((row: LinkedinContact & ScrappedContact) => {
    if (row.job !== "" && row.company !== "") {
      return row;
    }

    const re = /past:\s+(.+)\s+at\s+(\w+([\s&]+\w+)*(\s+\(.+\))?)(\.\.\.)?/;
    const matches = row.info.match(re);

    if (matches === null) {
      return row;
    }

    if (matches[5] !== undefined) {
      return { ...row, job: matches[1] };
    }

    return { ...row, job: matches[1], company: matches[2] };
  })
  .filter(
    (row: LinkedinContact & ScrappedContact) => !!row.job && !!row.company,
  )
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
