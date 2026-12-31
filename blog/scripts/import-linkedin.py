#!/usr/bin/env python3
"""Import saved LinkedIn article pages as blog posts, keeping the author's words.

Usage:
  python3 blog/scripts/import-linkedin.py <saved-page.html>... [--no-images]

For each saved public article page (the HTML of linkedin.com/pulse/...), it:
  * reads the title, the original publish date and the canonical link;
  * keeps only the article body, as clean HTML: paragraphs, headings, lists,
    emphasis, links, quotes, code, figures, tables and embedded iframes.
    LinkedIn's wrappers, classes and tracking are dropped, and LinkedIn
    redirect links are unwrapped to the real destination;
  * downloads the cover and inline images into public/blog/media/<slug>/ so the post
    does not depend on LinkedIn's CDN (--no-images links them instead);
  * writes blog/_posts/<date>-<slug>.html with `original_url` set, so the post
    shows "Originally published on LinkedIn" and points search engines at it.

Re-running overwrites the same post file: the slug comes from the title and
the date from LinkedIn, so the address stays the same. Hand-added "Update"
sections live between <!-- update:start --> and <!-- update:end --> markers
and are carried over when a post is re-imported.
Standard library only.
"""
import html
import json
import os
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from html.parser import HTMLParser

BLOG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS = os.path.join(BLOG, "_posts")
MEDIA = os.path.join(os.path.dirname(BLOG), "public", "blog", "media")

KEEP = {"p", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "a", "ul", "ol", "li", "blockquote",
        "pre", "code", "br", "figure", "img", "figcaption", "iframe", "table", "thead", "tbody",
        "tr", "th", "td", "hr", "sup", "sub"}
VOID = {"br", "img", "hr"}
ATTRS = {"a": {"href"}, "img": {"src", "alt"}, "iframe": {"src", "title", "allowfullscreen"},
         "th": {"colspan", "rowspan"}, "td": {"colspan", "rowspan"}}
DROP_WITH_CONTENT = {"script", "style", "button", "svg", "noscript", "template"}


def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", "-", s.lower().replace("&", " and ")).strip("-")
    return s[:80].rstrip("-") or "post"


def unwrap_redirect(href):
    if "linkedin.com/redir/redirect" in href:
        q = urllib.parse.parse_qs(urllib.parse.urlparse(href).query)
        if q.get("url"):
            return q["url"][0]
    return href


class Cleaner(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.out, self.skip, self.stack = [], 0, []

    def handle_starttag(self, tag, attrs):
        if tag in DROP_WITH_CONTENT:
            self.skip += 1
            return
        if self.skip or tag not in KEEP:
            return
        a = dict(attrs)
        placeholder = lambda v: (not v) or v in ("//:0", "about:blank")
        if tag in ("img", "iframe") and placeholder(a.get("src")):
            a["src"] = a.get("data-li-src") or a.get("data-delayed-url") or ""
        if tag == "img" and a.get("alt") in ("Article content", "No alt text provided for this image"):
            a["alt"] = ""
        if tag == "a" and a.get("href"):
            a["href"] = unwrap_redirect(html.unescape(a["href"]))
        kept = [(k, v) for k, v in a.items() if k in ATTRS.get(tag, ()) and v is not None]
        attr = "".join(f' {k}="{html.escape(html.unescape(v), quote=True)}"' if v != "" or k == "alt" else f" {k}" for k, v in kept)
        if tag == "iframe":
            attr += ' loading="lazy"'
        if tag == "img":
            attr += ' loading="lazy" decoding="async"'
        self.out.append(f"<{tag}{attr}>")
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in DROP_WITH_CONTENT:
            self.skip = max(0, self.skip - 1)
            return
        if self.skip or tag not in KEEP or tag in VOID:
            return
        if tag in self.stack:
            while self.stack:
                t = self.stack.pop()
                self.out.append(f"</{t}>")
                if t == tag:
                    break

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)

    def handle_entityref(self, name):
        if not self.skip:
            self.out.append(f"&{name};")

    def handle_charref(self, name):
        if not self.skip:
            self.out.append(f"&#{name};")

    def result(self):
        while self.stack:
            self.out.append(f"</{self.stack.pop()}>")
        return "".join(self.out)


