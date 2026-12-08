"""Generate the eight CVs in cvs/, each as PDF and Word (not published to the website).

Run with the project virtualenv:

    .venv/bin/python scripts/generate_cvs.py

Four versions (data, product, communications, AI and automation), each in
English and Turkish. All fit on one page except the AI CV, which may use two.

Built for applicant tracking systems: one column, no tables or images, standard
section names, plain-text contact details and dates, real selectable text.
Inter is bundled in scripts/fonts (SIL Open Font License).
Keep the generated PDFs outside public/ so they remain repository-only files.
"""

import re
from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    Paragraph as _Paragraph,
    SimpleDocTemplate,
    Spacer,
)

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "scripts" / "fonts"
OUT = ROOT / "cvs"

pdfmetrics.registerFont(TTFont("Inter", FONTS / "Inter-Regular.ttf"))
pdfmetrics.registerFont(TTFont("Inter-SemiBold", FONTS / "Inter-SemiBold.ttf"))
# Straight quotes match the keywords recruiters type into an ATS search.
ATS_CHARS = str.maketrans({"’": "'", "‘": "'", "“": '"', "”": '"'})


class Paragraph(_Paragraph):
    def __init__(self, text, *args, **kwargs):
        super().__init__(text.translate(ATS_CHARS), *args, **kwargs)


pdfmetrics.registerFontFamily("Inter", normal="Inter", bold="Inter-SemiBold")

INK = colors.HexColor("#1d1d1b")
TEXT = colors.HexColor("#33322f")
MUTED = colors.HexColor("#6a6862")
RULE = colors.HexColor("#d9d7d0")

MARGIN_X = 18 * mm
MARGIN_Y = 13 * mm


def style(name, size, leading, color=TEXT, font="Inter", **kw):
    return ParagraphStyle(
        name, fontName=font, fontSize=size, leading=leading, textColor=color, **kw
    )


S = {
    "name": style("name", 20, 24, INK, "Inter-SemiBold", spaceAfter=3),
    "headline": style("headline", 10.5, 14, MUTED),
    "contact": style("contact", 8.6, 12, MUTED),
    "section": style("section", 9.4, 12, INK, "Inter-SemiBold"),
    "body": style("body", 9, 12.8, TEXT),
    "role": style("role", 9.6, 12.6, INK, "Inter-SemiBold"),
    "meta": style("meta", 8.6, 12, MUTED),
    "bullet": style("bullet", 9, 12.6, TEXT, leftIndent=10, bulletIndent=1, bulletFontName="Inter"),
}


def link(label, url):
    # Links stay ink-coloured: parsers read the text, people can still click it.
    return f'<link href="{url}">{label}</link>'


def section(title):
    return [
        Spacer(1, 8),
        Paragraph(title, S["section"]),
        HRFlowable(width="100%", thickness=0.6, color=RULE, spaceBefore=3, spaceAfter=5),
    ]


def entry(title, meta, bullets=()):
    parts = [Paragraph(title, S["role"]), Paragraph(meta, S["meta"])]
    if bullets:
        parts.append(Spacer(1, 2))
        parts += [Paragraph(item, S["bullet"], bulletText="•") for item in bullets]
    parts.append(Spacer(1, 5))
    return KeepTogether(parts)


# ── Shared facts ─────────────────────────────────────────────────────
SITE = "https://anilkaraca.com"
EMAIL = "info@anilkaraca.com"
PROFILES = (
    f"{link('linkedin.com/in/anil-karaca', 'https://www.linkedin.com/in/anil-karaca/')} | "
    f"{link('github.com/arthlor', 'https://github.com/arthlor')} | "
    f"{link('anilkaraca.com', SITE)}"
)

CONTACT_LINES = {
    "en": [
        f"İzmir, Türkiye | +90 554 656 01 50 | {link(EMAIL, 'mailto:' + EMAIL)}",
        PROFILES,
        "Open to remote work",
    ],
    "tr": [
        f"İzmir, Türkiye | +90 554 656 01 50 | {link(EMAIL, 'mailto:' + EMAIL)}",
        PROFILES,
        "Doğum tarihi: 12.09.1993 | Askerlik durumu: Yapıldı | Uzaktan çalışmaya açık",
    ],
}

HEADINGS = {
    "en": {
        "summary": "Summary",
        "skills": "Skills",
        "experience": "Experience",
        "projects": "Projects",
        "education": "Education",
    },
    "tr": {
        "summary": "Özet",
        "skills": "Beceriler",
        "experience": "İş Deneyimi",
        "projects": "Projeler",
        "education": "Eğitim",
    },
}

NAMES = {"en": "Anil Karaca", "tr": "Anıl Karaca"}

CITY = {
    "en": "İzmir Metropolitan Municipality and İZBETON | İzmir, Türkiye",
    "tr": "İzmir Büyükşehir Belediyesi ve İZBETON | İzmir, Türkiye",
}
NEWSROOMS = "BirGün, dokuz8HABER, Ege’de Sonsöz | Türkiye"

# Months are estimates the owner asked for; check them against the SGK service record.
# Roles after İZBETON: an MP's social media advisor for one year, then
# Buca İmar ve İnşaat Sanayi Teknik Hizmetler A.Ş. (BUCAMAR), ongoing.
BUCAMAR = {
    "en": ("Social Media Advisor",
           "Buca İmar A.Ş. (BUCAMAR), a Buca Municipality company | İzmir, Türkiye | 12/2025 - Present"),
    "tr": ("Sosyal Medya Danışmanı",
           "Buca İmar A.Ş. (BUCAMAR), Buca Belediyesi iştiraki | İzmir, Türkiye | 12/2025 - Günümüz"),
}
MP = {
    "en": ("Social Media Advisor to a Member of Parliament",
           "Grand National Assembly of Türkiye (TBMM) | 12/2024 - 11/2025"),
    "tr": ("Milletvekili Sosyal Medya Danışmanı",
           "Türkiye Büyük Millet Meclisi (TBMM) | 12/2024 - 11/2025"),
}


def role(fact, lang, bullets):
    title, meta = fact[lang]
    return (title, meta, bullets)

