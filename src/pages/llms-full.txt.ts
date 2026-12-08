import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

import {
  getArticleHref,
  isPublicEntryData,
  sortEntriesByDateDesc,
} from "../lib/content";
import { articleToMarkdown } from "../lib/markdown";
import { siteConfig } from "../lib/site";

/*
  Every article in full, as Markdown, in one file (the llms-full.txt
  convention from https://llmstxt.org). AI assistants that fetch it get the
  text, dates and key numbers without running the pages' chart scripts.
*/
export const GET: APIRoute = async () => {
  const articles = sortEntriesByDateDesc(
    await getCollection("articles", ({ data }) => isPublicEntryData(data)),
  );
  const url = (path: string) => new URL(path, siteConfig.url).toString();

  const header = `# ${siteConfig.displayName}: all articles in full

> The full text of every article on ${url("/")}, newest first. Written by ${siteConfig.displayName} (also written ${siteConfig.personName}), a data journalist and developer in ${siteConfig.location}. Charts are left out; their key numbers are in the text. The site map is at ${url("/llms.txt")}.`;

  // Each article starts with its own level-one heading. Articles use "---"
  // inside their text, so it cannot also separate them.
  const body = [
    header,
    ...articles.map((entry) => articleToMarkdown(entry, url(getArticleHref(entry)))),
  ].join("\n\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
