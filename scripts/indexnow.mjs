// Tells the search engines that use IndexNow (Bing, Yandex, Naver, Seznam,
// Yep and others; Bing passes it on to ChatGPT search and Copilot) which pages
// changed, so they crawl them within hours instead of weeks.
//
// Run it after a deploy is live, from the repo root:
//
//   npm run indexnow -- https://anilkaraca.com/articles/new-story/
//   npm run indexnow -- --all            every URL in the live sitemap
//   npm run indexnow -- --all --dry-run  show the request, send nothing
//
// Submit only pages that are new, changed or deleted. The key file
// public/<KEY>.txt proves that the site owns the key; it must stay published.
import { existsSync, readFileSync } from "node:fs";

const KEY = "dd731dcae3316a352c5aad3093041beb";
const SITE = (process.env.PUBLIC_SITE_URL ?? "https://anilkaraca.com").replace(/\/$/, "");
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const host = new URL(SITE).host;
const keyLocation = `${SITE}/${KEY}.txt`;

const keyFile = new URL(`../public/${KEY}.txt`, import.meta.url);
if (!existsSync(keyFile) || readFileSync(keyFile, "utf8").trim() !== KEY) {
  console.error(`The key file public/${KEY}.txt is missing or does not contain the key.`);
  process.exit(1);
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const get = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.text();
};

const urls = new Set(args.filter((arg) => !arg.startsWith("--")));
if (args.includes("--all")) {
  for (const sitemap of locs(await get(`${SITE}/sitemap-index.xml`))) {
    for (const url of locs(await get(sitemap))) urls.add(url);
  }
}

if (urls.size === 0) {
  console.log("usage: npm run indexnow -- <url> [<url> ...] | --all [--dry-run]");
  process.exit(1);
}
const foreign = [...urls].filter((url) => new URL(url).host !== host);
if (foreign.length) {
  console.error(`Only ${host} URLs can be submitted with this key:\n${foreign.join("\n")}`);
  process.exit(1);
}

const body = { host, key: KEY, keyLocation, urlList: [...urls] };
if (dryRun) {
  console.log(`POST ${ENDPOINT}\n${JSON.stringify(body, null, 2)}`);
  process.exit(0);
}

// The engines fetch the key file to check ownership, so it must be live first.
if ((await get(keyLocation)).trim() !== KEY) {
  console.error(`${keyLocation} does not contain the key. Deploy the site first.`);
  process.exit(1);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
const meaning = {
  200: "accepted",
  202: "received; the key is still being checked",
  400: "bad request",
  403: "the key is not valid for this host",
  422: "a URL does not belong to the host, or the key does not match",
  429: "too many requests; try again later",
};
console.log(`${response.status} ${meaning[response.status] ?? response.statusText}: ${urls.size} URL(s)`);
process.exit(response.ok ? 0 : 1);