EDUCATION = {
    "en": [
        ("Master’s Degree, New Media", "Kadir Has University | 2017 - 2019",
         "GPA 3.68/4.00. Thesis: News readers’ perception of clickbait news."),
        ("Bachelor’s Degree, Journalism", "Ege University | 2011 - 2015",
         "Erasmus exchange semester, University of Lodz, 2014."),
    ],
    "tr": [
        ("Yüksek Lisans, Yeni Medya", "Kadir Has Üniversitesi | 2017 - 2019",
         "GNO 3,68/4,00. Tez: News readers’ perception of clickbait news."),
        ("Lisans, Gazetecilik", "Ege Üniversitesi | 2011 - 2015",
         "Erasmus değişim programı, Lodz Üniversitesi (Polonya), 2014."),
    ],
}

LANGUAGES = {
    "en": ("Languages", "Turkish (native), English (professional working proficiency)"),
    "tr": ("Diller", "Türkçe (ana dil), İngilizce (profesyonel çalışma yeterliliği)"),
}

# ── Links shown in the CVs ───────────────────────────────────────────
APPS = {
    "ChoreUs": "https://apps.apple.com/us/app/choreus-gamify-boring-chores/id6755533194",
    "Yeşer": "https://apps.apple.com/us/app/ye%C5%9Fer/id6747253728",
    "Bohça": "https://apps.apple.com/us/app/%C3%A7eyiz-planlay%C4%B1c%C4%B1-boh%C3%A7a/id6763038436",
    "Slay or Nay": "https://apps.apple.com/tr/app/ai-fit-check-slay-or-nay/id6757414884",
    "BookmarksUnchained": "https://chromewebstore.google.com/detail/bookmarksunchained/labedgjmiihkpnobbbimeagbnlobpcce",
    "Nevaland": "https://nevaland.day/",
}
A = {name: link(name, url) for name, url in APPS.items()}
ARTICLES = SITE + "/articles/"
DOCUMENTARY = "https://www.youtube.com/watch?v=iZtaIuGnjzU"

