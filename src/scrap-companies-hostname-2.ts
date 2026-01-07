import * as csv from "csv";
import { rangeDelay } from "delay";
import playwright from "playwright";
import { stdin as input, stdout as output } from "process";
import { Company } from "./types";
import {
  DEFAULT_EXTRA_HEADERS,
  randomUserAgent,
  randomViewport,
} from "./scrap-config";

const browser = await playwright.firefox.launch({ headless: false });
const context = await browser.newContext({
  viewport: randomViewport(),
  userAgent: randomUserAgent(),
  extraHTTPHeaders: DEFAULT_EXTRA_HEADERS,
});
const page = await context.newPage();

function extractFromDom(el: HTMLElement) {
  const emails = Array.from(el.querySelectorAll(".b_algo"))
    .filter((_, idx) => idx < 3)
    .map((result) => {
      const captionEl = result.querySelector(
        ".b_caption",
      ) as HTMLElement | null;
      if (captionEl === null) {
        return [];
      }

      const caption = captionEl.innerText;
      const emailRegex =
        /[-!#$%&'*+\/0-9=?A-Z^_a-z{|}~](\.?[-!#$%&'*+\/0-9=?A-Z^_a-z`{|}~])*@[a-zA-Z0-9](-*\.?[a-zA-Z0-9])*\.[a-zA-Z](-?[a-zA-Z0-9])+/g;
      const emails = caption.match(emailRegex);

      if (emails === null) {
        return [];
      }

      return emails;
    })
    .flat()
    .map((email) =>
      email
        .toLowerCase()
        .replace(/(john|jane)/, "first")
        .replace(/(doe|smith)/, "last")
        .replace("j", "f")
        .replace(/[\[\]\{\}<>\(\)]/g, ""),
    )
    .map((email) =>
      email.includes("first") || email.includes("last")
        ? email
        : email.split("@")[1],
    );
  return Array.from(new Set(emails));
}

input
  .pipe(csv.parse({ columns: true }))
  .map(async (row: Company) => {
    const { company } = row;
    if (company.length < 3) {
      console.error(`Company name too short '${company}'`);
      return { ...row, hypotheses: "" };
    }

    while (true) {
      const query = encodeURIComponent(`email format "${company}"`);
      try {
        await page.goto(`https://bing.com/search?q=${query}`);
        await rangeDelay(200, 800);

        const results = page.locator("#b_results");
        await results.waitFor({ state: "attached" });

        const emails = await results.evaluate(extractFromDom);
        return { ...row, hypotheses: emails.join(" ") };
      } catch (e) {
        if (page.isClosed()) {
          process.exit(0);
        }
        console.error(e);
        await page.pause();
      }
    }
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
