/*
 * Interface text and routes for the two site languages.
 * English lives at the root; Turkish lives under /tr with Turkish slugs.
 */

export type Lang = "en" | "tr";

export const languages: Record<Lang, { label: string; short: string; locale: string }> = {
  en: { label: "English", short: "EN", locale: "en-US" },
  tr: { label: "Türkçe", short: "TR", locale: "tr-TR" },
};

export type RouteKey = "home" | "articles" | "projects" | "about";

export const routes: Record<RouteKey, Record<Lang, string>> = {
  home: { en: "/", tr: "/tr/" },
  articles: { en: "/articles/", tr: "/tr/yazilar/" },
  projects: { en: "/projects/", tr: "/tr/projeler/" },
  about: { en: "/about/", tr: "/tr/hakkimda/" },
};

export const toLang = (value: string | undefined): Lang =>
  value === "tr" ? "tr" : "en";

export const path = (key: RouteKey, lang: Lang) => routes[key][lang];

/** "/tr/yazilar/" and "/tr/yazilar" are the same page. */
export const stripSlash = (pathname: string) => pathname.replace(/\/$/, "") || "/";

/** The same page in the other language, when one exists. */
export function translatePath(pathname: string, to: Lang): string | undefined {
  const clean = stripSlash(pathname);
  for (const route of Object.values(routes)) {
    if (stripSlash(route.en) === clean || stripSlash(route.tr) === clean) return route[to];
  }
  return undefined;
}