# ── CV content ───────────────────────────────────────────────────────
CVS = [
    # 1. Data journalism
    {
        "file": "Anil_Karaca_Data_Journalist_CV",
        "en": {
            "headline": "Data Journalist | Data Analyst",
            "keywords": "data journalism, data analysis, data visualization, Python, pandas, SQL, PostgreSQL, Excel, D3.js, React, Three.js, QGIS, Datawrapper, Flourish, Tableau, fact-checking",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Data journalist and analyst with ten years in digital newsrooms and public-sector communications. "
            "Collects, cleans, and analyzes data with Python and SQL, and publishes the findings as clear, "
            "interactive stories and visualizations in English and Turkish.",
            "skills": [
                ("Data analysis", "Python (pandas, NumPy), SQL (PostgreSQL), Excel, data cleaning, web scraping, descriptive statistics"),
                ("Visualization", "D3.js, React, Three.js, Datawrapper, Flourish, Tableau, QGIS"),
                ("Journalism", "Data reporting, public records research, source verification, fact-checking, editing"),
            ],
            "experience": [
                ("Data Journalist and Developer", "Self-employed | Remote | 01/2025 - Present", [
                    "Report and publish data-driven stories on cities, public services, transport, demographics, and elections.",
                    "Collect, clean, and analyze open government data with Python and SQL.",
                    f"Selected stories: {link('İzmir’s traffic risk in 17,000 incident records', ARTICLES + 'izmir-trafik-kazasi-raporu/')}; "
                    f"{link('Turkey’s 2024 local elections', ARTICLES + 'turkey-elections-red-wave/')}; "
                    f"{link('296,000 Istanbul fire brigade missions', ARTICLES + 'yanginlarin-otesinde-itfaiye-faaliyet-raporu/')}.",
                    "Build interactive charts, maps, and 3D visualizations with D3.js, React, and Three.js.",
                    "Design PostgreSQL databases and track product analytics in Supabase for my own apps.",
                ]),
                role(BUCAMAR, "en", [
                    "Run social media for the company and its restaurants, cafés, and service units; track post performance.",
                    "Rebuilt the company’s corporate website and moved its news archive to the new site.",
                ]),
                role(MP, "en", [
                    "Ran a member of parliament’s social media accounts: content planning, copywriting, video, and graphics.",
                ]),
                ("Communications Advisor and Data Specialist", CITY["en"] + " | 09/2019 - 11/2024", [
                    "Analyzed municipal datasets, including traffic and transit records, with Python and SQL.",
                    "Built dashboards, charts, and reports for decision-makers and the public.",
                    "Turned complex data into briefings, visual assets, and data stories.",
                ]),
                ("Digital Journalist and Editor", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Reported, verified, and edited news for digital desks on daily deadlines.",
                    "Worked with public records, survey data, and election results using SQL and Excel.",
                    "Produced charts, maps, and explainers for data-driven coverage.",
                ]),
            ],
        },
        "tr": {
            "headline": "Veri Gazetecisi | Veri Analisti",
            "keywords": "veri gazeteciliği, veri analizi, veri görselleştirme, Python, pandas, SQL, PostgreSQL, Excel, D3.js, React, Three.js, QGIS, Datawrapper, Flourish, Tableau, doğrulama",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Dijital haber merkezlerinde ve kamu iletişiminde on yıllık deneyime sahip bir veri gazetecisi ve analistiyim. "
            "Kamu verilerini Python ve SQL ile topluyor, temizliyor ve analiz ediyorum; bulguları Türkçe ve İngilizce "
            "olarak anlaşılır, etkileşimli haberlere ve görselleştirmelere dönüştürüyorum.",
            "skills": [
                ("Veri analizi", "Python (pandas, NumPy), SQL (PostgreSQL), Excel, veri temizleme, web kazıma, betimsel istatistik"),
                ("Görselleştirme", "D3.js, React, Three.js, Datawrapper, Flourish, Tableau, QGIS"),
                ("Gazetecilik", "Veri haberciliği, resmî kayıt araştırması, kaynak doğrulama, teyit, editörlük"),
            ],
            "experience": [
                ("Veri Gazetecisi ve Geliştirici", "Serbest Çalışan | Uzaktan | 01/2025 - Günümüz", [
                    "Kentler, kamu hizmetleri, ulaşım, nüfus ve seçimler üzerine veri haberleri hazırlıyor ve yayımlıyorum.",
                    "Açık kamu verilerini Python ve SQL ile topluyor, temizliyor ve analiz ediyorum.",
                    f"Seçilmiş haberler: {link('İzmir’in kat haritası: 899 bin kayıt', ARTICLES + 'izmire-tepeden-bakanlar/')}; "
                    f"{link('17 bin trafik kazası kaydı', ARTICLES + 'izmir-trafik-kazasi-raporu/')}; "
                    f"{link('İstanbul İtfaiyesi’nin 296 bin görevi', ARTICLES + 'yanginlarin-otesinde-itfaiye-faaliyet-raporu/')}.",
                    "D3.js, React ve Three.js ile etkileşimli grafikler, haritalar ve 3D görselleştirmeler geliştiriyorum.",
                    "Kendi uygulamalarım için Supabase üzerinde PostgreSQL veritabanları tasarlıyor ve ürün analitiğini takip ediyorum.",
                ]),
                role(BUCAMAR, "tr", [
                    "Şirketin ve bünyesindeki restoran, kafe ve hizmet birimlerinin sosyal medya hesaplarını yönetiyor, paylaşım performansını takip ediyorum.",
                    "Şirketin kurumsal web sitesini yeniden geliştirdim ve haber arşivini yeni siteye taşıdım.",
                ]),
                role(MP, "tr", [
                    "Bir milletvekilinin sosyal medya hesaplarını yönettim; içerik planlaması, metin yazımı, video ve grafik üretimini üstlendim.",
                ]),
                ("İletişim Danışmanı ve Veri Uzmanı", CITY["tr"] + " | 09/2019 - 11/2024", [
                    "Trafik ve toplu taşıma kayıtları dâhil belediye verilerini Python ve SQL ile analiz ettim.",
                    "Karar vericiler ve kamuoyu için paneller, grafikler ve raporlar hazırladım.",
                    "Karmaşık kamu verilerini brifinglere, görsellere ve veri haberlerine dönüştürdüm.",
                ]),
                ("Dijital Gazeteci ve Editör", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Dijital haber masaları için günlük yayın temposunda haber yazdım, doğruladım ve düzenledim.",
                    "Resmî kayıtlar, anket verileri ve seçim sonuçları üzerinde SQL ve Excel ile çalıştım.",
                    "Veriye dayalı haberler için grafikler, haritalar ve açıklayıcı içerikler ürettim.",
                ]),
            ],
        },
    },
    # 2. Product development
    {
        "file": "Anil_Karaca_Product_Developer_CV",
        "en": {
            "headline": "Product Developer | Apps, Games, and Digital Products",
            "keywords": "product developer, product management, mobile app development, iOS, React Native, Expo, React, TypeScript, Supabase, PostgreSQL, RevenueCat, Chrome extension, game development, UX, product analytics",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Independent product developer who designs, builds, and ships apps, games, and browser tools end to end: "
            "scope, UX, development, monetization, and release. Brings ten years of journalism and communications "
            "experience to product writing, user research, and analytics.",
            "skills": [
                ("Product", "Product discovery, scoping, roadmapping, UX design, onboarding, subscription design, product analytics, App Store and Chrome Web Store release"),
                ("Development", "TypeScript, JavaScript, React Native, Expo, React, Astro, Supabase, PostgreSQL, RevenueCat, Chrome extensions, Git"),
                ("AI", "Claude Code, AI coding agents, Gemini API, prompt engineering, ElevenLabs, Remotion, HyperFrames"),
                ("Data", "Python, SQL, analytics and event tracking"),
            ],
            "experience": [
                ("Product Developer", "Self-employed | Remote | 01/2025 - Present", [
                    "Design, build, and release apps, games, and browser extensions from concept to launch.",
                    f"Shipped four iOS apps ({A['ChoreUs']}, {A['Yeşer']}, {A['Bohça']}, {A['Slay or Nay']}) and a Chrome extension ({A['BookmarksUnchained']}); a game, {A['Nevaland']}, is in development.",
                    "Develop mobile apps with React Native and Expo, and web products with React and Astro.",
                    "Implement authentication, sync, and shared data with Supabase (PostgreSQL); add subscriptions with RevenueCat.",
                    "Use product analytics to refine onboarding, retention mechanics, and features.",
                ]),
                role(BUCAMAR, "en", [
                    "Run social media for the company and its restaurants, cafés, and service units.",
                    "Rebuilt the company’s corporate website in Astro; designed the restaurant and café menus.",
                ]),
                role(MP, "en", [
                    "Ran a member of parliament’s social media accounts: content planning, copywriting, video, and graphics.",
                ]),
                ("Communications Advisor", CITY["en"] + " | 09/2019 - 11/2024", [
                    "Translated stakeholder needs into web portals, reporting tools, and dashboards.",
                    "Scoped requirements and coordinated designers, developers, and agencies through delivery.",
                ]),
                ("Digital Journalist and Editor", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Built reader-facing interactive graphics and data tools for digital coverage.",
                    "Analyzed data with SQL and Excel on daily deadlines.",
                ]),
            ],
        },
        "tr": {
            "headline": "Ürün Geliştirici | Uygulamalar, Oyunlar ve Dijital Ürünler",
            "keywords": "ürün geliştirici, ürün yönetimi, mobil uygulama geliştirme, iOS, React Native, Expo, React, TypeScript, Supabase, PostgreSQL, RevenueCat, Chrome eklentisi, oyun geliştirme, UX, ürün analitiği",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Uygulama, oyun ve tarayıcı araçlarını fikirden yayına kadar uçtan uca geliştiren bağımsız bir ürün geliştiricisiyim; "
            "kapsam, kullanıcı deneyimi, gelir modeli ve yayın süreçlerini yönetiyorum. Gazetecilik ve iletişimdeki on yıllık "
            "deneyimimi ürün metinlerine, kullanıcı araştırmasına ve analitiğe yansıtıyorum.",
            "skills": [
                ("Ürün", "Ürün keşfi, kapsam belirleme, yol haritası, kullanıcı deneyimi (UX) tasarımı, kullanıcı karşılama (onboarding), abonelik modeli tasarımı, ürün analitiği, App Store ve Chrome Web Store’da yayın"),
                ("Geliştirme", "TypeScript, JavaScript, React Native, Expo, React, Astro, Supabase, PostgreSQL, RevenueCat, Chrome eklentileri, Git"),
                ("Yapay zeka", "Claude Code, yapay zeka kodlama ajanları, Gemini API, prompt mühendisliği, ElevenLabs, Remotion, HyperFrames"),
                ("Veri", "Python, SQL, ürün analitiği, olay (event) takibi"),
            ],
            "experience": [
                ("Ürün Geliştirici", "Serbest Çalışan | Uzaktan | 01/2025 - Günümüz", [
                    "Uygulama, oyun ve tarayıcı eklentilerini tasarlıyor, geliştiriyor ve yayımlıyorum.",
                    f"App Store’da dört iOS uygulaması ({A['ChoreUs']}, {A['Yeşer']}, {A['Bohça']}, {A['Slay or Nay']}), Chrome Web Store’da bir eklenti ({A['BookmarksUnchained']}) yayımladım; {A['Nevaland']} adlı oyunum geliştirme aşamasında.",
                    "React Native ve Expo ile mobil uygulamalar, React ve Astro ile web ürünleri geliştiriyorum.",
                    "Supabase (PostgreSQL) ile kimlik doğrulama, senkronizasyon ve ortak veri altyapısını; RevenueCat ile abonelik sistemini kuruyorum.",
                    "Kullanıcı karşılama akışlarını, kullanıcı bağlılığını ve ürün özelliklerini ürün analitiğiyle geliştiriyorum.",
                ]),
                role(BUCAMAR, "tr", [
                    "Şirketin ve bünyesindeki restoran, kafe ve hizmet birimlerinin sosyal medya hesaplarını yönetiyorum.",
                    "Şirketin kurumsal web sitesini Astro ile yeniden geliştirdim; restoran ve kafe menülerini tasarladım.",
                ]),
                role(MP, "tr", [
                    "Bir milletvekilinin sosyal medya hesaplarını yönettim; içerik planlaması, metin yazımı, video ve grafik üretimini üstlendim.",
                ]),
                ("İletişim Danışmanı", CITY["tr"] + " | 09/2019 - 11/2024", [
                    "Paydaş ihtiyaçlarını web portallarına, raporlama araçlarına ve panellere dönüştürdüm.",
                    "Gereksinimleri belirledim; tasarımcıları, yazılımcıları ve ajansları teslim aşamasına kadar koordine ettim.",
                ]),
                ("Dijital Gazeteci ve Editör", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Dijital haberler için okura yönelik etkileşimli grafikler ve veri araçları hazırladım.",
                    "Kamu verilerini günlük yayın temposunda SQL ve Excel ile analiz ettim.",
                ]),
            ],
        },
    },
    # 3. Communications
    {
        "file": "Anil_Karaca_Communications_Specialist_CV",
        "en": {
            "headline": "Corporate Communications Specialist",
            "keywords": "corporate communications, public relations, campaign management, social media management, content strategy, copywriting, editing, video production, agency management, stakeholder management, crisis communication, brand consistency",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Communications specialist with experience in public-sector campaigns and digital newsrooms. "
            "Plans campaigns, writes and edits copy, produces video, and manages agencies from brief to delivery, "
            "keeping messaging clear and consistent across channels.",
            "skills": [
                ("Communications", "Corporate communications, public relations, campaign planning, crisis communication, stakeholder management, agency management, brand consistency"),
                ("Content", "Copywriting, editing, social media management, content planning, video production and editing, graphic design"),
                ("Data", "Data visualization, dashboards, Python, SQL, Excel"),
            ],
            "experience": [
                role(BUCAMAR, "en", [
                    "Plan and run social media for the company and its restaurants, cafés, and service units.",
                    "Write copy and produce graphics, short videos, and menus, using generative AI tools where they help.",
                    "Keep a content calendar of special days and campaigns; report post performance to management.",
                ]),
                role(MP, "en", [
                    "Managed a member of parliament’s social media accounts on a daily political news cycle.",
                    "Wrote posts and statements; produced video clips and graphics from parliamentary and field work.",
                    "Monitored the agenda and public reaction, and responded quickly to current events.",
                ]),
                ("Writer and Product Developer", "Self-employed | Remote | 01/2025 - Present", [
                    "Write product messaging, store listings, and launch communication for my apps and tools.",
                    "Publish data-driven articles in English and Turkish.",
                ]),
                ("Communications Advisor", CITY["en"] + " | 09/2019 - 11/2024", [
                    "Planned and ran public campaigns and social media channels for a metropolitan municipality.",
                    "Wrote and edited campaign copy; produced graphics and video for digital channels.",
                    "Briefed advertising and media agencies and reviewed their work through delivery.",
                    f"Wrote, shot, and edited {link('a short documentary', DOCUMENTARY)} on a municipal field team.",
                    "Prepared dashboards and visual reports that explained data to executives.",
                ]),
                ("Digital Journalist and Editor", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Reported, verified, and edited news for digital desks on daily deadlines.",
                    "Fact-checked stories and verified sources and public records.",
                    "Produced explainers and graphics for a general audience.",
                ]),
            ],
        },
        "tr": {
            "headline": "Kurumsal İletişim Uzmanı",
            "keywords": "kurumsal iletişim, halkla ilişkiler, kampanya yönetimi, sosyal medya yönetimi, içerik stratejisi, metin yazarlığı, editörlük, video prodüksiyonu, ajans yönetimi, paydaş yönetimi, kriz iletişimi, marka tutarlılığı",
            "order": ["summary", "skills", "experience", "education"],
            "summary": "Kamu kurumlarında, siyasi iletişimde ve dijital haber merkezlerinde deneyimli bir iletişim uzmanıyım. "
            "Kampanya planlıyor, metin yazıp düzenliyor, video üretiyor ve ajans işlerini brifingden teslime kadar "
            "yönetiyorum; mesajın tüm kanallarda net ve tutarlı kalmasını sağlıyorum.",
            "skills": [
                ("İletişim", "Kurumsal iletişim, halkla ilişkiler, kampanya planlama, kriz iletişimi, paydaş yönetimi, ajans yönetimi, marka tutarlılığı"),
                ("İçerik", "Metin yazarlığı, editörlük, sosyal medya yönetimi, içerik planlama, video prodüksiyonu ve kurgu, grafik tasarım"),
                ("Veri", "Veri görselleştirme, panel (dashboard) hazırlama, Python, SQL, Excel"),
            ],
            "experience": [
                role(BUCAMAR, "tr", [
                    "Şirketin ve bünyesindeki restoran, kafe ve hizmet birimlerinin sosyal medyasını yönetiyorum.",
                    "Paylaşım metinlerini yazıyor; grafik, kısa video ve menüleri gerektiğinde üretken yapay zeka araçlarıyla hazırlıyorum.",
                    "Özel günler ve kampanyalar için içerik takvimi hazırlıyor, paylaşım performansını yönetime raporluyorum.",
                ]),
                role(MP, "tr", [
                    "Bir milletvekilinin sosyal medya hesaplarını günlük siyasi gündemin temposunda yönettim.",
                    "Paylaşım ve açıklama metinleri yazdım; meclis ve saha çalışmaları için video ve grafik ürettim.",
                    "Gündemi ve kamuoyunun tepkilerini izledim; güncel gelişmelere hızla yanıt verdim.",
                ]),
                ("Yazar ve Ürün Geliştirici", "Serbest Çalışan | Uzaktan | 01/2025 - Günümüz", [
                    "Uygulamalarım ve araçlarım için ürün mesajlarını, mağaza metinlerini ve lansman iletişimini yazıyorum.",
                    "Türkçe ve İngilizce veri haberleri yayımlıyorum.",
                ]),
                ("İletişim Danışmanı", CITY["tr"] + " | 09/2019 - 11/2024", [
                    "Belediyenin kamu kampanyalarını ve sosyal medya kanallarını planlayıp yürüttüm.",
                    "Kampanya metinlerini yazıp düzenledim; dijital kanallar için grafik ve video ürettim.",
                    "Reklam ve medya ajanslarına brifing verdim ve işlerini teslime kadar denetledim.",
                    f"Belediyenin bir saha ekibini anlatan {link('kısa bir belgeseli', DOCUMENTARY)} yazdım, çektim ve kurguladım.",
                    "Kamu verilerini yöneticilere anlatan paneller ve görsel raporlar hazırladım.",
                ]),
                ("Dijital Gazeteci ve Editör", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Dijital haber masaları için günlük yayın temposunda haber yazdım, doğruladım ve düzenledim.",
                    "Haberlerin teyidini yaptım; kaynakları ve resmî kayıtları doğruladım.",
                    "Genel okur kitlesi için açıklayıcı içerikler ve grafikler hazırladım.",
                ]),
            ],
        },
    },
    # 4. AI and automation. Targets roles such as "Yapay Zeka ve Otomasyon Uzmanı".
    # Every tool named here appears in the owner's projects or was confirmed by the owner.
    {
        "file": "Anil_Karaca_AI_Automation_Specialist_CV",
        "max_pages": 2,
        "en": {
            "headline": "AI and Automation Specialist | Generative AI, AI Agents, and AI-Assisted Development",
            "keywords": "artificial intelligence, AI automation, generative AI, GenAI, large language models, LLM, AI agents, multi-agent orchestration, prompt engineering, context engineering, Claude, Claude Code, MCP, Gemini API, ElevenLabs, Higgsfield, Google Flow, Veo, HyperFrames, Remotion, Whisper, workflow automation, process automation, API integration, Python, TypeScript, Supabase, Playwright, test automation",
            "order": ["summary", "skills", "experience", "projects", "education"],
            "summary": "AI and automation specialist who designs, builds, and ships products end to end with generative AI and AI coding agents. "
            "Runs multi-agent development workflows in Claude Code and integrates large language models (LLMs) such as Gemini into apps. "
            "Automates video, voice, image, and 3D content production with ElevenLabs, HyperFrames, Remotion, Higgsfield, and Google Flow. "
            "Shipped four iOS apps on the App Store, a Chrome extension, and several websites. Brings ten years of journalism, data analysis, "
            "and public-sector communications to process analysis, documentation, and stakeholder management.",
            "skills": [
                ("Generative AI and LLMs", "Claude, Claude Code, Gemini, Gemini API, large language model (LLM) integration, "
                 "prompt engineering, context engineering, AI agents, multi-agent orchestration, Model Context Protocol (MCP), Cursor, Codex"),
                ("AI content production", "Higgsfield, Google Flow (Veo), ElevenLabs (voice-over and sound effects), HyperFrames, Remotion, "
                 "Whisper (speech to text), Tripo (image to 3D), Canva, CapCut"),
                ("Automation and integration", "Workflow and process automation, Python, Node.js, REST API integration, webhooks, "
                 "serverless functions (Supabase Edge Functions), test automation with Playwright, CI/CD with GitHub Actions"),
                ("Development", "TypeScript, JavaScript, React, React Native, Expo, Next.js, Astro, Three.js, Unity 6 (C#), "
                 "Supabase, PostgreSQL, MySQL, Git"),
                ("Data", "Python (pandas), SQL, data analysis, dashboards, data visualization"),
            ],
            "experience": [
                ("AI Product Developer and Automation Specialist", "Self-employed | Remote | 01/2025 - Present", [
                    "Design, build, and release apps, games, and tools end to end with AI coding agents: four iOS apps on the App Store, a Chrome extension, and several websites.",
                    "Run several Claude Code agents in parallel and manage their tasks and rules with written guidelines and MCP servers.",
                    "Integrate large language model (LLM) features into apps; added a Gemini-powered writing assistant to a live iOS app.",
                    "Built an AI-assisted quality control process for my 3D game: Gemini automatically reviews the game’s 3D models against the art direction.",
                    "Automate video production end to end: script, ElevenLabs voice-over, HyperFrames or Remotion editing, 4K output, and YouTube descriptions.",
                    "Produce AI images and video with Higgsfield and Google Flow (Veo), and sound effects with ElevenLabs.",
                    "Keep the quality of AI-written code high with automated tests and CI pipelines in GitHub Actions.",
                ]),
                role(BUCAMAR, "en", [
                    "Plan and run social media for the company and its restaurants, cafés, and service units.",
                    "Produce graphics, short videos, and voice-overs with generative AI tools (Higgsfield, Google Flow, ElevenLabs, Canva).",
                    "Rebuilt the company’s corporate website; designed the restaurant and café menus.",
                ]),
                role(MP, "en", [
                    "Ran a member of parliament’s social media accounts on a daily political news cycle, covering content planning, copywriting, video, and graphics.",
                ]),
                ("Communications Advisor and Data Specialist", CITY["en"] + " | 09/2019 - 11/2024", [
                    "Analyzed municipal data, including traffic and transit records, with Python and SQL; built dashboards and reports for decision-makers.",
                    "Defined requirements for web portals and reporting tools; coordinated designers, developers, and agencies through delivery.",
                    "Planned public campaigns and social media; wrote, shot, and edited a short documentary.",
                ]),
                ("Digital Journalist and Editor", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Reported, verified, and edited news on daily deadlines; analyzed public data with SQL and Excel.",
                ]),
            ],
            "projects": [
                (A["Nevaland"], "3D farming and life-sim game in development (nevaland.day). Built with Unity 6 and parallel Claude Code agents; Gemini for visual quality control, Tripo for 3D models, and ElevenLabs for sound."),
                (A["ChoreUs"], "iOS app on the App Store that turns household chores into a game. Built with React Native, Expo, Supabase, and RevenueCat."),
                (link("Slay or Nay (Rate OOTD)", APPS["Slay or Nay"]), "iOS app that gives AI feedback on outfit photos."),
                (f"{A['Bohça']} and {A['Yeşer']}", "A shared dowry planner with lists and budgets, and a daily gratitude journal; two iOS apps."),
                (A["BookmarksUnchained"], "Chrome extension that turns browser bookmarks and saved X posts into a private, searchable library."),
                ("Automated YouTube series", "Two Turkish YouTube channels made with an AI-assisted automated production pipeline (HyperFrames, ElevenLabs)."),
                ("Websites", "A wedding album where guests upload photos for approval (Next.js, Supabase), and a bilingual website with an admin panel for a surgeon (Astro, MySQL)."),
            ],
        },
        "tr": {
            "headline": "Yapay Zeka ve Otomasyon Uzmanı | Üretken Yapay Zeka, Yapay Zeka Ajanları, Yapay Zeka Destekli Geliştirme",
            "keywords": "yapay zeka, yapay zeka uzmanı, otomasyon uzmanı, süreç otomasyonu, iş akışı otomasyonu, üretken yapay zeka, büyük dil modelleri, LLM, yapay zeka ajanları, AI agent, prompt mühendisliği, Claude, Claude Code, MCP, Gemini API, ElevenLabs, Higgsfield, Google Flow, Veo, HyperFrames, Remotion, Whisper, API entegrasyonu, Python, TypeScript, Supabase, Playwright, test otomasyonu",
            "order": ["summary", "skills", "experience", "projects", "education"],
            "summary": "Üretken yapay zeka ve yapay zeka kodlama ajanlarıyla uçtan uca ürün tasarlayan, geliştiren ve yayımlayan bir yapay zeka ve otomasyon uzmanıyım. "
            "Claude Code ile çoklu ajan (multi-agent) geliştirme süreçleri yürütüyor, Gemini gibi büyük dil modellerini (LLM) uygulamalara entegre ediyorum. "
            "Video, ses, görsel ve 3D içerik üretimini ElevenLabs, HyperFrames, Remotion, Higgsfield ve Google Flow ile otomatikleştiriyorum. "
            "App Store’da dört iOS uygulaması, Chrome Web Store’da bir eklenti ve çeşitli web siteleri yayımladım. Gazetecilik, veri analizi ve "
            "kamu iletişimindeki on yıllık deneyimimi süreç analizine, dokümantasyona ve paydaş yönetimine taşıyorum.",
            "skills": [
                ("Üretken yapay zeka ve LLM", "Claude, Claude Code, Gemini, Gemini API, büyük dil modeli (LLM) entegrasyonu, "
                 "prompt mühendisliği (prompt engineering), bağlam mühendisliği (context engineering), yapay zeka ajanları (AI agents), "
                 "çoklu ajan orkestrasyonu, Model Context Protocol (MCP), Cursor, Codex"),
                ("Yapay zeka ile içerik üretimi", "Higgsfield, Google Flow (Veo), ElevenLabs (seslendirme ve ses efekti), HyperFrames, Remotion, "
                 "Whisper (konuşmadan metne), Tripo (görselden 3D modele), Canva, CapCut"),
                ("Otomasyon ve entegrasyon", "İş akışı ve süreç otomasyonu, Python, Node.js, REST API entegrasyonu, webhook, "
                 "sunucusuz fonksiyonlar (Supabase Edge Functions), Playwright ile test otomasyonu, GitHub Actions ile CI/CD"),
                ("Yazılım geliştirme", "TypeScript, JavaScript, React, React Native, Expo, Next.js, Astro, Three.js, Unity 6 (C#), "
                 "Supabase, PostgreSQL, MySQL, Git"),
                ("Veri", "Python (pandas), SQL, veri analizi, panel (dashboard) hazırlama, veri görselleştirme"),
            ],
            "experience": [
                ("Yapay Zeka Ürün Geliştirici ve Otomasyon Uzmanı", "Serbest Çalışan | Uzaktan | 01/2025 - Günümüz", [
                    "Uygulama, oyun ve araçları yapay zeka kodlama ajanlarıyla uçtan uca tasarlıyor, geliştiriyor ve yayımlıyorum: App Store’da dört iOS uygulaması, Chrome Web Store’da bir eklenti ve çeşitli web siteleri.",
                    "Birden fazla Claude Code ajanını paralel olarak çalıştırıyor; ajanların görev ve kurallarını yazılı yönergeler ve MCP sunucularıyla yönetiyorum.",
                    "Uygulamalara büyük dil modeli (LLM) özellikleri entegre ediyorum; yayındaki bir iOS uygulamasına Gemini tabanlı bir metin asistanı ekledim.",
                    "Geliştirdiğim 3D oyun için yapay zeka destekli bir kalite kontrol süreci kurdum: Gemini, oyundaki 3D modelleri sanat yönergesine göre otomatik olarak değerlendiriyor.",
                    "Video üretimini uçtan uca otomatikleştiriyorum: senaryo, ElevenLabs ile seslendirme, HyperFrames veya Remotion ile kurgu, 4K çıktı ve YouTube açıklamaları.",
                    "Higgsfield ve Google Flow (Veo) ile yapay zeka destekli görsel ve video, ElevenLabs ile ses efekti üretiyorum.",
                    "Yapay zekanın yazdığı kodun kalitesini otomatik testler ve GitHub Actions ile kurduğum CI süreçleriyle güvence altına alıyorum.",
                ]),
                role(BUCAMAR, "tr", [
                    "Şirketin ve bünyesindeki restoran, kafe ve hizmet birimlerinin sosyal medya hesaplarını planlıyor ve yönetiyorum.",
                    "Grafik, kısa video ve seslendirmeleri üretken yapay zeka araçlarıyla (Higgsfield, Google Flow, ElevenLabs, Canva) hazırlıyorum.",
                    "Şirketin kurumsal web sitesini yeniden geliştirdim; restoran ve kafe menülerini tasarladım.",
                ]),
                role(MP, "tr", [
                    "Bir milletvekilinin sosyal medya hesaplarını günlük siyasi gündemin temposunda yönettim; içerik planlaması, metin yazımı, video ve grafik üretimini üstlendim.",
                ]),
                ("İletişim Danışmanı ve Veri Uzmanı", CITY["tr"] + " | 09/2019 - 11/2024", [
                    "Trafik ve toplu taşıma kayıtları dâhil belediye verilerini Python ve SQL ile analiz ettim; karar vericiler için paneller ve raporlar hazırladım.",
                    "Web portalları ve raporlama araçları için gereksinimleri belirledim; tasarımcıları, yazılımcıları ve ajansları teslime kadar koordine ettim.",
                    "Kamu kampanyalarını ve sosyal medya çalışmalarını planladım; kısa bir belgeseli yazdım, çektim ve kurguladım.",
                ]),
                ("Dijital Gazeteci ve Editör", NEWSROOMS + " | 09/2014 - 08/2019", [
                    "Günlük yayın temposunda haber yazdım, doğruladım ve düzenledim; kamu verilerini SQL ve Excel ile analiz ettim.",
                ]),
            ],
            "projects": [
                (A["Nevaland"], "Geliştirme aşamasındaki 3D çiftlik ve yaşam simülasyonu oyunu (nevaland.day). Unity 6 ve paralel Claude Code ajanlarıyla geliştiriliyor; Gemini ile görsel kalite kontrol, Tripo ile 3D model ve ElevenLabs ile ses üretimi."),
                (A["ChoreUs"], "Ev işlerini oyunlaştıran, App Store’da yayında olan iOS uygulaması. React Native, Expo, Supabase ve RevenueCat ile geliştirdim."),
                (link("Slay or Nay (Rate OOTD)", APPS["Slay or Nay"]), "Kıyafet fotoğraflarına yapay zeka ile geri bildirim veren iOS uygulaması."),
                (f"{A['Bohça']} ve {A['Yeşer']}", "Liste ve bütçe takibi sunan ortak çeyiz planlayıcısı ile günlük şükran günlüğü; iki iOS uygulaması."),
                (A["BookmarksUnchained"], "Tarayıcı yer imlerini ve X’te kaydedilen gönderileri özel, aranabilir bir kütüphaneye dönüştüren Chrome eklentisi."),
                ("Otomatik YouTube serileri", "Yapay zeka destekli otomatik üretim hattıyla hazırlanan iki Türkçe YouTube kanalı (HyperFrames, ElevenLabs)."),
                ("Web siteleri", "Misafirlerin fotoğraf yükleyebildiği, onay mekanizmalı bir düğün albümü (Next.js, Supabase) ve yönetim panelli, iki dilli bir hekim web sitesi (Astro, MySQL)."),
            ],
        },
    },
]


