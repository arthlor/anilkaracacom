import type { CollectionEntry } from "astro:content";

import { t, type Lang } from "../i18n/ui";

export type ArticleEntry = CollectionEntry<"articles">;
export type ProjectEntry = CollectionEntry<"projects">;

type PublicEntryData = {
  published?: boolean | undefined;
  draft?: boolean | undefined;
};

export function isPublicEntryData(data: PublicEntryData) {
  return data.published === true && data.draft !== true;
}

export function sortEntriesByDateDesc<T extends { data: { pubDate: Date } }>(
  entries: T[],
) {
  return [...entries].sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export function sortEntriesByFeatureAndDate<
  T extends { data: { pubDate: Date; featured: boolean } },
>(entries: T[]) {
  return [...entries].sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return Number(b.data.featured) - Number(a.data.featured);
    }

    return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
  });
}

export function sortProjects(entries: ProjectEntry[]) {
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

/**
 * Products in grid order: key art first, then store screenshots, then the
 * rest. Covers run full width, and so does a compact card left alone on its row.
 */
export function arrangeProducts(entries: ProjectEntry[]) {
  const tier = (entry: ProjectEntry) =>
    entry.data.cover ? 0 : entry.data.screens?.length ? 1 : 2;
  const products = sortProjects(entries)
    .filter((entry) => entry.data.kind !== "film")
    .sort((a, b) => tier(a) - tier(b));
  const compact = products.filter((entry) => tier(entry) === 2);
  return products.map((entry) => ({
    entry,
    wide:
      tier(entry) === 0 ||
      (compact.length % 2 === 1 && entry === compact.at(-1)),
  }));
}

/** Articles hosted outside the article template open their own page. */
export function isExternalArticle(entry: ArticleEntry) {
  return Boolean(entry.data.externalUrl);
}

export function getArticleHref(entry: ArticleEntry) {
  return entry.data.externalUrl ?? `/articles/${entry.id}/`;
}

export function formatEntryDate(
  date: Date,
  language: "en" | "tr",
  month: "short" | "long" = "short",
) {
  return date.toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", {
    year: "numeric",
    month,
    day: "numeric",
  });
}

export function getLanguageLabel(language: "en" | "tr", ui: Lang = "en") {
  return t(ui).languageName[language];
}

/** Platform line ("Game · In development") and the label for the outbound link. */
export function getProjectMeta(entry: ProjectEntry, lang: Lang = "en") {
  const kind = t(lang).kinds[entry.data.kind];
  const status =
    lang === "tr" ? (entry.data.statusTr ?? entry.data.status) : entry.data.status;
  return {
    platform: [kind.platform, status].filter(Boolean).join(" · "),
    action: kind.action,
  };
}

/** A project's text in a language, falling back to English. */
export function getProjectText(entry: ProjectEntry, lang: Lang = "en") {
  const { data } = entry;
  const tr = lang === "tr";
  return {
    description: (tr && data.descriptionTr) || data.description,
    eyebrow: (tr && data.eyebrowTr) || data.eyebrow,
    postcards: (data.postcards ?? []).map((card) => ({
      src: card.src,
      label: (tr && card.labelTr) || card.label,
    })),
  };
}

/** The featured number of a story in a language, falling back to English. */
export function getKeyFigure(entry: ArticleEntry, lang: Lang = "en") {
  const figure = entry.data.keyFigure;
  if (!figure) return undefined;
  return lang === "tr"
    ? { value: figure.valueTr ?? figure.value, label: figure.labelTr ?? figure.label }
    : { value: figure.value, label: figure.label };
}
