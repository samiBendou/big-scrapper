import * as csv from "csv";
import { rangeDelay } from "delay";
import playwright from "playwright";
import { stdin as input, stdout as output } from "process";
import { Company } from "./types";
import { randomUserAgent } from "./scrap-config";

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
    hostname.includes("societe.com") ||
    hostname.includes("entreprises.lefigaro.fr") ||
    hostname.includes("annuaire-entreprises.data.gouv.fr") ||
    hostname.includes("hellowork.com") ||
    hostname.includes("pagesjaunes.fr") ||
    hostname.includes("onisep") ||
    hostname.includes("www.paris.fr")
  );
}

function extractFromDom(results: HTMLElement) {
  const URL_PATTERN =
    /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;

  const top = results.querySelector("#b_topw");
  const elements = Array.from(results.querySelectorAll("li.b_algo"));
  const answer = top ? [top, ...elements] : elements;
  const links = answer
    .filter((_, idx) => idx < 4)
    .map((el) => {
      const href = el.querySelector("a")?.href || null;
      const subtitle = el.querySelector("cite") as HTMLElement | null;
      if (!subtitle) {
        return { type: "link", href } as const;
      }

      const urlMatches = subtitle.innerText.match(URL_PATTERN);
      if (!urlMatches) {
        return { type: "link", href } as const;
      }
      const urlpath = urlMatches[0];
      try {
        const url = new URL(urlpath);
        return { type: "url", url } as const;
      } catch (e) {
        return { type: "link", href } as const;
      }
    });
  return links;
}

const CONTEXT_OPTS = {
  viewport: { width: 1280, height: 800 },
  userAgent: randomUserAgent(),
};

const browser = await playwright.firefox.launch({ headless: false });
const context = await browser.newContext(CONTEXT_OPTS);
const page = await context.newPage();

input
  .pipe(csv.parse({ columns: true }))
  .map(async ({ company }: Company) => {
    if (company.length < 3) {
      console.error(`Company name too short '${company}'`);
      return { company, hostname: "" };
    }
    while (true) {
      try {
        const query = encodeURIComponent(company);
        await rangeDelay(200, 800);
        await page.goto(`https://bing.com?q=${query}`);

        const results = page.locator("#b_results");
        await results.waitFor({ state: "attached" });

        const links = await results.evaluate(extractFromDom);
        if (links.length === 0) {
          console.error(`No search results found for '${company}'`);
          await page.pause();
          return { company, hostname: "" };
        }

        const firstValidUrl = links.find(
          (link) => link.type === "url" && !isFailedHost(link.url.hostname),
        );
        if (firstValidUrl && firstValidUrl.type === "url") {
          return { company, hostname: firstValidUrl.url.hostname };
        }

        for (const link of links) {
          if (link.type !== "link" || !link.href) {
            continue;
          }
          const newPage = await context.newPage();
          await newPage.goto(link.href);
          try {
            await newPage.waitForURL((url) => !url.href.includes("bing.com"));
            const url = new URL(newPage.url());
            const hostname = url.hostname;
            await newPage.close();
            if (isFailedHost(hostname)) {
              continue;
            }
            return { company, hostname };
          } catch (e) {
            console.error(`Error navigating to ${links}:`, e);
            await page.pause();
            await newPage.close();
            continue;
          }
        }

        console.error(`No valid domain found for '${company}'`);
        return { company, hostname: "" };
      } catch (e) {
        console.error(e);
        await page.pause();
      }
    }
  })
  .pipe(csv.stringify({ header: true }))
  .pipe(output);
