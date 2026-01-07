import * as csv from "csv";
import { parse } from "csv/sync";
import fs from "fs";
import { stdin as input, stdout as output } from "process";
import { CleanCompany, CleanContact } from "./types";

const companiesPath = process.argv[2];
const companiesFile = fs.readFileSync(companiesPath, "utf-8");
const companies = parse(companiesFile, { columns: true }) as CleanCompany[];
const companiesByName = Object.fromEntries(
  companies.map((c) => [c.company, c]),
);

input
  .pipe(csv.parse({ columns: true }))
  .map((row: CleanContact) => {
    const company = companiesByName[row.company];
    if (!company) {
      return row;
    }
    return {
      ...row,
      ...company,
    };
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
