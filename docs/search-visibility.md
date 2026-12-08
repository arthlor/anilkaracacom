# Search and AI visibility

This document tells you how anilkaraca.com can appear in search results and in AI answers for its niches. It covers what crawlers see today, what the code now does, the steps outside the code, and how to measure the results. The research is from 8 December 2026.

Start with section 3. Section 7 has a deadline on 10 December 2026.

GEO (generative engine optimization) means work that makes AI assistants find, trust and cite a page. Classic SEO and GEO share most of the work. A crawler is a program that downloads pages for a search engine or an AI company. An AI answer can cite only a page that a search index or a crawler can read.

## 1. Where the site stands on 8 December 2026

The checks below used the live site, its DNS records and an assistant's web search.

Problems found:

1. Cloudflare blocks the main AI crawlers. A user agent is the name that a crawler sends with each request. Requests with the GPTBot, ClaudeBot, CCBot and PerplexityBot user agents get HTTP 403. PerplexityBot fills Perplexity's search index, so Perplexity cannot cite the site. OAI-SearchBot, Claude-SearchBot, Googlebot and Bingbot get through. These tests sent the names from an ordinary computer, so the real crawlers can get different results. AI Crawl Control in Cloudflare shows what the real crawlers get.
2. Cloudflare adds its own block of rules above the site's robots.txt. The setting for this is now called Bot Preference Sync. That block disallows GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, GoogleOther, Google-CloudVertexBot, Amazonbot, meta-externalagent and about twenty more. It also sets `Content-Signal: search=yes,ai-train=no,use=reference`. The site's own rules below it allow the same crawlers, so crawlers get two sets of rules that disagree. Google-Extended also controls the Gemini app, so the Gemini app cannot use the site for its answers.
3. A web search for the domain name and for "Anıl Karaca veri gazetecisi" did not return the site. It returned other people with the same or a similar name: a finance executive (Anil Karaca), a basketball player (Anıl Karaca, Wikidata item Q135262190) and a footballer (Anıl Karaer).
4. A search for the motorcycle story's main finding returned only news sites. The AI summary said that no source gives the "two in five new vehicles" ratio. The site gives it, but the search index does not have the page.
5. DNS has no verification record for Google Search Console, Bing Webmaster Tools or Yandex Webmaster. Only an SPF record exists. A tool can also be verified by an HTML tag or by Google Analytics, so make sure that each tool is set up.
6. The live sitemap has no `lastmod` dates. The Turkish pages are not in it yet, because they are not deployed yet.
7. The live llms.txt gives every article URL with a double slash, for example `/articles/turkiye-motosiklet-patlamasi//`. The articles list page had the same error in its structured data.
8. No page linked to the storytelling cheat sheet. Crawlers found it only through the sitemap.
9. Articles had no visible byline. The structured data named the author, but the page did not.
10. Chart data lives in SVG, canvas and WebGL. Most AI crawlers do not run JavaScript, and no crawler reads numbers from a chart image. The key numbers are also in the article text, which is correct.
11. https://www.anilkaraca.com/ returns HTTP 404. People who type the www address get an error, and links to it lead nowhere.

Already good:

- Structured data for the person, the website, articles, breadcrumbs, the profile page and the list pages. Structured data is a block of machine-readable facts in the page, in the JSON-LD format.
- hreflang links between the four English and Turkish page pairs. An hreflang link names the same page in another language.
- Server-rendered HTML. The text needs no JavaScript. Each chart loads its script as it comes into view (`client:visible`).
- A robots meta tag that allows large image previews and full snippets.
- Fast pages: preloaded fonts, and an analytics script that waits for an idle page.

## 2. What the code does now

