import { readdirSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { defineConfig, envField } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { routes } from "./src/i18n/ui.ts";

const SITE = process.env.PUBLIC_SITE_URL ?? "https://anilkaraca.com";

const appStore = {
  bohca:
    "https://apps.apple.com/us/app/%C3%A7eyiz-planlay%C4%B1c%C4%B1-boh%C3%A7a/id6763038436",
  yeser: "https://apps.apple.com/us/app/ye%C5%9Fer/id6747253728",
  choreus:
    "https://apps.apple.com/us/app/choreus-gamify-boring-chores/id6755533194",
  slayOrNay:
    "https://apps.apple.com/tr/app/ai-fit-check-slay-or-nay/id6757414884",
};

// Projects no longer have their own pages; old links go where the work lives.
const redirects = {
  "/projects/bohca": appStore.bohca,
  "/projects/yeser": appStore.yeser,
  "/projects/choreus": appStore.choreus,
  "/projects/ai-fit-check": appStore.slayOrNay,
  "/projects/ekmegimizi-buyutuyoruz":
    "https://www.youtube.com/watch?v=iZtaIuGnjzU",
  "/projects/deniz-goktas-olu-deniz":
    "/deliverables/deniz-goktas-olu-deniz/report.html",
  "/projects/anil-karaca": "/projects",
  "/projects/parliament-analysis": "/projects",
  "/projects/crackdown-on-chp": "/projects",
  "/projects/attack-on-ozgur-ozel": "/articles",
  "/ozgur-ozele-saldiri": "/articles",
  "/data-journalism": "/articles",
  "/developer": "/projects",
  "/contact": "/about#contact",
};

/*
  Cloudflare answers these from `_redirects` as real 301s, before any page
  loads. Astro's meta-refresh pages are switched off (build.redirects), so the
  list above stays the single source and still works in `astro dev`.
*/
const cloudflareRedirects = () => ({
  name: "cloudflare-redirects",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      // Point internal targets at their canonical trailing-slash URL, so the
      // visitor lands in one hop instead of 301 then Cloudflare's slash redirect.
      const canonical = (to) => {
        if (/^https?:\/\//.test(to)) return to;
        const [path, hash] = to.split("#");
        const withSlash = /\.[a-z0-9]+$/i.test(path) || path.endsWith("/") ? path : `${path}/`;
        return hash ? `${withSlash}#${hash}` : withSlash;
      };
      // Cloudflare matches paths exactly, so cover both slash forms.
      const lines = Object.entries(redirects).flatMap(([from, to]) => [
        `${from} ${canonical(to)} 301`,
        `${from}/ ${canonical(to)} 301`,
      ]);
      const file = new URL("_redirects", dir);
      // Rules hand-written in public/_redirects keep priority (top-most wins).
      const existing = await readFile(file, "utf8").catch(() => "");
      await writeFile(
        file,
        `${existing}${existing && !existing.endsWith("\n") ? "\n" : ""}# Generated from astro.config.mjs\n${lines.join("\n")}\n`,
      );
    },
  },
});

/*
  Sitemap metadata. Search engines (Bing most of all) use <lastmod> to decide
  what to crawl again. It comes from the dates in each article's and project's
  frontmatter, and a list page changes when its newest entry does. Pages that
  exist in both languages name each other as alternates (hreflang).
*/
const readEntries = (folder) => {
  const dir = new URL(folder, import.meta.url);
  return readdirSync(dir)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => {
      const frontmatter = readFileSync(new URL(file, dir), "utf8").split(/^---\s*$/m)[1] ?? "";
      const field = (name) =>
        frontmatter.match(new RegExp(`^${name}:\\s*["']?([^"'\\n]*)`, "m"))?.[1]?.trim();
      return {
        slug: file.replace(/\.mdx?$/, ""),
        externalUrl: field("externalUrl"),
        live: field("published") === "true" && field("draft") !== "true",
        date: new Date(field("updatedDate") || field("pubDate")),
      };
    })
    .filter((entry) => entry.live && !Number.isNaN(entry.date.valueOf()));
};
const articleEntries = readEntries("./src/content/articles/");
const projectEntries = readEntries("./src/content/projects/");
const newest = (entries) =>
  new Date(Math.max(...entries.map((entry) => entry.date.valueOf())));

