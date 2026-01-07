import * as csv from "csv";
import fs from "fs";
import { FullContact } from "./types";

const initialPath = process.argv[2];
const uniquePath = process.argv[3];
const finalPath = process.argv[4];

const initialStream = fs.createReadStream(initialPath);
const uniqueStream = fs.createReadStream(uniquePath);
const finalStream = fs.createReadStream(finalPath);

const total = await initialStream
  .pipe(csv.parse({ columns: true }))
  .reduce((count, _) => count + 1, 0);

const unique = await uniqueStream
  .pipe(csv.parse({ columns: true }))
  .reduce((count, _) => count + 1, 0);

const { split, domain, verifiable, email } = await finalStream
  .pipe(csv.parse({ columns: true }))
  .reduce(
    (count, data: FullContact & { email?: string }) => {
      const hasSplitName =
        data.firstName && data.lastName.split(" ").length === 1;
      return {
        split: count.split + (hasSplitName ? 1 : 0),
        domain: count.domain + (data.domain ? 1 : 0),
        verifiable: count.verifiable + (data.domain && hasSplitName ? 1 : 0),
        email: count.email + (data.email ? 1 : 0),
      };
    },
    { split: 0, domain: 0, verifiable: 0, email: 0 }
  );

const uniquePercentage = (unique / total) * 100;
const splitPercentage = (split / total) * 100;
const domainPercentage = (domain / total) * 100;
const verifiablePercentage = (verifiable / total) * 100;
const emailPercentage = (email / total) * 100;

console.log(`Total contacts\t${total}`);
console.log(`Unique contacts\t${unique} ${uniquePercentage.toFixed(2)}%`);
console.log(`With split name\t${split} ${splitPercentage.toFixed(2)}%`);
console.log(`With domain\t${domain} ${domainPercentage.toFixed(2)}%`);
console.log(`With both\t${verifiable} ${verifiablePercentage.toFixed(2)}%`);
console.log(`With email\t${email} ${emailPercentage.toFixed(2)}%`);