| File | Change |
| --- | --- |
| `public/robots.txt` | Allows search engines, AI search crawlers, user-triggered fetchers and training crawlers by name. The list follows each company's own documentation from December 2026. Adds `Content-Signal: search=yes, ai-input=yes, ai-train=yes`. |
| `astro.config.mjs` | The sitemap gets a `lastmod` date for every article and list page, from the frontmatter dates. English and Turkish page pairs name each other with hreflang links. |
| `src/lib/seo.ts`, `src/lib/site.ts` | The site's structured data gives "Anil Karaca" and "anilkaraca.com" as other names for the site, which Google uses for the site name in results. The person in the structured data gets a `disambiguatingDescription` and more topics in `knowsAbout`. It also links to Wikidata for both universities and to the App Store developer page. Every article names the author with all profile links. Article images come in 16:9, 4:3 and 1:1 crops. Breadcrumbs follow the article's language. |
| `src/layouts/ArticleLayout.astro` | A visible byline links to the about page with `rel="author"`. When an article has `updatedDate`, the page shows it. |
| `src/i18n/ui.ts`, `src/views/AboutView.astro` | Page titles name the work and the place. The home page title now ends with "Data journalist and developer in İzmir". The visible headings did not change. |
| `src/components/Footer.astro` | A footer link to the storytelling cheat sheet. Profile links carry `rel="me"`, which says that they belong to the same person. |
| `src/pages/llms.txt.ts` | Correct article URLs, a disambiguation note, a topic line, key figures, the cheat sheet, the Turkish pages and a link to the full text. |
| `src/pages/llms-full.txt.ts`, `src/lib/markdown.ts` | A new file, `/llms-full.txt`, with every article as Markdown: facts first, then the full text and the method. |
| `src/pages/rss.xml.ts`, `src/views/ArticlesView.astro` | Correct article URLs, and the author's name in each feed item. |
| `public/_headers` | The llms files and the IndexNow key file stay out of search results. So do the copies of the site at the Cloudflare Pages addresses that end in `pages.dev`. |
| `README.md` | Points to this document and to the IndexNow command. |
| `scripts/indexnow.mjs`, `public/dd731dcae3316a352c5aad3093041beb.txt` | Tells Bing, Yandex and the other IndexNow engines about changed pages. |
| `scripts/storytelling-cheatsheet/build.mjs`, `public/storytelling-cheatsheet.html` | The cheat sheet gets structured data: the page, its author and all concepts as defined terms with their own anchors. |
| `public/deliverables/deniz-goktas-olu-deniz/report.html` | Structured data, a robots meta tag, and links back to the site from the byline and the footer. |

To tell search engines about a changed page, deploy first and then run:

```bash
npm run indexnow -- https://anilkaraca.com/articles/new-story/
```

To send every URL in the sitemap once, for example after the first deploy of this change, run:

```bash
npm run indexnow -- --all
```

Add `--dry-run` to see the request without sending it.

## 3. Do these first

These steps happen outside the code. Do them in this order. They take about two hours.

### 3.1 Cloudflare

1. Deploy this change.
2. In the Cloudflare dashboard, go to Security > Settings.
3. Filter by Bot traffic, then select AI Crawler and Agent access policies.
4. Set Search, Agents and Training to Allow, then select Save.
5. Never set Training to Block. Since 15 September 2026, Block also stops Googlebot, Bingbot and Applebot.
6. Turn off Bot Preference Sync. It adds Cloudflare's own rules above the site's robots.txt.
7. Open https://anilkaraca.com/robots.txt. Make sure that its first line starts with "# Search engines and AI assistants are welcome".
8. Open AI Crawl Control. Make sure that no crawler is set to Block.
9. A week later, look at the status codes in AI Crawl Control. Make sure that GPTBot, ClaudeBot and PerplexityBot get 200, not 403.
10. If PerplexityBot still gets 403, set it to Allow in AI Crawl Control. Cloudflare removed its verified-bot status in August 2025.
11. Go to Rules and create a redirect rule from the template "Redirect from WWW to root".
12. Turn on Crawler Hints, in the Caching section of the dashboard. After a page changes, Cloudflare tells the IndexNow engines about it.

Cloudflare does not say that Crawler Hints works for Pages sites. Keep using the IndexNow script too.

If you do not want AI models to learn from the site, set Training to Disallow, not Block. Then change `ai-train=yes` to `ai-train=no` in `public/robots.txt`.

### 3.2 Google Search Console

1. Add a Domain property for anilkaraca.com. A Domain property covers every address under the domain.
2. Add the TXT record that Google gives to the DNS records in Cloudflare.
3. Under Sitemaps, submit https://anilkaraca.com/sitemap-index.xml.
4. Use URL Inspection on the home page, on /tr/ and on the three newest stories. Select Request indexing for each.
5. If the live test fails and Bot Fight Mode is on, turn Bot Fight Mode off in Cloudflare.
6. Leave Settings > Search generative AI on Include. With Include, AI Overviews and AI Mode can use the site.

### 3.3 Bing Webmaster Tools

