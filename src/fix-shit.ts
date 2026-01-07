import * as csv from "csv";
import { stdin as input, stdout as output } from "process";
import { FullContact } from "./types";

let idx = 0;
input
  .pipe(csv.parse({ columns: true }))
  .map((row: FullContact) => {
    if (idx > 12400 || idx < 10608) {
      idx++;
      return row;
    }

    if (!row.name.startsWith("m")) {
      console.error("Replacing", row.name);

      row.name = `m${row.name}`;
      row.firstName = `m${row.firstName}`;
    }

    idx++;
    return row;
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