def build(cv, lang):
    data = cv[lang]
    heads = HEADINGS[lang]
    if lang == "tr":
        name = cv.get("file_tr", cv["file"] + "_TR")
    else:
        name = cv["file"]
    path = OUT / f"{name}.pdf"

    doc = SimpleDocTemplate(
        str(path),
        pagesize=A4,
        leftMargin=MARGIN_X,
        rightMargin=MARGIN_X,
        topMargin=MARGIN_Y,
        bottomMargin=MARGIN_Y,
        title=f"{NAMES[lang]} - {data['headline']}".translate(ATS_CHARS),
        author=NAMES[lang],
        subject=data["headline"],
        keywords=data["keywords"],
        lang=lang,
        # Start pages in Inter, so the PDF declares no unembedded font.
        initialFontName="Inter",
    )

    story = [
        Paragraph(NAMES[lang], S["name"]),
        Paragraph(data["headline"], S["headline"]),
        Spacer(1, 6),
        *[Paragraph(line, S["contact"]) for line in CONTACT_LINES[lang]],
    ]

    for key in data["order"]:
        story += section(heads[key])
        if key == "summary":
            story.append(Paragraph(data["summary"], S["body"]))
        elif key == "skills":
            for label, text in [*data["skills"], LANGUAGES[lang]]:
                story.append(Paragraph(f"<b>{label}:</b> {text}", S["body"]))
                story.append(Spacer(1, 2))
        elif key == "experience":
            for title, meta, bullets in data["experience"]:
                story.append(entry(title, meta, bullets))
        elif key == "projects":
            for title, text in data["projects"]:
                story.append(Paragraph(f"<b>{title}:</b> {text}", S["bullet"], bulletText="•"))
            story.append(Spacer(1, 3))
        elif key == "education":
            for degree, meta, note in EDUCATION[lang]:
                story.append(entry(f"{degree} | {meta}", note))

    doc.build(story)
    limit = cv.get("max_pages", 1)
    status = f"ok ({doc.page} page{'s' if doc.page > 1 else ''})" if doc.page <= limit else f"WARNING: {doc.page} pages"
    print(f"{path.relative_to(ROOT)}  {status}")