1. Sign in at https://www.bing.com/webmasters and import the site from Search Console. Bing then needs no DNS record.
2. Make sure that the sitemap is in the Sitemaps list.
3. Run `npm run indexnow -- --all` once.

Bing says that its index also feeds Copilot, Yahoo, DuckDuckGo and ChatGPT. Microsoft calls IndexNow the main way to tell Bing about new pages.

### 3.4 Yandex Webmaster

Yandex had about 21% of searches in Türkiye in November 2026, by StatCounter's count. Its monthly share swings a lot, so treat the number as a rough guide.

1. Sign in at https://webmaster.yandex.com and add https://anilkaraca.com. Yandex treats www and the root domain as two sites.
2. Prove that you own the site with the HTML file that Yandex gives. Put the file in `public/` and deploy.
3. Keep the file in place. If the file goes away, Yandex removes your access.
4. Submit the sitemap.

The IndexNow script tells Yandex about new pages too.

### 3.5 Brave and Apple

Brave and Apple have no tools for site owners. Brave builds its own index and follows the robots.txt rules for Googlebot. Claude's web search uses Brave Search. Applebot fills the index for Spotlight, Siri and Safari.

## 4. How search engines and AI assistants choose sources

When an AI assistant answers from the web, it searches an index, reads passages and cites some of them. Each product uses a different index:

| Product | Where its sources come from | What controls access |
| --- | --- | --- |
| Google AI Overviews and AI Mode | Google's search index. Both started in Türkiye on 18 February 2026. | Googlebot, and Settings > Search generative AI in Search Console |
| Gemini app | Google's search index, at the time of the question | Google-Extended |
| ChatGPT search | OpenAI's own index and partner search providers | OAI-SearchBot |
| Microsoft Copilot | Bing's index | Bingbot and IndexNow |
| Perplexity | Its own index of more than 200 billion URLs | PerplexityBot |
| Claude | Brave Search and Anthropic's own crawler | Googlebot rules for Brave, and Claude-SearchBot |
| Meta AI | Meta's own index | meta-webindexer |
| Siri, Spotlight and Safari | Applebot's index. Siri's AI answers do not support Turkish. | Applebot |
| DuckDuckGo | Mostly Bing, and DuckAssistBot for its answers | Bingbot and DuckAssistBot |
| Yandex Alice AI | Yandex's index | YandexBot and YandexAdditional |

What the research says:

- In the 2024 GEO study, statistics, quotations and cited sources raised visibility in AI answers by up to 41%. Keyword stuffing lowered it.
- In a study of 18,012 ChatGPT citations, 44% came from the first 30% of the page.
- Microsoft's AI splits pages into small parts. Headings, lists and tables help it. Answers hidden in tabs, images or PDFs do not.
- AI assistants cite newer pages than search results do. In a 2026 study, 75% of the cited pages had an update in the last year.
- Mentions of a name on other sites follow AI visibility more closely than links do: 0.66 against 0.22 in an Ahrefs study of large brands. This is a correlation, not proof of cause.
- In a 2026 Ahrefs study, about 38% of the pages that AI Overviews cited were in Google's top 10. Other studies found about 12% for AI Mode and about 8% for ChatGPT.
- GPTBot, ClaudeBot, PerplexityBot and OAI-SearchBot do not run JavaScript. They read only the HTML that the server sends.
- In a 2026 Ahrefs test, structured data did not raise AI citations. Google says that AI features need no special markup. Structured data still feeds search features and names the author.
- Google does not use llms.txt. In an Ahrefs study from June 2026, 97% of llms.txt files got no requests in a month. This site keeps its llms files because they cost nothing.
- The same question gives the same list of sources less than once in 100 tries. Count how often the site appears over many tries.

## 5. Make the name point to you

Search engines and assistants join facts about a person from many sites into one profile. Today a search for "Anıl Karaca" returns other people first. The steps below tie the name to this site.

