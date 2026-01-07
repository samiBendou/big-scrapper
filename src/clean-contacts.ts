import * as csv from "csv";
import { stdin as input, stdout as output } from "process";
import { ScrappedContact } from "./types";

const COMPOSITE_PATTERN = / (en mission chez|at|chez|pour) /;
const EMOJI_PATTERN =
  /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2702}-\u{27B0}\u{24C2}-\u{1F251}]/gu;
const EXCLUDED_CHARS = /[\."]+/g;
const SEPARATOR_CHARS = /[-\|,–]/g;

const uniqueLinkedins = new Set<string>();

input
  .pipe(csv.parse({ columns: true }))
  .pipe(
    csv.transform((row: ScrappedContact) => ({
      ...row,
      linkedin: row.linkedin.split("?")[0],
    })),
  )
  .filter((row: ScrappedContact) => {
    if (!row.linkedin.includes("linkedin.com/in")) {
      return false;
    }

    if (uniqueLinkedins.has(row.linkedin)) {
      return false;
    }

    uniqueLinkedins.add(row.linkedin);
    return true;
  })
  .pipe(
    csv.transform((row: ScrappedContact) => ({
      ...row,
      name: row.name
        .replace(EMOJI_PATTERN, "")
        .toLowerCase()
        .split(",")[0]
        .replace(EXCLUDED_CHARS, " ")
        .trim(),
      company: row.company
        .replace(EMOJI_PATTERN, "")
        .toLowerCase()
        .split(SEPARATOR_CHARS)[0]
        .replace(EXCLUDED_CHARS, " ")
        .trim(),
      job: row.job
        .replace(EMOJI_PATTERN, "")
        .toLowerCase()
        .split(SEPARATOR_CHARS)[0]
        .replace(EXCLUDED_CHARS, " ")
        .trim(),
    })),
  )
  .pipe(
    csv.transform((row: ScrappedContact) => {
      const s = row.job.split(COMPOSITE_PATTERN).map((s) => s.trim());
      const [job, _, company] = s;
      return {
        ...row,
        job,
        company: row.company ? row.company : company || "",
      };
    }),
  )
  .pipe(
    csv.transform((row: ScrappedContact) => {
      const s = row.company.split(COMPOSITE_PATTERN).map((s) => s.trim());
      const [job, _, company] = s;
      return {
        ...row,
        company: company ? company : row.company,
        job: row.job ? row.job : job,
      };
    }),
  )
  .pipe(
    csv.transform((row: ScrappedContact) => ({
      ...row,
      firstName: row.name.split(" ")[0],
      lastName: row.name.split(" ").slice(1).join(" "),
    })),
  )
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