# ── Word copies ──────────────────────────────────────────────────────
# Some employers and ATS ask for Word. The .docx copy has the same text as the
# PDF, uses Word's own heading and bullet styles, and Arial, which every
# computer has.
DOCX_FONT = "Arial"
MARKUP = re.compile(r'(<link href="[^"]+">.*?</link>|<b>.*?</b>)')
LINK = re.compile(r'<link href="([^"]+)">(.*?)</link>')


def docx_hex(color):
    return RGBColor.from_string(color.hexval()[2:].upper())


def add_hyperlink(par, url, text, bold=False):
    r_id = par.part.relate_to(url, RT.HYPERLINK, is_external=True)
    link_el = OxmlElement("w:hyperlink")
    link_el.set(qn("r:id"), r_id)
    run = OxmlElement("w:r")
    props = OxmlElement("w:rPr")
    if bold:
        props.append(OxmlElement("w:b"))
    run.append(props)
    text_el = OxmlElement("w:t")
    text_el.text = text
    text_el.set(qn("xml:space"), "preserve")
    run.append(text_el)
    link_el.append(run)
    par._p.append(link_el)


def add_markup(par, text, bold=False):
    """Write the CV mini-markup (<b>, <link>) into a Word paragraph."""
    text = text.translate(ATS_CHARS)
    for part in MARKUP.split(text):
        if not part:
            continue
        if part.startswith("<b>"):
            add_markup(par, part[3:-4], bold=True)
        elif (m := LINK.fullmatch(part)):
            add_hyperlink(par, m.group(1), m.group(2), bold)
        else:
            par.add_run(part).bold = bold or None