1. Use one name and one description everywhere: "Anıl Karaca, data journalist and developer in İzmir". Where a site cannot show "ı", write "Anil Karaca".
2. Link every profile to https://anilkaraca.com. This includes LinkedIn, GitHub, X, YouTube, the App Store developer page, the Chrome Web Store listing and nevaland.day.
3. Before you use Wikidata, read the pages Wikidata:Notability and Wikidata:Autobiography. Wikidata accepts an item that serious, public sources describe.
4. Create a Wikidata item for your MA thesis at Kadir Has University. Its record is at https://hdl.handle.net/20.500.12469/2753.
5. Then create an item for yourself. Your thesis item and your bylines in national outlets are the sources for it.
6. Say on your Wikidata user page that you are the subject of the item. If you prefer, ask a neutral editor to create the item.
7. Give your item the description "Turkish data journalist and software developer". The basketball player Anıl Karaca already has the item Q135262190.
8. Add statements to your item. A statement is one fact, for example "occupation: journalist". Add occupation, citizenship, education, official website and your profile IDs. Do not add your date of birth.
9. When the item exists, add its URL to `profileLinks` in `src/lib/site.ts`. The structured data then lists it in `sameAs`.
10. Create an ORCID record with your thesis, jobs, degrees and this site. Add the ORCID URL to `profileLinks` too.
11. If you use Bluesky, set your handle to @anilkaraca.com. This takes one DNS TXT record in Cloudflare.
12. If Google shows a knowledge panel for your name, claim it. Sign in with your YouTube channel or Search Console. Google makes panels by itself, and nobody can request one.

## 6. Content changes

Search engines and AI assistants match a question to a passage, not only to a whole page. A passage with a number, a place and a period is easy to quote. The changes below use that fact. They are not in the code change.

1. Put the main finding and its number in the first paragraph. Three English stories do not do this yet. "Turkey’s 2024 local elections redrew the map" gives no vote share at the start. "Turkey’s birth rate fell for two decades" gives no rate. "Where İzmir’s Traffic Risk Builds" names no street.
2. Under each chart, list its main numbers in plain text, or add a table. Keep the list or table visible. Crawlers do not read the bars of an SVG chart, a canvas or a WebGL scene. Most AI crawlers also do not run JavaScript. Microsoft tells publishers not to hide answers in tabs or put key facts only in images. Today only the İzmir transit map has a table.
3. Show a short box of key findings at the top of each story. The frontmatter (the data block at the top of each MDX file) already holds `summaryEn` for every story and `keyFigure` for three. The box is a design change, so it is not in this change.
4. Write `alt` text for the hero images. Today each hero image has an empty `alt`. Image search and assistants that read images then get no words for the image. This needs a new `heroAlt` field in the frontmatter.
5. If you add new data to a story, set `updatedDate`. The page, the sitemap and the structured data then show the new date. Do not change the date for a small edit. Google asks publishers to change a date only for a real change.
6. Publish English versions of the strongest Turkish stories. The motorcycle, İzmir building-floor and Istanbul fire service stories are only in Turkish. An English search seldom returns a Turkish page. Link each pair with hreflang, as the English and Turkish list pages do now. Article pairs need a small code change for this.
7. In English text, write "Turkey" at least once next to "Türkiye". Many English searchers still type "Turkey". The English titles already do this.
8. Make sure that each app site and each store listing links to anilkaraca.com. Today the App Store marketing and support links go to other domains. Three of them are on shared hosts: pages.dev, workers.dev and lovable.app. A link from each app to this site tells crawlers that one person made the apps and the journalism.

## 7. Off-site plan

AI answers cite large platforms and news sites more often than personal sites. The plan below puts your work on those sites. Dated items come first.

