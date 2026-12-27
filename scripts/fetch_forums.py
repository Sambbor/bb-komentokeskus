#!/usr/bin/env python3
"""
BB-komentokeskus 2026-2027 — Foorumikoosteiden, live-raporttien ja mietteiden kerääjä (4×/pv EET).

Kirjoittaa kaksi tiedostoa GitHub Pages -sivustoa varten:
  1. data/forum-digests.json — Luettavat pääkoosteet, BB Plazan live-raportit & mietteet,
     Fanisivujen täyspitkät uutis-/mielipidekoosteet, Tappara.co:n uusimmat kommentit ja asukaspulssi.
  2. data/live-forums.json   — Otsikko- ja linkkisyöte Mitä missasin? -välilehdelle.

Käyttää vain Python 3 -standardikirjastoa. Kunnioittaa robots.txt-sääntöjä (BB Plaza Crawl-delay >= 5.5s).
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
CAST_FILE = ROOT / "data" / "cast.json"
LIVE_OUT = ROOT / "data" / "live-forums.json"
DIGEST_OUT = ROOT / "data" / "forum-digests.json"

TZ = ZoneInfo("Europe/Helsinki")
TIMEOUT = 15
BBPLAZA_DELAY_SEC = 5.5
SEASON_START_UTC = datetime(2026, 12, 27, 17, 0, 0, tzinfo=timezone.utc)
RETENTION_DAYS = 7

UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 "
    "(BB-komentokeskus/2.0; +https://github.com/Sambbor/bb-komentokeskus)"
)

_last_bbplaza_req = 0.0


def fetch_text(url: str, accept: str = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", polite_bbplaza: bool = False) -> str:
    global _last_bbplaza_req
    if polite_bbplaza and _last_bbplaza_req > 0:
        wait = BBPLAZA_DELAY_SEC - (time.monotonic() - _last_bbplaza_req)
        if wait > 0:
            time.sleep(wait)

    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": accept,
            "Accept-Language": "fi-FI,fi;q=0.9,en;q=0.5",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            if polite_bbplaza:
                _last_bbplaza_req = time.monotonic()
            raw = resp.read()
            charset = resp.headers.get_content_charset() or "utf-8"
            return raw.decode(charset, errors="replace")
    except urllib.error.HTTPError:
        if polite_bbplaza:
            _last_bbplaza_req = time.monotonic()
        raise


def strip_tag_blocks(markup: str, tag: str, attr_hint: str | None = None) -> str:
    """Remove nested <tag ...>...</tag> blocks cleanly using depth counting."""
    open_re = re.compile(
        rf"<{tag}\b[^>]*>" if not attr_hint else rf"<{tag}\b[^>]*{attr_hint}[^>]*>",
        re.IGNORECASE,
    )
    any_open_re = re.compile(rf"<{tag}\b[^>]*>", re.IGNORECASE)
    close_re = re.compile(rf"</{tag}\s*>", re.IGNORECASE)

    out: list[str] = []
    pos = 0
    n = len(markup)
    while pos < n:
        m = open_re.search(markup, pos)
        if not m:
            out.append(markup[pos:])
            break
        out.append(markup[pos : m.start()])
        depth = 1
        scan = m.end()
        while depth > 0 and scan < n:
            mo = any_open_re.search(markup, scan)
            mc = close_re.search(markup, scan)
            if not mc:
                scan = n
                break
            if mo and mo.start() < mc.start():
                depth += 1
                scan = mo.end()
            else:
                depth -= 1
                scan = mc.end()
        pos = scan
    return "".join(out)


def extract_div_inner_by_class(markup: str, class_name: str) -> str:
    """Extract inner HTML of the first <div ... class="...class_name..."> using div depth counting."""
    start_re = re.compile(rf'<div\b[^>]*class="[^"]*\b{re.escape(class_name)}\b[^"]*"[^>]*>', re.IGNORECASE)
    m = start_re.search(markup)
    if not m:
        return ""
    open_re = re.compile(r"<div\b[^>]*>", re.IGNORECASE)
    close_re = re.compile(r"</div\s*>", re.IGNORECASE)
    depth = 1
    scan = m.end()
    n = len(markup)
    while depth > 0 and scan < n:
        mo = open_re.search(markup, scan)
        mc = close_re.search(markup, scan)
        if not mc:
            return markup[m.end() :]
        if mo and mo.start() < mc.start():
            depth += 1
            scan = mo.end()
        else:
            depth -= 1
            if depth == 0:
                return markup[m.end() : mc.start()]
            scan = mc.end()
    return ""


def html_to_clean_text(raw_html: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", raw_html, flags=re.IGNORECASE)
    text = re.sub(r"</p\s*>", "\n\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    # Strip raw URLs & standalone image filenames
    text = re.sub(r"https?://\S+", "", text)
    text = re.sub(r"\b[\w-]+\.(?:jpg|jpeg|png|gif|webp)\b", "", text, flags=re.IGNORECASE)
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.splitlines()]
    cleaned = "\n".join(ln for ln in lines if ln)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
    return cleaned


def clean_inline(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def make_id(prefix: str, key: str) -> str:
    digest = hashlib.sha1(key.encode("utf-8", errors="ignore")).hexdigest()[:12]
    return f"{prefix}_{digest}"


def load_housemates() -> list[dict]:
    if not CAST_FILE.exists():
        return []
    try:
        data = json.loads(CAST_FILE.read_text(encoding="utf-8"))
        return data.get("housemates", [])
    except Exception:
        return []


def build_housemate_matchers(housemates: list[dict]) -> list[tuple[str, str, re.Pattern]]:
    matchers: list[tuple[str, str, re.Pattern]] = []
    for hm in housemates:
        hm_id = hm.get("id", "")
        name = (hm.get("name") or "").strip()
        if not hm_id or not name:
            continue
        low = name.lower()
        stems = {low}
        # Finnish consonant gradation / inflection stems
        if low.endswith("is"):
            stems.add(low[:-1] + "ks")  # Iris -> Iriks-
        if low.endswith("us"):
            stems.add(low[:-1] + "ks")  # Ville-Markus -> Ville-Markuks-
        if low.endswith("tti"):
            stems.add(low[:-2] + "i")   # Antti -> Anti-
        if low.endswith("ka"):
            stems.add(low[:-2] + "k")   # Luka -> Luk-
        pat = "|".join(re.escape(s) for s in sorted(stems, key=len, reverse=True))
        regex = re.compile(rf"(?<![a-zäöåA-ZÄÖÅ])(?:{pat})[a-zäöå]{{0,5}}(?![a-zäöåA-ZÄÖÅ])", re.IGNORECASE)
        matchers.append((hm_id, name, regex))
    return matchers


def detect_housemates(text: str, matchers: list[tuple[str, str, re.Pattern]], inherited_id: str = "", inherited_name: str = "") -> tuple[list[str], list[str]]:
    ids: list[str] = []
    names: list[str] = []
    seen: set[str] = set()
    if inherited_id and inherited_name:
        ids.append(inherited_id)
        names.append(inherited_name)
        seen.add(inherited_id)
    for hm_id, name, regex in matchers:
        if hm_id in seen:
            continue
        if regex.search(text):
            ids.append(hm_id)
            names.append(name)
            seen.add(hm_id)
    return ids, names


def guess_event_tag(text: str) -> str:
    low = text.lower()
    if any(k in low for k in ("viikkotehtävä", "päivätehtävä", "budjetti", "posti", "tehtävä")):
        return "tehtava"
    if any(k in low for k in ("bileet", "alkohol", "viina", "skumppa", "juoma", "juhla", "uudenvuod")):
        return "bileet"
    if any(k in low for k in ("riita", "draama", "itku", "suuttui", "ärsytt", "kireä")):
        return "draama"
    if any(k in low for k in ("juonitt", "liitto", "nimeämi", "häätö")):
        return "juonittelu"
    if any(k in low for k in ("sääntörik", "rangaist", "kuulutus")):
        return "rikkomus"
    if any(k in low for k in ("naur", "hauska", "hepul", "meemi", "läppä")):
        return "hauska"
    return "muu"


def score_item(kind: str, text: str, hm_count: int, likes: int = 0, replies: int = 0, age_hours: float = 1.0) -> int:
    length = len(text)
    score = 50
    if kind == "digest":
        score += 18
    elif kind == "live":
        score += 14
        low = text.lower()
        for kw in ("dc1", "dc2", "posti", "viikkotehtävä", "budjetti", "puutarha", "päiväkirjahuone", "tehtävä"):
            if kw in low:
                score += 4
    else:
        low = text.lower()
        for kw in ("koska", "mutta", "mielestäni", "tuntuu", "toisaalta", "veikkaan", "toivottavasti", "mielenkiint", "vaikuttaa"):
            if kw in low:
                score += 3

    if 140 <= length <= 650:
        score += 12
    elif length > 650:
        score += 8
    elif length < 100:
        score -= 10

    score += min(12, hm_count * 4)
    score += min(15, likes * 3 + replies * 2)
    if age_hours <= 6:
        score += 8
    elif age_hours <= 24:
        score += 4
    else:
        score -= min(12, int(age_hours // 24) * 3)
    return max(10, min(99, score))


def parse_iso_dt(raw: str) -> datetime | None:
    if not raw:
        return None
    s = raw.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(TZ)
    except Exception:
        return None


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
            "bb-kisa",
            "bbplaza",
            "bb plaza",
            "isoveli",
            "katsomo+ 24/7",
        )
    )


# ---------------- BB PLAZA SCRAPER (POLITE CRAWL-DELAY 5.5s) ----------------
def parse_phpbb_forum_topics(page_html: str) -> list[dict]:
    topics: list[dict] = []
    # Split by topic list rows <li class="row ...">
    rows = re.split(r'<li\s+class="row\b', page_html)
    for row in rows[1:]:
        m_link = re.search(
            r'<a[^>]+href="([^"]*viewtopic\.php\?[^"]+)"[^>]*class="[^"]*topictitle[^"]*"[^>]*>(.*?)</a>'
            r'|<a[^>]+class="[^"]*topictitle[^"]*"[^>]*href="([^"]*viewtopic\.php\?[^"]+)"[^>]*>(.*?)</a>',
            row,
            re.IGNORECASE | re.DOTALL,
        )
        if not m_link:
            continue
        href = html.unescape(m_link.group(1) or m_link.group(3) or "")
        title = clean_inline(m_link.group(2) or m_link.group(4) or "")
        href = re.sub(r"(&amp;|&|\?)sid=[0-9a-f]+", "", href)
        m_tid = re.search(r"[?&]t=(\d+)", href)
        if not m_tid:
            continue
        tid = int(m_tid.group(1))
        m_rep = re.search(r'<dd\s+class="posts">(\d+)', row)
        replies = int(m_rep.group(1)) if m_rep else 0
        m_time = re.search(r'<dd\s+class="lastpost">.*?<time[^>]+datetime="([^"]+)"', row, re.DOTALL)
        last_iso = m_time.group(1) if m_time else ""
        topics.append(
            {
                "tid": tid,
                "title": title,
                "url": f"https://bbplaza.org/forum/viewtopic.php?t={tid}",
                "replies": replies,
                "last_iso": last_iso,
            }
        )
    return topics


def parse_phpbb_posts(page_html: str, topic_title: str, tid: int) -> list[dict]:
    posts: list[dict] = []
    # Split at each post container <div id="p12345" class="post ...">
    blocks = re.split(r'(?=<div\s+id="p\d+"\s+class="post\b)', page_html)
    for blk in blocks:
        m_pid = re.match(r'<div\s+id="p(\d+)"\s+class="post\b', blk)
        if not m_pid:
            continue
        pid = m_pid.group(1)
        m_user = re.search(r'class="username(?:-coloured)?"[^>]*>([^<]+)</a>', blk)
        author = clean_inline(m_user.group(1)) if m_user else "BB Plaza -käyttäjä"
        m_time = re.search(r'<time[^>]+datetime="([^"]+)"', blk)
        iso_raw = m_time.group(1) if m_time else ""
        dt = parse_iso_dt(iso_raw)
        if not dt or dt < SEASON_START_UTC:
            continue

        raw_content = extract_div_inner_by_class(blk, "content")
        if not raw_content:
            continue
        no_quotes = strip_tag_blocks(raw_content, "blockquote")
        text = html_to_clean_text(no_quotes)
        if not text:
            continue

        posts.append(
            {
                "pid": pid,
                "tid": tid,
                "topic_title": topic_title,
                "author": author,
                "dt": dt,
                "text": text,
                "url": f"https://bbplaza.org/forum/viewtopic.php?p={pid}#p{pid}",
            }
        )
    return posts


def fetch_bbplaza_rich(matchers: list[tuple[str, str, re.Pattern]], now: datetime) -> tuple[list[dict], list[dict], dict]:
    """
    Fetches BB Plaza Live 24/7 (f=260) + Asukkaat (f=259) politely (<= 6 requests, 5.5s delay).
    Returns: (rich_items, headline_links_for_live_forums, source_status)
    """
    rich_items: list[dict] = []
    headline_links: list[dict] = []
    status = {
        "id": "bbplaza",
        "name": "BB Plaza",
        "url": "https://bbplaza.org/forum/viewforum.php?f=217",
        "ok": False,
        "count": 0,
        "mode": "direct",
        "note": "",
    }
    hm_by_lower = {name.lower(): (hm_id, name) for hm_id, name, _ in matchers}
    req_budget = 6

    try:
        # Request 1: f=260 (Live 24/7)
        f260_html = fetch_text("https://bbplaza.org/forum/viewforum.php?f=260", polite_bbplaza=True)
        req_budget -= 1
        f260_topics = parse_phpbb_forum_topics(f260_html)
        for t in f260_topics[:5]:
            headline_links.append({"title": t["title"], "link": t["url"]})

        # Pick freshest "Päivä N" live reporting thread and "Keskustelua livetapahtumista" thread
        day_topic = next((t for t in f260_topics if re.match(r"^Päivä\s+\d+", t["title"], re.IGNORECASE)), None)
        week_chat_topic = next((t for t in f260_topics if "livetapahtumista" in t["title"].lower()), None)

        targets: list[tuple[dict, str, str, str]] = []
        if day_topic:
            targets.append((day_topic, "live", "", ""))
        if week_chat_topic:
            targets.append((week_chat_topic, "thought", "", ""))

        # Request 2: f=259 (Asukkaat) — pick top 2 most active housemate threads
        if req_budget >= 3:
            f259_html = fetch_text("https://bbplaza.org/forum/viewforum.php?f=259", polite_bbplaza=True)
            req_budget -= 1
            f259_topics = parse_phpbb_forum_topics(f259_html)
            for t in f259_topics[:4]:
                headline_links.append({"title": f"Asukas: {t['title']} ({t['replies']} vast.)", "link": t["url"]})
            hm_topics = []
            for t in f259_topics:
                key = t["title"].strip().lower()
                if key in hm_by_lower and t["replies"] >= 3:
                    hm_topics.append((t, hm_by_lower[key]))
            # Sort by latest activity then replies
            hm_topics.sort(key=lambda pair: (pair[0].get("last_iso", ""), pair[0]["replies"]), reverse=True)
            for t, (hm_id, hm_name) in hm_topics[:2]:
                targets.append((t, "thought", hm_id, hm_name))

        # Fetch last page of each selected target (respecting req_budget & 5.5s delay)
        for topic, kind, inh_id, inh_name in targets:
            if req_budget <= 0:
                break
            start = (topic["replies"] // 22) * 22
            t_url = f"https://bbplaza.org/forum/viewtopic.php?t={topic['tid']}" + (f"&start={start}" if start > 0 else "")
            try:
                t_html = fetch_text(t_url, polite_bbplaza=True)
                req_budget -= 1
            except urllib.error.HTTPError as he:
                if he.code == 429:
                    status["note"] = "BB Plaza rajoitti pyyntöjä (429) — osa ketjuista haettiin."
                    break
                continue
            except Exception:
                continue

            posts = parse_phpbb_posts(t_html, topic["title"], topic["tid"])
            for p in posts:
                txt = p["text"]
                word_count = len(txt.split())
                if kind == "live" and len(txt) < 130:
                    continue
                if kind == "thought" and (len(txt) < 95 or word_count < 12):
                    continue
                # Skip copy-pasted ranking lists in thought threads
                if re.search(r"1\.\s+\S+.*2\.\s+\S+.*3\.\s+\S+", txt, re.DOTALL) and len(txt) < 260:
                    continue

                hm_ids, hm_names = detect_housemates(txt, matchers, inh_id, inh_name)
                age_h = max(0.1, (now - p["dt"]).total_seconds() / 3600.0)
                excerpt = txt[:680].rstrip() + ("…" if len(txt) > 680 else "")
                rich_items.append(
                    {
                        "id": make_id("bbp", f"{p['pid']}"),
                        "kind": kind,
                        "sourceId": "bbplaza",
                        "sourceName": "BB Plaza",
                        "threadTitle": topic["title"],
                        "author": p["author"],
                        "url": p["url"],
                        "isoTimestamp": p["dt"].isoformat(timespec="seconds"),
                        "displayTime": p["dt"].strftime("%H:%M"),
                        "displayDate": f"{p['dt'].day}.{p['dt'].month}.",
                        "title": "",
                        "excerpt": excerpt,
                        "charCount": len(txt),
                        "metrics": {"likes": 0, "replies": 0},
                        "rankScore": score_item(kind, txt, len(hm_ids), age_hours=age_h),
                        "housemates": hm_ids,
                        "housemateNames": hm_names,
                        "suggestedEventTag": guess_event_tag(txt),
                    }
                )

        status["count"] = len(rich_items)
        status["ok"] = len(rich_items) > 0 or len(headline_links) > 0
        if not rich_items and not status["note"]:
            status["note"] = "Haettu ketjulista — pidempiä mietteitä odotellaan."
    except urllib.error.HTTPError as exc:
        status["note"] = f"BB Plaza HTTP {exc.code} — avaa suoraan linkistä."
    except Exception as exc:
        status["note"] = f"BB Plaza ei vastannut ({type(exc).__name__})."

    return rich_items, headline_links, status


def fetch_fanisivut_rich(matchers: list[tuple[str, str, re.Pattern]], now: datetime) -> tuple[list[dict], list[dict], dict]:
    api_url = (
        "https://www.fanisivut.net/bigbrother/sbb/wp-json/wp/v2/posts"
        "?categories=1179,1194&per_page=6&_fields=id,date_gmt,title,excerpt,content,categories,link"
    )
    rich_items: list[dict] = []
    headline_links: list[dict] = []
    status = {
        "id": "fanisivut",
        "name": "BB Suomi Fanisivut",
        "url": "https://www.fanisivut.net/bigbrother/sbb/",
        "ok": False,
        "count": 0,
        "mode": "json",
        "note": "",
    }
    try:
        raw = fetch_text(api_url, accept="application/json")
        posts = json.loads(raw)
        for p in posts:
            title = clean_inline(p.get("title", {}).get("rendered", ""))
            link = p.get("link", "")
            cats = p.get("categories") or []
            is_opinion = 1194 in cats
            dt = parse_iso_dt((p.get("date_gmt") or "") + "Z") or now
            if title and link:
                headline_links.append({"title": title, "link": link})
            # Keep recent posts (within 7 days) as rich readable digests
            if (now - dt).total_seconds() > RETENTION_DAYS * 86400:
                continue
            body_html = p.get("content", {}).get("rendered", "") or p.get("excerpt", {}).get("rendered", "")
            body_txt = html_to_clean_text(body_html)
            if not body_txt:
                continue
            excerpt = body_txt[:620].rstrip() + ("…" if len(body_txt) > 620 else "")
            hm_ids, hm_names = detect_housemates(f"{title}\n{body_txt}", matchers)
            age_h = max(0.1, (now - dt).total_seconds() / 3600.0)
            rich_items.append(
                {
                    "id": make_id("fani", str(p.get("id", link))),
                    "kind": "digest",
                    "sourceId": "fanisivut",
                    "sourceName": "BB Fanisivut · Mielipide" if is_opinion else "BB Fanisivut",
                    "threadTitle": "Mielipide" if is_opinion else "Uutiskooste",
                    "author": "BB Fanisivut",
                    "url": link,
                    "isoTimestamp": dt.isoformat(timespec="seconds"),
                    "displayTime": dt.strftime("%H:%M"),
                    "displayDate": f"{dt.day}.{dt.month}.",
                    "title": title,
                    "excerpt": excerpt,
                    "charCount": len(body_txt),
                    "metrics": {"likes": 0, "replies": 0},
                    "rankScore": score_item("digest", body_txt, len(hm_ids), age_hours=age_h) + (6 if is_opinion else 4),
                    "housemates": hm_ids,
                    "housemateNames": hm_names,
                    "suggestedEventTag": guess_event_tag(f"{title} {body_txt}"),
                }
            )
        status["count"] = len(rich_items)
        status["ok"] = bool(rich_items or headline_links)
    except Exception as exc:
        status["note"] = f"Fanisivut API ei vastannut ({type(exc).__name__})."
    return rich_items, headline_links, status


def fetch_tappara_rich(matchers: list[tuple[str, str, re.Pattern]], now: datetime) -> tuple[list[dict], list[dict], dict]:
    api_url = "https://tappara.co/t/big-brother-suomi-2026/51382/last.json"
    rich_items: list[dict] = []
    headline_links: list[dict] = []
    status = {
        "id": "tappara",
        "name": "Tappara.co",
        "url": "https://tappara.co/t/big-brother-suomi-2026/51382",
        "ok": False,
        "count": 0,
        "mode": "json",
        "note": "",
    }
    try:
        raw = fetch_text(api_url, accept="application/json")
        data = json.loads(raw)
        posts = data.get("post_stream", {}).get("posts", [])
        for p in reversed(posts[-15:]):
            dt = parse_iso_dt(p.get("created_at", ""))
            if not dt or dt < SEASON_START_UTC:
                continue
            cooked = p.get("cooked", "")
            no_quotes = strip_tag_blocks(cooked, "aside", attr_hint='class="[^"]*quote')
            txt = html_to_clean_text(no_quotes)
            if len(txt) < 60:
                continue
            user = p.get("username", "käyttäjä")
            pnum = p.get("post_number", 1)
            link = f"https://tappara.co/t/big-brother-suomi-2026/51382/{pnum}"
            likes = 0
            for act in p.get("actions_summary") or []:
                if act.get("id") == 2:
                    likes = int(act.get("count") or 0)
            replies = int(p.get("reply_count") or 0)
            hm_ids, hm_names = detect_housemates(txt, matchers)
            age_h = max(0.1, (now - dt).total_seconds() / 3600.0)
            excerpt = txt[:560].rstrip() + ("…" if len(txt) > 560 else "")

            headline_links.append({"title": f"Tappara.co #{pnum} ({user}): {txt[:90]}…", "link": link})
            rich_items.append(
                {
                    "id": make_id("tap", str(p.get("id", pnum))),
                    "kind": "thought",
                    "sourceId": "tappara",
                    "sourceName": "Tappara.co",
                    "threadTitle": f"Big Brother Suomi 2026 #{pnum}",
                    "author": user,
                    "url": link,
                    "isoTimestamp": dt.isoformat(timespec="seconds"),
                    "displayTime": dt.strftime("%H:%M"),
                    "displayDate": f"{dt.day}.{dt.month}.",
                    "title": "",
                    "excerpt": excerpt,
                    "charCount": len(txt),
                    "metrics": {"likes": likes, "replies": replies},
                    "rankScore": score_item("thought", txt, len(hm_ids), likes=likes, replies=replies, age_hours=age_h),
                    "housemates": hm_ids,
                    "housemateNames": hm_names,
                    "suggestedEventTag": guess_event_tag(txt),
                }
            )
        status["count"] = len(rich_items)
        status["ok"] = True
        if not rich_items:
            status["note"] = "Ei uusia yli 60 merkin viestejä vielä."
    except Exception as exc:
        status["note"] = f"Tappara.co ei vastannut ({type(exc).__name__})."
    return rich_items, headline_links, status


def parse_rss_items(url: str, filter_bb: bool = False, limit: int = 8) -> list[dict]:
    xml_text = fetch_text(url, accept="application/rss+xml, application/xml, text/xml")
    root = ET.fromstring(xml_text)
    out: list[dict] = []
    seen: set[str] = set()
    for item in root.findall(".//item"):
        title = clean_inline(item.findtext("title") or "")
        link = (item.findtext("link") or "").strip()
        desc = clean_inline(item.findtext("description") or "")
        if not title or not link:
            continue
        if filter_bb and not is_bb_relevant(f"{title} {desc}"):
            continue
        key = title.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append({"title": title[:140], "link": link, "desc": desc[:320]})
        if len(out) >= limit:
            break
    return out


def fetch_news_and_media() -> dict:
    search_url = "https://news.google.com/search?q=%22Big+Brother+Suomi%22&hl=fi&gl=FI&ceid=FI:fi"
    items: list[dict] = []
    seen: set[str] = set()

    # IS & IL Viihde-RSS (fast, direct Finnish media)
    for rss_url, suffix in (
        ("https://www.is.fi/rss/viihde.xml", "IS"),
        ("https://www.iltalehti.fi/rss/viihde.xml", "IL"),
    ):
        try:
            for it in parse_rss_items(rss_url, filter_bb=True, limit=4):
                key = it["title"].lower()
                if key not in seen:
                    seen.add(key)
                    items.append({"title": f"{it['title']} ({suffix})", "link": it["link"]})
        except Exception:
            pass

    # Google News FI fallback/supplement
    try:
        g_url = (
            "https://news.google.com/rss/search?q="
            + urllib.parse.quote('"Big Brother Suomi" OR "BB Suomi" when:7d')
            + "&hl=fi&gl=FI&ceid=FI:fi"
        )
        for it in parse_rss_items(g_url, filter_bb=False, limit=6):
            key = it["title"].lower()
            if key not in seen:
                seen.add(key)
                items.append({"title": it["title"], "link": it["link"]})
    except Exception:
        pass

    return {
        "id": "gnews",
        "name": "Suomen uutiset (IS, IL, MTV)",
        "url": search_url,
        "ok": bool(items),
        "items": items[:8],
        "note": "" if items else "Ei uusia uutisnostoja juuri nyt.",
    }


def get_slot_meta(now: datetime) -> dict:
    h = now.hour
    if h < 11:
        return {"id": "morning", "label": "Aamukooste 08:00", "windowLabel": "yö & aamu", "windowHours": 9}
    if h < 17:
        return {"id": "midday", "label": "Päiväkatsaus 14:00", "windowLabel": "klo 08–14", "windowHours": 6}
    if h < 21:
        return {"id": "evening", "label": "Iltakooste 19:00", "windowLabel": "klo 14–19", "windowHours": 5}
    return {"id": "night", "label": "Yökatsaus 23:30", "windowLabel": "ilta & lähetys", "windowHours": 5}


def build_editorial_digest(now: datetime, slot: dict, all_items: list[dict], housemates: list[dict]) -> dict:
    hm_name_map = {h["id"]: h["name"] for h in housemates}
    # Count housemate mentions in last 24h
    cutoff_24h = now - timedelta(hours=24)
    mention_counts: dict[str, int] = {}
    recent_items: list[dict] = []
    for it in all_items:
        dt = parse_iso_dt(it.get("isoTimestamp", ""))
        if dt and dt >= cutoff_24h:
            recent_items.append(it)
            for hid in set(it.get("housemates") or []):
                mention_counts[hid] = mention_counts.get(hid, 0) + 1

    if not recent_items:
        recent_items = all_items[:12]

    top_hms = sorted(mention_counts.items(), key=lambda kv: kv[1], reverse=True)[:4]
    top_hm_ids = [hid for hid, _ in top_hms if hid in hm_name_map]
    top_hm_names = [hm_name_map[hid] for hid in top_hm_ids]

    # Pick lead Fanisivut digest + top live report + top thoughts for crisp bullet highlights
    fani_digests = [it for it in recent_items if it.get("sourceId") == "fanisivut"]
    live_reports = sorted([it for it in recent_items if it.get("kind") == "live"], key=lambda x: x.get("rankScore", 0), reverse=True)
    thoughts = sorted([it for it in recent_items if it.get("kind") == "thought"], key=lambda x: x.get("rankScore", 0), reverse=True)

    if top_hm_names:
        lead_names = ", ".join(top_hm_names[:3])
        title = f"{slot['label']}: {lead_names} puhuttavat eniten foorumeilla"
    elif fani_digests:
        title = f"{slot['label']}: {fani_digests[0].get('title', 'BB-talon tuoreimmat käänteet')}"
    else:
        title = f"{slot['label']} — BB Suomi 2026–2027"

    summary_parts: list[str] = []
    if fani_digests:
        first_para = (fani_digests[0].get("excerpt") or "").split("\n")[0].strip()
        if first_para:
            summary_parts.append(first_para[:280].rstrip() + ("…" if len(first_para) > 280 else ""))
    if top_hms:
        buzz_str = ", ".join(f"{hm_name_map[hid]} ({cnt})" for hid, cnt in top_hms[:3] if hid in hm_name_map)
        summary_parts.append(f"Viimeisen 24 tunnin eniten mainitut asukkaat foorumipoiminnoissa: {buzz_str}.")
    if not summary_parts:
        summary_parts.append(f"Kerätty {len(recent_items)} tuoretta foorumipoimintaa ja live-raporttia BB Plazalta, Fanisivuilta ja Tappara.co:sta.")

    highlights: list[str] = []
    if live_reports:
        lr = live_reports[0]
        snippet = lr["excerpt"].replace("\n", " ")[:185].rstrip()
        highlights.append(f"Live 24/7 ({lr['author']} / {lr['threadTitle']}): {snippet}…")
    for th in thoughts[:3]:
        snippet = th["excerpt"].replace("\n", " ")[:175].rstrip()
        highlights.append(f"{th['sourceName']} ({th['author']} · {th['threadTitle']}): {snippet}…")

    sources_used = []
    seen_src: set[str] = set()
    for it in (fani_digests[:1] + live_reports[:1] + thoughts[:2]):
        sid = it.get("sourceId", "")
        if sid and sid not in seen_src and it.get("url"):
            seen_src.add(sid)
            sources_used.append({"id": sid, "name": it.get("sourceName", sid), "url": it["url"]})

    digest_id = f"dg_{now.strftime('%Y-%m-%d')}_{slot['id']}"
    return {
        "id": digest_id,
        "date": f"{now.day}.{now.month}.{now.year}",
        "slotLabel": slot["label"],
        "isoTimestamp": now.isoformat(timespec="seconds"),
        "windowLabel": slot["windowLabel"],
        "isLead": True,
        "title": title,
        "summary": " ".join(summary_parts),
        "highlights": highlights[:4],
        "housemates": top_hm_ids,
        "sources": sources_used,
    }


def load_existing_digests_file() -> dict:
    if not DIGEST_OUT.exists():
        return {}
    try:
        return json.loads(DIGEST_OUT.read_text(encoding="utf-8"))
    except Exception:
        return {}


def main() -> int:
    now = datetime.now(TZ)
    slot = get_slot_meta(now)
    fetched_at = now.strftime("%d.%m.%Y klo %H:%M")

    housemates = load_housemates()
    matchers = build_housemate_matchers(housemates)

    # Fetch rich content from all verified live sources
    fani_items, fani_links, fani_status = fetch_fanisivut_rich(matchers, now)
    tap_items, tap_links, tap_status = fetch_tappara_rich(matchers, now)
    bbp_items, bbp_links, bbp_status = fetch_bbplaza_rich(matchers, now)
    news_source = fetch_news_and_media()

    # Merge with existing 7-day rolling items so historical highlights & past slots stay available
    existing = load_existing_digests_file()
    cutoff = now - timedelta(days=RETENTION_DAYS)

    merged_items_by_id: dict[str, dict] = {}
    for old in existing.get("items") or []:
        dt = parse_iso_dt(old.get("isoTimestamp", ""))
        if dt and dt >= cutoff:
            merged_items_by_id[old["id"]] = old

    for fresh in fani_items + bbp_items + tap_items:
        merged_items_by_id[fresh["id"]] = fresh

    all_items = sorted(
        merged_items_by_id.values(),
        key=lambda x: (x.get("isoTimestamp", ""), x.get("rankScore", 0)),
        reverse=True,
    )[:100]

    # Build/update current slot editorial digest & retain last 16 slots
    new_digest = build_editorial_digest(now, slot, all_items, housemates)
    digests_by_id: dict[str, dict] = {}
    for old_d in existing.get("digests") or []:
        dt = parse_iso_dt(old_d.get("isoTimestamp", ""))
        if dt and dt >= cutoff:
            old_d["isLead"] = False
            digests_by_id[old_d["id"]] = old_d
    digests_by_id[new_digest["id"]] = new_digest
    all_digests = sorted(digests_by_id.values(), key=lambda d: d.get("isoTimestamp", ""), reverse=True)[:16]
    if all_digests:
        all_digests[0]["isLead"] = True

    source_status = [
        bbp_status,
        fani_status,
        tap_status,
        {
            "id": "reddit",
            "name": "Reddit r/Suomi",
            "url": "https://www.reddit.com/r/Suomi/search/?q=Big%20Brother&restrict_sr=1&sort=new",
            "ok": False,
            "count": 0,
            "mode": "manual",
            "note": "Reddit rajoittaa bottihakua — avaa suoraan tai liitä + Oma poiminta -napista.",
        },
        {
            "id": "ylilauta",
            "name": "Ylilauta /tv",
            "url": "https://ylilauta.org/tv",
            "ok": False,
            "count": 0,
            "mode": "manual",
            "note": "Avaa /tv suoraan selaimessa ja talleta parhaat kommentit + Oma poiminta -napilla.",
        },
    ]

    digest_payload = {
        "schemaVersion": 1,
        "generatedAt": fetched_at,
        "isoTimestamp": now.isoformat(timespec="seconds"),
        "timezone": "Europe/Helsinki",
        "slot": slot,
        "retentionDays": RETENTION_DAYS,
        "digests": all_digests,
        "items": all_items,
        "sourceStatus": source_status,
    }

    # Backwards-compatible live-forums.json for Tab 6 ("Mitä missasin?")
    live_payload = {
        "fetchedAt": fetched_at,
        "slot": slot["label"],
        "timezone": "Europe/Helsinki",
        "isoTimestamp": now.isoformat(timespec="seconds"),
        "sources": [
            {
                "id": "bbplaza",
                "name": "BB Plaza — Live 24/7 & Asukkaat",
                "url": "https://bbplaza.org/forum/viewforum.php?f=217",
                "ok": bool(bbp_links),
                "items": bbp_links[:8],
                "note": bbp_status["note"],
            },
            news_source,
            {
                "id": "fanisivut",
                "name": "BB Suomi Fanisivut",
                "url": "https://www.fanisivut.net/bigbrother/sbb/",
                "ok": bool(fani_links),
                "items": fani_links[:8],
                "note": fani_status["note"],
            },
            {
                "id": "tappara",
                "name": "Tappara.co — BB Suomi 2026",
                "url": "https://tappara.co/t/big-brother-suomi-2026/51382",
                "ok": bool(tap_links),
                "items": tap_links[:8],
                "note": tap_status["note"],
            },
            {
                "id": "ylilauta_direct",
                "name": "Ylilauta /tv & Reddit r/Suomi",
                "url": "https://ylilauta.org/tv",
                "ok": False,
                "items": [],
                "note": "Avaa Ylilauta /tv suoraan selaimessa — liitä parhaat helmet Foorumi & Mietteet -välilehdelle!",
            },
        ],
    }

    DIGEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    DIGEST_OUT.write_text(json.dumps(digest_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    LIVE_OUT.write_text(json.dumps(live_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"Updated forum-digests.json & live-forums.json: {fetched_at} | "
        f"{len(all_digests)} digests | {len(all_items)} rich items "
        f"(BB Plaza={bbp_status['count']}, Fanisivut={fani_status['count']}, Tappara={tap_status['count']})"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