def tidy(body):
    # Code keeps its own spacing: set <pre> blocks aside (LinkedIn breaks lines with <br>).
    pres = []

    def hold(mo):
        inner = re.sub(r"<br\s*/?>", "\n", mo.group(1))
        inner = re.sub(r"</?(?:strong|b|em|i|u)>", "", inner).replace(" ", " ").replace("&nbsp;", " ")
        if not inner.strip():
            return ""
        pres.append("<pre><code>" + inner.strip("\n") + "</code></pre>")
        return f"\x00PRE{len(pres) - 1}\x00"

    body = re.sub(r"(?s)<pre>(.*?)</pre>", hold, body)
    body = tidy_flow(body)
    return re.sub(r"\x00PRE(\d+)\x00", lambda mo: pres[int(mo.group(1))] + "\n", body)


def tidy_flow(body):
    body = re.sub(r"[ \t\r\n]+", " ", body)
    body = body.replace("&nbsp;", " ").replace(" ", " ")
    # Keep preformatted text's own line breaks: LinkedIn uses <br> inside <pre>.
    body = re.sub(r"<p>\s*(<br>\s*)*</p>", "", body)
    body = re.sub(r"<(strong|em|b|i|u)>\s*</\1>", "", body)
    body = re.sub(r"\s*(</?(?:p|h2|h3|h4|ul|ol|li|blockquote|pre|figure|figcaption|table|thead|tbody|tr|hr)\b[^>]*>)\s*", r"\1", body)
    body = re.sub(r"(</(?:p|h2|h3|h4|ul|ol|blockquote|pre|figure|table)>|<hr>)", r"\1\n", body)
    body = re.sub(r"(<(?:ul|ol)>)", r"\1\n", body)
    body = re.sub(r"(</li>)", r"\1\n", body)
    return body.strip() + "\n"


def ext_for(data, url):
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:3] == b"\xff\xd8\xff":
        return ".jpg"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return ".gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return os.path.splitext(urllib.parse.urlparse(url).path)[1] or ".img"


def download(url, dest_base):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (blog importer)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    path = dest_base + ext_for(data, url)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)
    return path


def meta(page):
    title = re.search(r'(?s)<h1[^>]*pulse-title[^>]*>(.*?)</h1>', page)
    title = html.unescape(re.sub(r"<[^>]+>", "", title.group(1))).strip() if title else None
    date = re.search(r'"datePublished"\s*:\s*"([^"]+)"', page)
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', page)
    desc = re.search(r'<meta name="description" content="([^"]*)"', page)
    cover = re.search(r'<img[^>]+class="cover-img__image[^"]*"[^>]+src="([^"]+)"', page) or \
        re.search(r'<img[^>]+src="([^"]+)"[^>]+class="cover-img__image', page)
    return {
        "title": title,
        "date": date.group(1) if date else None,
        "url": html.unescape(canon.group(1)) if canon else None,
        "description": html.unescape(desc.group(1)).strip() if desc else "",
        "cover": html.unescape(cover.group(1)) if cover else None,
    }


def article_body(page):
    art = re.search(r"(?s)<article\b.*?</article>", page)
    if not art:
        raise ValueError("no <article> in page")
    a = art.group(0)
    end_header = a.find("</header>")
    a = a[end_header + len("</header>"):] if end_header >= 0 else a
    a = re.sub(r"(?s)<!--.*?-->", "", a)
    c = Cleaner()
    c.feed(a)
    return tidy(c.result())