| When | What | Notes |
| --- | --- | --- |
| By 10 December 2026, 12:00 CET (14:00 in Türkiye) | Enter the European Press Prize 2027. | Work from 1 December 2025 to 31 December 2026 is eligible, and Türkiye counts as Europe. A machine translation into English is enough. The İzmir building-floor map is a candidate for the Innovation category. |
| Within 7 days of each new story | Email the story to blog@datawrapper.de for the weekly Data Vis Dispatch. | Write the email yourself. Datawrapper does not answer requests that look AI-generated. |
| December 2026 | Send your 2026 stories to the GIJN Türkçe editor for the year-end list of investigative work from Türkiye. | GIJN Türkçe published such lists in 2021 and 2025. It does not publish its selection rules. |
| January 2027 | Enter the Sigma Awards for data journalism. | The 2027 call is not out yet. The 2026 round closed on 18 January 2026, had no fee and took entries from individuals. |
| By 15 February 2027, 18:00 | Enter Nevaland in the itch.io festival "New games, demos and more". | The festival starts in late February, and the game must be playable by then. Its page needs a description and screenshots. |
| June 2027 | Enter Nevaland in Steam Next Fest. | Steam cancelled the February 2027 festival. A Steam page costs a $100 fee. The registration date for June is not out yet. |
| For each dataset | Put the data on Zenodo and print "Cite as" with its DOI on the story. | A DOI is a permanent ID for a dataset or a paper. Zenodo is free. Google Dataset Search, OpenAlex and ORCID pick up the record. |
| For each story | Write a LinkedIn article. For the larger stories, add a 3-to-5-minute YouTube walkthrough of the charts. | AI Mode cites LinkedIn and YouTube often. Mentions on YouTube follow AI visibility closely in the Ahrefs data. |
| Each quarter | Pitch the data or a methods piece to Journo, NewsLabTurkey, GIJN and local İzmir outlets. | Coverage by others follows AI visibility more closely than links do. |
| When a story fits | Post it to r/dataisbeautiful with [OC] in the title and the source in the first comment. | Read the rules of each subreddit first. Never ask for upvotes. |
| Once | Post BookmarksUnchained as a Show HN on Hacker News. List it on AlternativeTo. | Show HN is for things that people can try at once. |
| For each app | Fill in the App Store keywords for the Turkish and the English listing. | Each listing has its own keyword field of 100 characters. |
| If the film qualifies | Add the 2021 documentary "Ekmeğimizi Büyütüyoruz, Adil Bölüşüyoruz" to IMDb. | IMDb lists films that a selective festival or a non-local TV channel showed. |

## 8. Measure the results

1. In Google Analytics 4, open the AI Assistant channel. It counts visits from ChatGPT, Gemini, DeepSeek, Copilot and Grok. It does not count AI Overviews or AI Mode.
2. To count Perplexity, Claude and Meta AI too, add a custom channel group. Match the session source against this pattern:

```text
chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|meta\.ai|chat\.mistral\.ai
```

3. In Search Console, open the Generative AI performance report. It shows clicks and impressions from AI Overviews and AI Mode.
4. In Bing Webmaster Tools, open AI Performance. It shows how often Copilot and Bing's AI summaries cite the site, and for which queries.
5. In Cloudflare AI Crawl Control, look at the requests from each crawler. A 403 means that Cloudflare blocked the crawler.
6. Once a month, ask the questions below in ChatGPT, Perplexity, Gemini, Copilot and Claude. Ask each question three times. Write down whether the answer cites anilkaraca.com.

Questions to ask:

- Who is Anıl Karaca?
- Which provinces in Türkiye have more motorcycles than cars?
- Türkiye’de trafiğe çıkan yeni araçların kaçı motosiklet?
- How tall are the buildings in İzmir?
- İzmir’de binalar kaç katlı?
- What does the Istanbul Fire Department do besides fighting fires?
- How did public transport in İzmir recover after the pandemic?
- Where do traffic incidents concentrate in İzmir?
- Which app helps plan a çeyiz (trousseau)?
- What storytelling techniques help game writers who use AI?

## 9. What not to do

- Do not set the Training policy in Cloudflare to Block. It also blocks search by Google, Bing and Apple.
- Do not buy links, trade links or ask for upvotes.
- Do not publish many AI-written pages to cover more searches. Google calls this scaled content abuse.
- Do not hide text or instructions for AI assistants in a page. Google's spam policies now cover attempts to manipulate AI answers.
- Do not change the date of a story without a real change. Google lists this as a sign of content made for search engines.
- Do not add FAQ markup to get rich results. Google no longer shows FAQ rich results.
- Do not add `noarchive` or `nocache` to the robots meta tag. Bing reads them as opt-outs from its AI answers.
- Do not build separate Markdown copies of pages for bots. No AI company says that it uses them, and Google says that they are not necessary.
- Do not create a Wikipedia article about yourself. Wikidata's autobiography page advises against it.

## 10. Sources

The research for this document read these pages on 8 December 2026. A date after a link is the publication date.

Crawlers and AI products:

- [OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [ChatGPT search](https://help.openai.com/en/articles/9237897-chatgpt-search)
- [Anthropic crawlers](https://support.claude.com/en/articles/8896518)
- [Anthropic subprocessors, with Brave Search](https://trust.anthropic.com/subprocessors)
- [Perplexity crawlers](https://docs.perplexity.ai/guides/bots)
- [Google crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers)
- [Google-Extended](https://developers.google.com/crawling/docs/google-extended)
- [Applebot](https://support.apple.com/en-us/119829)
- [Meta crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers)
- [Amazon crawlers](https://developer.amazon.com/amazonbot)
- [Mistral crawlers](https://docs.mistral.ai/robots)
- [Bing controls for training and grounding](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), 2026-10-30
- [DuckDuckGo result sources](https://duckduckgo.com/duckduckgo-help-pages/results/sources)
- [Yandex and robots.txt](https://yandex.com/support/webmaster/controlling-robot/robots-txt.html)
- [Yandex Alice AI for site owners](https://yandex.ru/support/webmaster/en/alice)

Cloudflare:

- [AI Crawler and Agent access policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/)
- [Managed robots.txt and content signals](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)
- [Training policy and search crawlers](https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers/), 2026-09-15
- [AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
- [PerplexityBot loses verified status](https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/), 2025-08-04
- [Redirect from WWW to root](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/)
- [Crawler Hints](https://developers.cloudflare.com/cache/advanced-configuration/crawler-hints/)
- [Pages headers and pages.dev](https://developers.cloudflare.com/pages/configuration/headers/)

Google:

- [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Generative AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports), 2026-06-03
- [AI Mode and AI Overviews in Türkiye](https://blog.google/intl/tr-tr/urun-duyurulari/turkiyede-ai-modu-ve-ai-bakisi-donemi-basliyor/)
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Search Central changelog](https://developers.google.com/search/updates)
- [Site names](https://developers.google.com/search/docs/appearance/site-names)
- [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Localized versions and hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Knowledge panels](https://support.google.com/knowledgepanel/answer/7534902)
- [Default channel group in Google Analytics 4](https://support.google.com/analytics/answer/9756891)

Bing and IndexNow:

- [AI Performance in Bing Webmaster Tools](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview), 2026-02-10
- [Microsoft guidance for AI search answers](https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers), 2025-10-08
- [IndexNow documentation](https://www.indexnow.org/documentation)

Studies:

- [GEO: Generative Engine Optimization](https://arxiv.org/abs/2311.09735), KDD 2024
- [Where in a page ChatGPT finds its citations](https://www.searchenginejournal.com/the-science-of-how-ai-pays-attention/561306/), 2026-02-17
- [AI crawlers and JavaScript](https://vercel.com/blog/the-rise-of-the-ai-crawler), 2024-12-17
- [Mentions and AI visibility](https://ahrefs.com/blog/ai-brand-visibility-correlations/), 2025-12-12
- [AI Overview citations and the top 10](https://ahrefs.com/blog/ai-overview-citations-top-10/), 2026-03-02
- [AI citations and Google results](https://ahrefs.com/blog/ai-search-overlap/), 2025-08-11
- [Structured data and AI citations](https://ahrefs.com/blog/schema-ai-citations/), 2026-05-11
- [llms.txt requests](https://ahrefs.com/blog/llmstxt-study/), 2026-06-15
- [Content freshness and AI visibility](https://www.seerinteractive.com/insights/study-content-recencys-impact-on-ai-visibility-in-2026), 2026-07-24
- [Fake dates and AI rankers](https://arxiv.org/abs/2509.11353), 2025-09
- SparkToro, research on how consistent AI recommendations are, 2026-01-27, on [the SparkToro blog](https://sparktoro.com/blog/)
- [Search engine market share in Türkiye](https://gs.statcounter.com/search-engine-market-share/all/turkey)

Off-site plan:

- [European Press Prize 2027 call](https://www.europeanpressprize.com/european-press-prize-2027-now-open-for-entries/), 2026-11-01
- [European Press Prize rules](https://www.europeanpressprize.com/judging/submission-rules/)
- [Data Vis Dispatch](https://www.datawrapper.de/blog/category/data-vis-dispatch)
- [Wikidata: Notability](https://www.wikidata.org/wiki/Wikidata:Notability)
- [Wikidata: Autobiography](https://www.wikidata.org/wiki/Wikidata:Autobiography)
- [Sigma Awards rules](https://sigmaawards.org/rules/)
- [itch.io festival](https://itch.io/jam/new-games-demos-and-more)
- [Steam events](https://partner.steamgames.com/doc/marketing/upcoming_events)
- [Show HN rules](https://news.ycombinator.com/showhn.html)
- [Zenodo](https://zenodo.org)
