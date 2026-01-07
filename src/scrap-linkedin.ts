import * as csv from "csv";
import { rangeDelay } from "delay";
import playwright from "playwright";
import { stdout as output } from "process";
import { CONTEXT_OPTS } from "./scrap-config";

function extractFromDom(results: Element) {
  const lists = Array.from(results.querySelectorAll("ul"));
  const searchResults = lists.find((l) => l.querySelectorAll("li").length > 1)!;
  return Array.from(searchResults.querySelectorAll("li")).map((el) => {
    const nameEl = el.querySelectorAll("a")[1];
    const name = nameEl.querySelector("span")?.querySelector("span")?.innerText;
    const linkedin = nameEl.href;
    const info = el.querySelector("p")?.innerText || null;

    const subtitleEl = el.querySelector(".t-14.t-black.t-normal");
    const subtitle = (subtitleEl as HTMLElement | null)?.innerText || null;

    const locationEl = Array.from(el.querySelectorAll(".t-14.t-normal"));
    const location =
      (locationEl.slice(-1)[0] as HTMLElement | null)?.innerText || null;
    return { name, info, subtitle, linkedin, location };
  });
}

const email = process.argv[2];
const password = process.argv[3];

const browser = await playwright.firefox.launch({ headless: false });
const context = await browser.newContext(CONTEXT_OPTS);
const page = await context.newPage();

try {
  // Using cookies is to painfull, so we just login each time
  await page.goto(`https://www.linkedin.com/login`);
  await rangeDelay(200, 800);
  await page.locator("#username").fill(email);
  await rangeDelay(200, 800);
  await page.locator("#password").fill(password);
  await rangeDelay(200, 800);
  await page.locator('label[for="rememberMeOptIn-checkbox"]').click();
  await rangeDelay(200, 800);
  await page.locator('button[type="submit"]').click();
  await rangeDelay(200, 800);
  await page.locator("input").click();
} catch (e) {
  console.error(e);
  await page.pause();
}

// It is simple to just go to the search page and make the query
await page.pause();

const stringifyer = csv.stringify({ header: true });
stringifyer.pipe(output);

while (true) {
  try {
    const results = page.locator(".search-results-container:");
    await results.waitFor({ state: "attached" });

    const data = await results.evaluate(extractFromDom);
    data.forEach((d) => stringifyer.write(d));

    page.mouse.wheel(0, 1000000);
    const nextLocator = page.getByRole("button", { name: "Next" });
    await nextLocator.waitFor({ state: "attached" });
    if ((await nextLocator.count()) === 0) {
      break;
    }
    await rangeDelay(1000, 2000);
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
  console.error("Closing browser...");
  await browser.close();
  process.exit(0);
});
