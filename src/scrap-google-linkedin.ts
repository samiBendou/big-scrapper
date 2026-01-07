import * as csv from "csv";
import { rangeDelay } from "delay";
import playwright from "playwright";
import { stdout as output } from "process";
import { CONTEXT_OPTS } from "./scrap-config";

function extractFromDom(results: Element) {
  return Array.from(results.childNodes).map((node) => {
    const el = node as HTMLElement;
    const title = el.querySelector("h3")?.innerHTML || null;
    const link = el.querySelector("a")?.href || null;
    const subtitleEl = el.querySelector(".YrbPuc");
    const subtitle = (subtitleEl as HTMLElement | null)?.innerText || null;
    return { title, link, subtitle };
  });
}

const browser = await playwright.firefox.launch({ headless: false });
const context = await browser.newContext(CONTEXT_OPTS);
const page = await context.newPage();

await page.goto(`https://google.com/`);

const stringifyer = csv.stringify({ header: true });
stringifyer.pipe(output);

while (true) {
  try {
    await rangeDelay(200, 800);
    const data = await page.locator("#rso").evaluate(extractFromDom);
    data.forEach((d) => stringifyer.write(d));

    const nextLocator = page.getByText("Suivant");
    if ((await nextLocator.count()) === 0) {
      break;
    }
    await nextLocator.click();
  } catch (e) {
    if (page.isClosed()) {
      break;
    }
    console.error(e);
    await page.pause();
  }
}

process.on("SIGINT", async () => {
  console.log("Closing browser...");
  await browser.close();
  process.exit(0);
});