# Where LinkedIn link cards pointed, by card title (verified links).
EMBED_LINKS = {
    "pnp/sp-dev-fx-webparts": "https://github.com/pnp/sp-dev-fx-webparts",
    "pzl-script-editor.sppkg": "https://github.com/pnp/sp-dev-fx-webparts/tree/main/samples/react-script-editor",
}

TOPICS = [("SharePoint", r"sharepoint"), ("PowerShell", r"powershell"), ("PHP", r"\bphp\b"), ("MySQL", r"mysql"),
          ("AI", r"\bai\b|chatgpt|reasoning"), ("privacy", r"privacy|prism|bullrun|clipper|surveillance")]


def topic_tags(title):
    return ["LinkedIn"] + [t for t, rx in TOPICS if re.search(rx, title, re.I)]


def import_page(path, images=True):
    page = open(path, encoding="utf-8", errors="replace").read()
    m = meta(page)
    if not (m["title"] and m["date"] and m["url"]):
        raise ValueError(f"{path}: missing title, date or canonical link")
    slug = slugify(m["title"])
    day = m["date"][:10]
    body = article_body(page)

    # LinkedIn's link-card embeds only display on linkedin.com: turn them into links.
    def card(mo):
        attrs = mo.group(1)
        if "linkedin.com/embeds/publishingEmbed" not in attrs:
            return mo.group(0)
        t = re.search(r'title="([^"]*)"', attrs)
        title = html.unescape(t.group(1)) if t else "Linked resource"
        href = EMBED_LINKS.get(title, m["url"])
        return f'<p class="media-link"><a href="{html.escape(href, quote=True)}">{html.escape(title)}</a></p>\n'

    body = re.sub(r"<iframe([^>]*)>\s*</iframe>", card, body)

    # Images: cover first, then inline images in order.
    n = 0
    image_fm = None

    def localise(url, name):
        if not images:
            return url
        try:
            local = download(url, os.path.join(MEDIA, slug, name))
            return "/blog/media/" + slug + "/" + os.path.basename(local)
        except Exception as e:  # keep the remote image rather than fail the post
            print(f"  [warn] {name}: {e}; linking the original", file=sys.stderr)
            return url

    if m["cover"]:
        cover = localise(m["cover"], "cover")
        image_fm = cover[len("/blog"):] if cover.startswith("/blog/") else cover

    def repl_two(mo):
        nonlocal n
        n += 1
        url = html.unescape(mo.group(2))
        return f'<img{mo.group(1)} src="{html.escape(localise(url, f"figure-{n}"), quote=True)}"'

    body = re.sub(r'<img([^>]*?) src="(https://media\.licdn\.com/[^"]+)"', lambda mo: repl_two(mo), body)

    out_path = os.path.join(POSTS, f"{day}-{slug}.html")
    updates = ""
    if os.path.exists(out_path):
        old = open(out_path, encoding="utf-8").read()
        updates = "".join(re.findall(r"(?s)\n?<!-- update:start -->.*?<!-- update:end -->\n?", old))

    fm = ["---", f"title: {json.dumps(m['title'])}", f"date: {m['date'][:19].replace('T', ' ')} +0000"]
    if m["description"]:
        fm.append(f"description: {json.dumps(m['description'])}")
    if image_fm:
        fm.append(f"image: {json.dumps(image_fm)}")
    fm += [f"original_url: {json.dumps(m['url'])}", "original_site: LinkedIn",
           f"tags: [{', '.join(json.dumps(t) for t in topic_tags(m['title']))}]", "---", ""]
    os.makedirs(POSTS, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(fm) + body + updates)
    words = len(re.sub(r"<[^>]+>", " ", body).split())
    print(f"{os.path.relpath(out_path, BLOG)}  {words} words, {n} figures{', cover' if m['cover'] else ''}")
    return out_path


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        print(__doc__)
        sys.exit(2)
    for p in args:
        import_page(p, images="--no-images" not in sys.argv)