const lastmodByPath = new Map(
  articleEntries.map((entry) => [entry.externalUrl || `/articles/${entry.slug}/`, entry.date]),
);
for (const [key, entries] of [
  ["home", [...articleEntries, ...projectEntries]],
  ["articles", articleEntries],
  ["projects", projectEntries],
]) {
  for (const pathname of Object.values(routes[key])) lastmodByPath.set(pathname, newest(entries));
}

const alternatesByPath = new Map(
  Object.values(routes).flatMap(({ en, tr }) => {
    const links = [
      { lang: "en", url: new URL(en, SITE).href },
      { lang: "tr", url: new URL(tr, SITE).href },
      { lang: "x-default", url: new URL(en, SITE).href },
    ];
    return [
      [en, links],
      [tr, links],
    ];
  }),
);

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Internal pages start loading on hover, so clicks feel instant.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  redirects,
  build: {
    // Served as 301s by Cloudflare instead; see cloudflareRedirects.
    redirects: false,
  },
  integrations: [
    cloudflareRedirects(),
    tailwind(),
    react(),
    mdx(),
    sitemap({
      // Static pages in public/ are outside Astro's routes, so list them here.
      customPages: [
        `${SITE}/storytelling-cheatsheet`,
        `${SITE}/deliverables/deniz-goktas-olu-deniz/report.html`,
      ],
      serialize: (item) => {
        const { pathname } = new URL(item.url);
        const lastmod = lastmodByPath.get(pathname);
        const links = alternatesByPath.get(pathname);
        return {
          ...item,
          ...(lastmod && { lastmod: lastmod.toISOString() }),
          ...(links && { links }),
        };
      },
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return !/^\/(projects\/.+|ozgur-ozele-saldiri|data-journalism|developer|contact)\/?$/.test(
          pathname,
        );
      },
    }),
  ],
  env: {
    schema: {
      PUBLIC_SITE_URL: envField.string({
        context: "client",
        access: "public",
        default: "https://anilkaraca.com",
      }),
      PUBLIC_SITE_NAME: envField.string({
        context: "client",
        access: "public",
        default: "Anil Karaca Portfolio",
      }),
      PUBLIC_CONTACT_EMAIL: envField.string({
        context: "client",
        access: "public",
        default: "info@anilkaraca.com",
      }),
      PUBLIC_TWITTER_HANDLE: envField.string({
        context: "client",
        access: "public",
        default: "@anilkaraca17",
      }),
      PUBLIC_GITHUB_URL: envField.string({
        context: "client",
        access: "public",
        default: "https://github.com/arthlor",
      }),
      PUBLIC_LINKEDIN_URL: envField.string({
        context: "client",
        access: "public",
        default: "https://www.linkedin.com/in/anil-karaca/",
      }),
      PUBLIC_YOUTUBE_URL: envField.string({
        context: "client",
        access: "public",
        default: "https://www.youtube.com/@anil.karaca",
      }),
      PUBLIC_GA_MEASUREMENT_ID: envField.string({
        context: "client",
        access: "public",
        default: "G-E4DHYLKXW8",
        optional: true,
      }),
      PUBLIC_DEFAULT_THEME: envField.enum({
        context: "client",
        access: "public",
        values: ["dark", "light"],
        default: "dark",
      }),
    },
  },
  image: {
    // Configure image optimization
    domains: ["anilkaraca.com"],
    remotePatterns: [],
    service: {
      entrypoint: "astro/assets/services/sharp",
    },
  },
  markdown: {
    shikiConfig: {
      theme: "github-dark",
    },
  },
});
