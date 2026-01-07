import * as csv from "csv";
import { stdin as input, stdout as output } from "process";
import { FullContact } from "./types";

input
  .pipe(csv.parse({ columns: true }))
  .map((data: FullContact) => {
    const re = /(\w[\w-_]+\w)\s+(\w[\w-_]+\w)/;
    const matches = data.name.match(re);
    if (matches === null) {
      return undefined;
    }

    return { ...data, firstName: matches[1], lastName: matches[2] };
  })
  .filter((data: FullContact | undefined) => {
    if (data === undefined) {
      return false;
    }

    return true;
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
