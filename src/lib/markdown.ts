import type { CollectionEntry } from "astro:content";

import { siteConfig } from "./site";

/**
 * An article's MDX body as plain Markdown, for AI assistants and other
 * readers that do not run the page's scripts. Imports and charts are removed.
 * Scrollytelling steps keep their title and summary as a heading.
 */
export function mdxToMarkdown(body: string) {
  return (
    body
      .replace(/^import\s.*$/gm, "")
      .replace(/<StickyStep\b([^<>]*)>/g, (_, attrs: string) => {
        const attr = (name: string) =>
          attrs.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
        const head = [attr("title") && `### ${attr("title")}`, attr("summary") && `_${attr("summary")}_`]
          .filter(Boolean)
          .join("\n\n");
        // A blank line keeps the step's own text a separate paragraph.
        return `${head}\n`;
      })
      // Self-closing components are the charts and maps.
      .replace(/<[A-Z][\w.]*\b[^<>]*\/>/g, "")
      // Opening and closing tags of layout components; their text stays.
      .replace(/<\/?[A-Z][\w.]*\b[^<>]*>/g, "")
      // JSX nesting indents text, and Markdown would read it as code.
      .replace(/^[ \t]+(?![-*+] |\d+\. )/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

const day = (date: Date) => date.toISOString().slice(0, 10);

/** The article as one Markdown document: facts first, then the full text. */
export function articleToMarkdown(entry: CollectionEntry<"articles">, url: string) {
  const { data } = entry;
  const language = data.language === "tr" ? "Turkish" : "English";
  const lines = [
    `# ${data.title}`,
    "",
    `> ${data.description}`,
    "",
    `- URL: ${url}`,
    `- Author: ${siteConfig.displayName} (${siteConfig.role}, ${siteConfig.location})`,
    `- Published: ${day(data.pubDate)}`,
    ...(data.updatedDate ? [`- Updated: ${day(data.updatedDate)}`] : []),
    `- Language: ${language}`,
    ...(data.summaryEn && data.language !== "en" ? [`- English summary: ${data.summaryEn}`] : []),
    ...(data.keyFigure ? [`- Key figure: ${data.keyFigure.value} ${data.keyFigure.label}`] : []),
    ...(data.executiveSummary ? [`- Key findings: ${data.executiveSummary}`] : []),
  ];
  // Pieces published outside the article template have no MDX text to convert.
  const text = data.externalUrl ? "" : mdxToMarkdown(entry.body ?? "");
  if (text) lines.push("", text);
  if (data.methodology.length) {
    lines.push("", data.language === "tr" ? "## Yöntem" : "## Method", "");
    lines.push(...data.methodology.map((step) => `- ${step}`));
  }
  return lines.join("\n");
}