export const ui = {
  en: {
    skip: "Skip to content",
    nav: {
      main: "Main",
      menu: "Menu",
      home: "Home",
      articles: "Articles",
      projects: "Projects",
      about: "About",
      contact: "Contact",
      getInTouch: "Get in touch",
      theme: "Toggle dark mode",
      switchTo: "Türkçe",
      switchLabel: "Bu sayfanın Türkçesi",
    },
    home: {
      // The search result title. It names the work, so niche searches match it.
      title: "Anıl Karaca — Data journalist and developer in İzmir",
      tagline: "Communications. Data. Development.",
      description:
        "Anıl Karaca is a data journalist and developer in İzmir, Türkiye. He reports with data in English and Turkish, and builds iOS apps, a Chrome extension, and a game.",
      products: { kicker: "01 · Products", before: "Things I ", em: "build", after: "", more: "All projects" },
      stories: { kicker: "02 · Data stories", before: "Stories told with ", em: "data", after: "", more: "All writing" },
      logos: { kicker: "03 · Newsrooms and teams", before: "Worked ", em: "with", after: "" },
      latest: { kicker: "04 · Writing", before: "Latest ", em: "writing", after: "", more: "All articles" },
    },
    pixel: {
      prefix: "Me in a nutshell:",
      stage: "Pixel-art Anıl. Click to see what he gets up to next",
    },
    articles: {
      title: "Data journalism on Türkiye and İzmir",
      description:
        "Data journalism by Anıl Karaca on Türkiye and İzmir, in English and Turkish: transit, traffic, buildings, elections, births and more.",
      kicker: "Data journalism",
      before: "Stories told with ",
      em: "data",
      after: "",
      lede: "Reporting built from public records, open data and documents, in English and Turkish.",
      filter: "Filter by language",
      all: "All",
      report: "Report",
    },
    projects: {
      title: "Apps, games and tools",
      description: "Apps, games, and digital products by Anıl Karaca, and a short documentary.",
      kicker: "Products and film",
      before: "Things I ",
      em: "build",
      after: "",
      lede: "iOS apps, a Chrome extension, a game in development, and a short documentary.",
      products: "01 · Products",
      film: "02 · Film",
      filmMeta: "2021 · 9 min",
    },
    about: {
      // Used as is, without the name suffix: the name leads, for name searches.
      title: "About Anıl Karaca — data journalist and developer in İzmir",
      description:
        "Anıl Karaca is a data journalist and developer in İzmir, Türkiye. After ten years in newsrooms and city communications, he reports with data and builds apps.",
      kicker: "About · İzmir, Türkiye",
      before: "Hi, I’m ",
      em: "Anıl",
      after: ".",
      bio: "I’m a data journalist and developer in İzmir. I spent five years in Turkish newsrooms and five in municipal communications. Now I report with data and build apps, games, and digital products.",
      contactButton: "Get in touch",
      workButton: "Read my work",
      photoAlt: "Anıl Karaca, smiling, in a plaid shirt",
      experience: "01 · Experience",
      education: "02 · Education",
      contact: "03 · Contact",
      thesis: "Thesis:",
    },
    article: {
      method: "Method",
      keepReading: "Keep reading",
      before: "More ",
      em: "stories",
      after: "",
      allArticles: "All articles",
      updated: "Updated",
    },
    footer: {
      ctaQuestion: "Have a dataset, a story, or an app in mind?",
      ctaBefore: "Let’s ",
      ctaEm: "talk",
      tagline: "Data journalist and developer, based in İzmir.",
      site: "Site",
      cheatsheet: "Storytelling cheat sheet",
      elsewhere: "Elsewhere",
      copy: "Copy",
      copied: "Copied ✓",
      copiedStatus: "Email address copied",
      top: "Back to top",
    },
    languageName: { en: "English", tr: "Türkçe" },
    kinds: {
      app: { platform: "iOS app", action: "App Store" },
      extension: { platform: "Chrome extension", action: "Chrome Web Store" },
      game: { platform: "Game", action: "Website" },
      film: { platform: "Documentary", action: "YouTube" },
    },
  },
  tr: {
    skip: "İçeriğe geç",
    nav: {
      main: "Ana menü",
      menu: "Menü",
      home: "Ana sayfa",
      articles: "Yazılar",
      projects: "Projeler",
      about: "Hakkımda",
      contact: "İletişim",
      getInTouch: "İletişime geçin",
      theme: "Koyu modu aç veya kapat",
      switchTo: "English",
      switchLabel: "This page in English",
    },
    home: {
      title: "Anıl Karaca — İzmir’de veri gazetecisi ve yazılım geliştirici",
      tagline: "İletişim. Veri. Yazılım.",
      description:
        "Anıl Karaca, İzmir’de yaşayan bir veri gazetecisi ve yazılım geliştirici. Türkçe ve İngilizce veri haberleri hazırlıyor; iOS uygulamaları, bir Chrome eklentisi ve bir oyun geliştiriyor.",
      products: { kicker: "01 · Ürünler", before: "Ürettiğim ", em: "işler", after: "", more: "Tüm projeler" },
      stories: { kicker: "02 · Veri haberleri", before: "Veriyle anlatılan ", em: "hikâyeler", after: "", more: "Tüm yazılar" },
      logos: { kicker: "03 · Haber merkezleri ve ekipler", before: "Birlikte ", em: "çalıştıklarım", after: "" },
      latest: { kicker: "04 · Yazılar", before: "Son ", em: "yazılar", after: "", more: "Tüm yazılar" },
    },
    pixel: {
      prefix: "Kısaca ben:",
      stage: "Piksel Anıl. Sıradaki sahneyi görmek için tıklayın",
    },
    articles: {
      title: "Türkiye ve İzmir üzerine veri haberleri",
      description:
        "Anıl Karaca’nın Türkiye ve İzmir üzerine Türkçe ve İngilizce veri haberleri: toplu taşıma, trafik, binalar, seçimler, doğumlar ve daha fazlası.",
      kicker: "Veri gazeteciliği",
      before: "Veriyle anlatılan ",
      em: "hikâyeler",
      after: "",
      lede: "Kamu kayıtlarından, açık veriden ve belgelerden üretilmiş Türkçe ve İngilizce haberler.",
      filter: "Dile göre filtrele",
      all: "Tümü",
      report: "Rapor",
    },
    projects: {
      title: "Uygulamalar, oyunlar ve araçlar",
      description: "Anıl Karaca’nın geliştirdiği uygulamalar, oyun ve dijital ürünler ile kısa bir belgesel.",
      kicker: "Ürünler ve film",
      before: "Ürettiğim ",
      em: "işler",
      after: "",
      lede: "iOS uygulamaları, bir Chrome eklentisi, geliştirilmekte olan bir oyun ve kısa bir belgesel.",
      products: "01 · Ürünler",
      film: "02 · Film",
      filmMeta: "2021 · 9 dk.",
    },
    about: {
      title: "Anıl Karaca hakkında — İzmir’de veri gazetecisi ve yazılım geliştirici",
      description:
        "Anıl Karaca, İzmir’de yaşayan bir veri gazetecisi ve yazılım geliştirici. Haber merkezlerinde ve kent iletişiminde geçen on yılın ardından veriyle haber yapıyor, uygulamalar geliştiriyor.",
      kicker: "Hakkımda · İzmir, Türkiye",
      before: "Merhaba, ben ",
      em: "Anıl",
      after: ".",
      bio: "İzmir’de yaşayan bir veri gazetecisi ve yazılım geliştiriciyim. Beş yıl haber merkezlerinde, beş yıl da belediye iletişiminde çalıştım. Bugün veriyle haber yapıyor; uygulamalar, oyunlar ve dijital ürünler geliştiriyorum.",
      contactButton: "İletişime geçin",
      workButton: "Yazılarımı okuyun",
      photoAlt: "Ekose gömlekli Anıl Karaca gülümsüyor",
      experience: "01 · Deneyim",
      education: "02 · Eğitim",
      contact: "03 · İletişim",
      thesis: "Tez:",
    },
    article: {
      method: "Yöntem",
      keepReading: "Okumaya devam edin",
      before: "Diğer ",
      em: "hikâyeler",
      after: "",
      allArticles: "Tüm yazılar",
      updated: "Güncelleme:",
    },
    footer: {
      ctaQuestion: "Aklınızda bir veri seti, bir hikâye ya da bir uygulama mı var?",
      ctaBefore: "",
      ctaEm: "Konuşalım",
      tagline: "İzmir’de yaşayan veri gazetecisi ve yazılım geliştirici.",
      site: "Site",
      cheatsheet: "Hikâye rehberi (İngilizce)",
      elsewhere: "Bağlantılar",
      copy: "Kopyala",
      copied: "Kopyalandı ✓",
      copiedStatus: "E-posta adresi kopyalandı",
      top: "Başa dön",
    },
    languageName: { en: "İngilizce", tr: "Türkçe" },
    kinds: {
      app: { platform: "iOS uygulaması", action: "App Store" },
      extension: { platform: "Chrome eklentisi", action: "Chrome Web Mağazası" },
      game: { platform: "Oyun", action: "Web sitesi" },
      film: { platform: "Belgesel", action: "YouTube" },
    },
  },
} as const;

export const t = (lang: Lang) => ui[lang];

/** Navigation links in a language, in menu order. */
export const navLinks = (lang: Lang) => [
  { href: path("articles", lang), label: ui[lang].nav.articles },
  { href: path("projects", lang), label: ui[lang].nav.projects },
  { href: path("about", lang), label: ui[lang].nav.about },
];
