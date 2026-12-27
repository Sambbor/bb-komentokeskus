#!/usr/bin/env python3
"""
BB-komentokeskus 2026-2027 — Automaattinen foorumi- ja uutiskierros (08:00 & 19:00 EET).

Hakee julkiset Big Brother Suomi 2026 -aiheiset otsikot ja keskustelut ja kirjoittaa
ne tiedostoon data/live-forums.json GitHub Pages -sivustoa varten.
Käyttää vain Python 3 -standardikirjastoa.
"""

from __future__ import annotations

import html
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "data" / "live-forums.json"
TIMEOUT = 15
UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 "
    "(BB-komentokeskus-bot/1.0; +https://github.com/Sambbor/bb-komentokeskus)"
)


def fetch_text(url: str, accept: str = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8") -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": accept,
            "Accept-Language": "fi-FI,fi;q=0.9,en;q=0.5",
        },
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        raw = resp.read()
        charset = resp.headers.get_content_charset() or "utf-8"
        return raw.decode(charset, errors="replace")


def clean_text(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def dedupe_items(items: list[dict[str, str]], limit: int = 8) -> list[dict[str, str]]:
    seen: set[str] = set()
    out: list[dict[str, str]] = []
    for item in items:
        title = clean_text(item.get("title", ""))
        link = item.get("link", "").strip()
        if not title or not link:
            continue
        key = title.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append({"title": title[:140], "link": link})
        if len(out) >= limit:
            break
    return out


def parse_google_news_rss(query: str, limit: int = 8) -> list[dict[str, str]]:
    url = (
        "https://news.google.com/rss/search?q="
        + urllib.parse.quote(query)
        + "&hl=fi&gl=FI&ceid=FI:fi"
    )
    xml_text = fetch_text(url, accept="application/rss+xml, application/xml, text/xml")
    root = ET.fromstring(xml_text)
    items: list[dict[str, str]] = []
    for item in root.findall(".//item"):
        title = item.findtext("title") or ""
        link = item.findtext("link") or ""
        if title and link:
            items.append({"title": title, "link": link})
    return dedupe_items(items, limit=limit)


def fetch_bbplaza() -> dict:
    url = "https://bbplaza.org/forum/viewforum.php?f=217"
    source = {
        "id": "bbplaza",
        "name": "BB Plaza — BB Suomi 2026",
        "url": url,
        "ok": False,
        "items": [],
        "note": "",
    }
    try:
        page = fetch_text(url)
        # phpBB topictitle links
        pattern = re.compile(
            r'<a[^>]+href="([^"]*viewtopic\.php[^"]+)"[^>]*class="[^"]*topictitle[^"]*"[^>]*>(.*?)</a>'
            r'|<a[^>]+class="[^"]*topictitle[^"]*"[^>]*href="([^"]*viewtopic\.php[^"]+)"[^>]*>(.*?)</a>',
            re.IGNORECASE | re.DOTALL,
        )
        found: list[dict[str, str]] = []
        for m in pattern.finditer(page):
            href = html.unescape(m.group(1) or m.group(3) or "")
            title = clean_text(m.group(2) or m.group(4) or "")
            if not href or not title:
                continue
            # Strip phpBB session id if present
            href = re.sub(r"(&amp;|&|\?)sid=[0-9a-f]+", "", href)
            full_link = urllib.parse.urljoin("https://bbplaza.org/forum/", href)
            found.append({"title": title, "link": full_link})
        items = dedupe_items(found, limit=8)
        source["items"] = items
        source["ok"] = bool(items)
        if not items:
            source["note"] = "Aihelistaa ei saatu jäsennettyä — avaa BB Plaza suoraan linkistä."
    except Exception as exc:
        source["note"] = f"Suorahaku estyi ({type(exc).__name__}) — avaa BB Plaza suoraan linkistä."
    return source


def is_bb_relevant(title: str) -> bool:
    t = title.lower()
    return any(
        kw in t
        for kw in (
            "big brother",
            "bb suomi",
            "bb-suomi",
            "bb2026",
            "bb 2026",
            "bb-talo",
            "bb-asuk",
            "bb-kausi",
            "bbplaza",
            "bb plaza",
            "isoveli",
            "katsomo+ 24/7",
        )
    )


def fetch_fanisivut() -> dict:
    url = "https://www.fanisivut.net/bigbrother/sbb/"
    source = {
        "id": "fanisivut",
        "name": "BB Suomi Fanisivut",
        "url": url,
        "ok": False,
        "items": [],
        "note": "",
    }
    try:
        page = fetch_text(url)
        found: list[dict[str, str]] = []
        link_re = re.compile(
            r'<a[^>]+href=["\']([^"\']*/uutiset/uutiset-kausi-2026/[^"\']+/\d+/?)["\'][^>]*>(.*?)</a>',
            re.IGNORECASE | re.DOTALL,
        )
        for m in link_re.finditer(page):
            href = urllib.parse.urljoin(url, html.unescape(m.group(1)))
            title = clean_text(m.group(2))
            if len(title) < 12 or re.match(r"^\d{1,2}\.\d{1,2}\.\d{4}", title):
                continue
            found.append({"title": title, "link": href})
        items = dedupe_items(found, limit=8)
        source["items"] = items
        source["ok"] = bool(items)
        if not items:
            source["note"] = "Uutisotsikoita ei löytynyt automaattisesti — avaa Fanisivut suoraan."
    except Exception as exc:
        source["note"] = f"Fanisivut ei vastannut ({type(exc).__name__}) — avaa suoraan linkistä."
    return source


def fetch_google_news_bb() -> dict:
    search_url = "https://news.google.com/search?q=%22Big+Brother+Suomi%22&hl=fi&gl=FI&ceid=FI:fi"
    source = {
        "id": "gnews",
        "name": "Suomen uutiset (MTV, IS, IL, HS)",
        "url": search_url,
        "ok": False,
        "items": [],
        "note": "",
    }
    try:
        items = parse_google_news_rss('"Big Brother Suomi" OR "BB Suomi" when:14d', limit=8)
        source["items"] = items
        source["ok"] = bool(items)
        if not items:
            source["note"] = "Ei uusia uutisnostoja viime päiviltä."
    except Exception as exc:
        source["note"] = f"Uutissyöte ei vastannut ({type(exc).__name__})."
    return source


def fetch_reddit() -> dict:
    url = "https://www.reddit.com/r/Suomi/search/?q=Big%20Brother&restrict_sr=1&sort=new"
    api_url = "https://www.reddit.com/r/Suomi/search.json?q=Big+Brother&restrict_sr=1&sort=new&t=month&limit=8"
    source = {
        "id": "reddit",
        "name": "Reddit r/Suomi",
        "url": url,
        "ok": False,
        "items": [],
        "note": "",
    }
    try:
        raw = fetch_text(api_url, accept="application/json")
        data = json.loads(raw)
        children = data.get("data", {}).get("children", [])
        found = []
        for ch in children:
            post = ch.get("data", {})
            title = post.get("title", "")
            permalink = post.get("permalink", "")
            comments = post.get("num_comments", 0)
            if title and permalink:
                found.append(
                    {
                        "title": f"{title} ({comments} komm.)",
                        "link": f"https://www.reddit.com{permalink}",
                    }
                )
        items = dedupe_items(found, limit=8)
        source["items"] = items
        source["ok"] = bool(items)
        if not items:
            source["note"] = "Ei uusia r/Suomi BB-ketjuja vielä — avaa haku suoraan linkistä."
    except Exception:
        try:
            raw_items = parse_google_news_rss('site:reddit.com/r/Suomi "Big Brother" when:30d', limit=8)
            items = [it for it in raw_items if is_bb_relevant(it["title"])][:6]
            source["items"] = items
            source["ok"] = bool(items)
            if not items:
                source["note"] = "Ei tuoreita r/Suomi BB-ketjuja indeksissä — avaa r/Suomi suoraan linkistä."
        except Exception as exc:
            source["note"] = f"Reddit-haku ei vastannut ({type(exc).__name__})."
    return source


def fetch_community_and_ylilauta() -> dict:
    url = "https://ylilauta.org/tv"
    source = {
        "id": "ylilauta_forums",
        "name": "Ylilauta /tv & Foorumikeskustelu",
        "url": url,
        "ok": False,
        "items": [],
        "note": "",
    }
    found: list[dict[str, str]] = []

    # 1. Tappara.co public Discourse thread JSON for Big Brother Suomi 2026
    try:
        raw = fetch_text(
            "https://tappara.co/t/big-brother-suomi-2026/51382.json",
            accept="application/json",
        )
        data = json.loads(raw)
        posts = data.get("post_stream", {}).get("posts", [])
        posts_count = data.get("posts_count", len(posts))
        for p in posts[-5:][::-1]:
            user = p.get("username", "käyttäjä")
            snippet = clean_text(p.get("cooked", ""))[:95]
            pnum = p.get("post_number", 1)
            if snippet:
                found.append(
                    {
                        "title": f"Tappara.co #{pnum} ({user}): {snippet}…",
                        "link": f"https://tappara.co/t/big-brother-suomi-2026/51382/{pnum}",
                    }
                )
        if not found and posts_count:
            found.append(
                {
                    "title": f"Tappara.co: Big Brother Suomi 2026 ({posts_count} viestiä)",
                    "link": "https://tappara.co/t/big-brother-suomi-2026/51382",
                }
            )
    except Exception:
        pass

    # 2. Recent BB-relevant Ylilauta / BB Plaza index hits
    try:
        indexed = parse_google_news_rss(
            '(site:ylilauta.org OR site:bbplaza.org) ("Big Brother" OR "BB 2026") when:14d',
            limit=6,
        )
        for it in indexed:
            if is_bb_relevant(it["title"]):
                found.append(it)
    except Exception:
        pass

    items = dedupe_items(found, limit=8)
    source["items"] = items
    source["ok"] = bool(items)
    if not items:
        source["note"] = "Avaa Ylilauta /tv suoraan otsikkolinkistä live-lankaa varten."
    return source


def main() -> int:
    tz = ZoneInfo("Europe/Helsinki")
    now = datetime.now(tz)
    slot = "Aamubrief 08:00" if now.hour < 14 else "Iltabrief 19:00"
    fetched_at = now.strftime("%d.%m.%Y klo %H:%M")

    sources = [
        fetch_bbplaza(),
        fetch_google_news_bb(),
        fetch_fanisivut(),
        fetch_reddit(),
        fetch_community_and_ylilauta(),
    ]

    payload = {
        "fetchedAt": fetched_at,
        "slot": slot,
        "timezone": "Europe/Helsinki",
        "isoTimestamp": now.isoformat(timespec="seconds"),
        "sources": sources,
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    ok_count = sum(1 for s in sources if s["ok"])
    total_items = sum(len(s["items"]) for s in sources)
    print(f"Updated {OUT_FILE}: {fetched_at} | {ok_count}/{len(sources)} sources ok | {total_items} items")
    return 0


if __name__ == "__main__":
    sys.exit(main())