def docx_style(doc, name, size, color, bold=False, before=0, after=0, base=None):
    st = doc.styles[name] if name in [s.name for s in doc.styles] else doc.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    if base:
        st.base_style = doc.styles[base]
    st.font.name = DOCX_FONT
    st.font.size = Pt(size)
    st.font.bold = bold
    st.font.italic = False
    st.font.color.rgb = docx_hex(color)
    # Drop decoration from Word's built-in styles: the Title border and the
    # letter spacing and theme fonts of Title and Subtitle.
    for tag in ("w:pBdr",):
        for el in st.element.findall(".//" + qn(tag)):
            el.getparent().remove(el)
    for tag in ("w:spacing", "w:rFonts"):
        for el in st.element.rPr.findall(qn(tag)) if st.element.rPr is not None else []:
            if tag == "w:spacing" or el.get(qn("w:asciiTheme")):
                el.getparent().remove(el)
    st.font.name = DOCX_FONT
    pf = st.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.1
    pf.keep_with_next = name in ("Heading 1", "CV Role")
    return st


def build_docx(cv, lang):
    data = cv[lang]
    heads = HEADINGS[lang]
    name = cv.get("file_tr", cv["file"] + "_TR") if lang == "tr" else cv["file"]
    path = OUT / f"{name}.docx"

    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = Mm(18)
    sec.top_margin = sec.bottom_margin = Mm(13)

    normal = docx_style(doc, "Normal", 9.5, TEXT, after=2)
    lang_el = OxmlElement("w:lang")
    lang_el.set(qn("w:val"), "tr-TR" if lang == "tr" else "en-US")
    normal.element.get_or_add_rPr().append(lang_el)
    docx_style(doc, "Title", 20, INK, bold=True, base="Normal")
    docx_style(doc, "Subtitle", 11, MUTED, after=4, base="Normal")
    docx_style(doc, "Heading 1", 10.5, INK, bold=True, before=10, after=3, base="Normal")
    docx_style(doc, "CV Role", 10, INK, bold=True, before=4, base="Normal")
    docx_style(doc, "CV Meta", 9, MUTED, after=2, base="Normal")
    docx_style(doc, "List Bullet", 9.5, TEXT, after=1)

    props = doc.core_properties
    props.title = f"{NAMES[lang]} - {data['headline']}".translate(ATS_CHARS)
    props.author = NAMES[lang]
    props.subject = data["headline"]
    # Word allows 255 characters here; ATS do not read this field.
    props.keywords = data["keywords"][:255].rsplit(",", 1)[0] if len(data["keywords"]) > 255 else data["keywords"]
    props.language = "tr-TR" if lang == "tr" else "en-US"

    def para(text, style):
        p = doc.add_paragraph(style=style)
        add_markup(p, text)
        return p

    para(NAMES[lang], "Title")
    para(data["headline"], "Subtitle")
    for line in CONTACT_LINES[lang]:
        para(line, "CV Meta")

    for key in data["order"]:
        para(heads[key], "Heading 1")
        if key == "summary":
            para(data["summary"], "Normal")
        elif key == "skills":
            for label, text in [*data["skills"], LANGUAGES[lang]]:
                para(f"<b>{label}:</b> {text}", "Normal")
        elif key == "experience":
            for title, meta, bullets in data["experience"]:
                para(title, "CV Role")
                para(meta, "CV Meta")
                for item in bullets:
                    para(item, "List Bullet")
        elif key == "projects":
            for title, text in data["projects"]:
                para(f"<b>{title}:</b> {text}", "List Bullet")
        elif key == "education":
            for degree, meta, note in EDUCATION[lang]:
                para(f"{degree} | {meta}", "CV Role")
                para(note, "CV Meta")

    doc.save(path)
    print(f"{path.relative_to(ROOT)}  ok")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for cv in CVS:
        for lang in ("en", "tr"):
            build(cv, lang)
            build_docx(cv, lang)


if __name__ == "__main__":
    main()
