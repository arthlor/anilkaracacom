import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

import { educationEntries, experienceEntries } from "../data/portfolio";
import { routes } from "../i18n/ui";
import {
  getArticleHref,
  getProjectMeta,
  isPublicEntryData,
  sortEntriesByDateDesc,
  sortProjects,
} from "../lib/content";
import { profileLinks, siteConfig, socialLinks } from "../lib/site";

/*
  A plain-text map of the site for AI assistants (https://llmstxt.org).
  Built from the same content as the pages, so it never drifts. The full text
  of every article is in /llms-full.txt.
*/
export const GET: APIRoute = async () => {
  const [articles, projects] = await Promise.all([
    getCollection("articles", ({ data }) => isPublicEntryData(data)),
    getCollection("projects", ({ data }) => isPublicEntryData(data)),
  ]);

  const url = (path: string) => new URL(path, siteConfig.url).toString();
  const date = (value: Date) => value.toISOString().slice(0, 10);

  const articleLines = sortEntriesByDateDesc(articles).map((entry) => {
    const { data } = entry;
    const language = data.language === "tr" ? "Turkish" : "English";
    // Turkish pieces get their English summary, so the list reads in one language.
    const summary =
      data.language === "tr" && data.summaryEn
        ? data.summaryEn
        : data.description;
    const figure = data.keyFigure
      ? ` Key figure: ${data.keyFigure.value} ${data.keyFigure.label}.`
      : "";
    return `- [${data.title}](${url(getArticleHref(entry))}): ${summary}${figure} (${language}, ${date(data.pubDate)})`;
  });

  const projectLines = sortProjects(projects).map((entry) => {
    const { platform } = getProjectMeta(entry);
    return `- [${entry.data.title}](${entry.data.url}): ${entry.data.description} (${platform})`;
  });

  const body = `# ${siteConfig.displayName}

> ${siteConfig.displayName} (also written ${siteConfig.personName}) is a data journalist and developer based in ${siteConfig.location}. He reports with data on Türkiye and İzmir in English and Turkish, and builds iOS apps, a Chrome extension, and a game.

This site is about the ${siteConfig.displayName} who is a data journalist and developer in İzmir. Other people share the name, including a basketball player and a finance executive. They have no connection to this site.

Topics: data journalism, open data, data visualization and maps; İzmir (public transport, traffic, buildings); Türkiye (elections, births, vehicles, fire services, freedom of expression); iOS apps; game development and game writing.

## About

${experienceEntries
  .map(
    (entry) =>
      `- ${entry.period}: ${entry.role}, ${entry.organization}. ${entry.summary}`,
  )
  .join("\n")}
${educationEntries
  .map((entry) => `- ${entry.period}: ${entry.degree}, ${entry.institution}.`)
  .join("\n")}

## Articles

${articleLines.join("\n")}

## Products and projects

${projectLines.join("\n")}

## Resources

- [Storytelling cheat sheet](${url("/storytelling-cheatsheet")}): Concepts from story craft, quest design, lore and the psychology of play. Each has a before and after example, an evidence rating and one line to paste into an AI prompt. For game writers who work with AI. (English)

## Pages

- [Home](${url(routes.home.en)}): Overview, products, and latest writing.
- [Articles](${url(routes.articles.en)}): All reporting, in English and Turkish.
- [Projects](${url(routes.projects.en)}): Apps, tools, games, and films.
- [About](${url(routes.about.en)}): Background and contact.
- Turkish versions: [Ana sayfa](${url(routes.home.tr)}), [Yazılar](${url(routes.articles.tr)}), [Projeler](${url(routes.projects.tr)}), [Hakkımda](${url(routes.about.tr)})

## Contact

- Email: ${siteConfig.contactEmail}
${socialLinks.map((link) => `- ${link.label}: ${link.href}`).join("\n")}
${profileLinks.map((href) => `- App Store: ${href}`).join("\n")}

## Optional

- [All articles in full](${url("/llms-full.txt")}): The text of every article as Markdown, with dates and key findings.
- [RSS](${url("/rss.xml")}): Feed of articles.
- [Sitemap](${url("/sitemap-index.xml")}): Every page, with its last change date.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
