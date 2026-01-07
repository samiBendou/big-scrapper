export const CONTEXT_OPTS = {
  viewport: { width: 1280, height: 800 },
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:137.0) Gecko/20100101 Firefox/137.0",
};

export const DEFAULT_EXTRA_HEADERS = {
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US",
  "Accept-Encoding": "gzip, deflate, br, zstd",
  Connection: "keep-alive",
};

const VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 2048, height: 1080 },
  { width: 2560, height: 1440 },
];

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.7; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Linux i686; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Linux x86_64; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Ubuntu; Linux i686; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Fedora; Linux x86_64; rv:138.0) Gecko/20100101 Firefox/138.0",
  "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
  "Mozilla/5.0 (X11; U; Linux x86_64) Gecko/20000204 Firefox/101.0",
  "Mozilla/5.0 (X11; U; Linux i686; en-GB; rv:102.0) Gecko/20171104 Firefox/102.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_0; rv:104.445.270) Gecko/20100101 Firefox/104.445.270",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_8_1; rv:122.785.623) Gecko/20100101 Firefox/122.785.623",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_8_2; rv:125.081.483) Gecko/20100101 Firefox/125.081.483",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_4; rv:135.675.713) Gecko/20100101 Firefox/135.675.713",
];

export function randomUserAgent() {
  const idx = Math.floor((USER_AGENTS.length - 1) * Math.random());
  return USER_AGENTS[idx];
}

export function randomViewport() {
  const idx = Math.floor((VIEWPORTS.length - 1) * Math.random());
  return VIEWPORTS[idx];
}
