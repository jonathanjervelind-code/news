# Hämtar alla källor (RSS) och sparar dem i data/sources.json.
# Körs av GitHub varje morgon, före upplagan skrivs. Ingen AI här, bara hämtning.
import json, os, re, time, html, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEEDS = [
    ("nyt", "New York Times", "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml"),
    ("nyt", "New York Times", "https://rss.nytimes.com/services/xml/rss/nyt/World.xml"),
    ("nyt-sci", "New York Times", "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml"),
    ("dn", "DN", "https://www.dn.se/rss/"),
    ("athletic", "The Athletic", "https://www.nytimes.com/athletic/rss/news/"),
    ("guardian", "The Guardian", "https://www.theguardian.com/news/series/the-long-read/rss"),
    ("quanta", "Quanta", "https://www.quantamagazine.org/feed/"),
]
MEDIA = "{http://search.yahoo.com/mrss/}"
FOOT = ["premier league", "champions league", "europa league", "arsenal", "chelsea", "liverpool", "tottenham", "manchester",
        "newcastle", "aston villa", "la liga", "serie a", "bundesliga", "uefa", "fifa", "world cup", "soccer", "football",
        "transfer", "real madrid", "barcelona", "bayern", "psg", "/football/", "fa cup", "carabao"]
THEME = {"world": "Världen", "us": "USA", "politics": "Politik", "business": "Ekonomi", "technology": "Teknik",
         "science": "Vetenskap", "health": "Hälsa", "well": "Hälsa", "climate": "Klimat", "arts": "Kultur", "books": "Böcker",
         "movies": "Film", "music": "Musik", "sports": "Sport", "upshot": "Analys", "t-magazine": "Design",
         "sverige": "Sverige", "varlden": "Världen", "ekonomi": "Ekonomi", "kultur": "Kultur", "sport": "Sport",
         "vetenskap": "Vetenskap", "stockholm": "Sverige", "debatt": "Analys", "ledare": "Analys"}


def text(el, tag):
    e = el.find(tag)
    return (e.text or "").strip() if e is not None and e.text else ""


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def image(it):
    for tag in (MEDIA + "content", MEDIA + "thumbnail", "enclosure"):
        for e in it.findall(tag):
            u = e.get("url")
            if u and (tag != "enclosure" or (e.get("type") or "").startswith("image")):
                return u
    m = re.search(r'<img[^>]+src="([^"]+)"', it.findtext("description") or "")
    return m.group(1) if m else ""


def theme(feed, link):
    if feed == "athletic":
        return "Fotboll"
    if feed in ("guardian", "quanta"):
        return ""
    p = re.sub(r"^https?://[^/]+/", "", link).split("/")
    p = [x for x in p if x and not x.isdigit() and x not in ("interactive", "live")]
    if p[:2] == ["us", "politics"]:
        return "Politik"
    return THEME.get(p[0], "") if p else ""


def fetch(feed, source, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (news-app; personal)"})
    raw = urllib.request.urlopen(req, timeout=30).read()
    root = ET.fromstring(raw)
    out = []
    for it in root.iter("item"):
        title, link = clean(text(it, "title")), text(it, "link")
        if not title or not link:
            continue
        try:
            t = int(parsedate_to_datetime(text(it, "pubDate")).timestamp() * 1000)
        except Exception:
            t = 0
        a = {"feed": feed, "source": source, "title": title, "link": link,
             "desc": clean(text(it, "description"))[:600], "img": image(it), "t": t, "theme": theme(feed, link)}
        if feed == "athletic":
            s = (title + " " + a["desc"] + " " + link).lower()
            if "how to watch" in s or "how-to-watch" in s or not any(k in s for k in FOOT):
                continue
        out.append(a)
    return out


os.makedirs("data", exist_ok=True)
items, seen, report = [], set(), {}
for feed, source, url in FEEDS:
    try:
        got = fetch(feed, source, url)
        report[url] = len(got)
        for a in got:
            if a["link"] not in seen:
                seen.add(a["link"])
                items.append(a)
    except Exception as e:
        report[url] = "fel: " + str(e)[:120]

json.dump({"fetched": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "report": report, "items": items},
          open("data/sources.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(report, ensure_ascii=False, indent=1))
