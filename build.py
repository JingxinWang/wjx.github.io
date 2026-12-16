"""把网站的文字写进 HTML，让 Google 不运行 JavaScript 也能读到。

用法（在这个文件夹里）:   python build.py

每次改了 js/config.js（名字、About 文字、SEO 设置、项目列表）或 js/content.js（项目内容）
之后运行一次，然后再上传。它会:
  - 更新 index.html / works.html / about.html 里的标题、简介、分享卡片、人物资料
  - 为每个项目生成自己的页面  <slug>.html
  - 生成 sitemap.xml 和 robots.txt
  - 生成分享用的图片 assets/og.jpg（如果还没有）
网站的外观不变：浏览器里的 JavaScript 照常运行。

需要电脑上装有 Chrome 或 Edge（用它来读取 config.js 里的内容）。
"""
import datetime, html, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
for _s in (sys.stdout, sys.stderr):   # Chinese messages must not crash on consoles that cannot show them
    try: _s.reconfigure(errors="replace")
    except Exception: pass
RESERVED = {"index", "works", "about", "project", "imprint", "404"}


# ---------- read SITE / PROJECTS / PROJECT_BLOCKS out of the .js files ----------
def find_browser():
    cands = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/usr/bin/google-chrome", "/usr/bin/chromium",
    ]
    for c in cands:
        if os.path.exists(c):
            return c
    sys.exit("找不到 Chrome 或 Edge，无法读取 js/config.js。")


def load_data():
    tmp = os.path.join(ROOT, "_export.html")
    with open(tmp, "w", encoding="utf-8") as f:
        f.write('<!doctype html><meta charset="utf-8"><body><script src="js/config.js"></script>'
                '<script src="js/content.js"></script><script>document.body.innerHTML = "";'
                'const pre = document.createElement("pre"); pre.id = "data";'
                'pre.textContent = JSON.stringify({ SITE: window.SITE, PROJECTS: window.PROJECTS, BLOCKS: window.PROJECT_BLOCKS || {} });'
                'document.body.appendChild(pre);</script>')
    try:
        url = "file:///" + tmp.replace("\\", "/").replace(" ", "%20")
        out = subprocess.run([find_browser(), "--headless", "--disable-gpu", "--no-first-run", "--allow-file-access-from-files", "--dump-dom", url],
                             capture_output=True, timeout=120).stdout.decode("utf-8", "replace")
    finally:
        os.remove(tmp)
    m = re.search(r'<pre id="data">(.*?)</pre>', out, re.S)
    if not m:
        sys.exit("读取 js/config.js 失败：请检查它有没有格式错误（括号、逗号、引号）。")
    d = json.loads(html.unescape(m.group(1)))
    if not d.get("SITE") or not d.get("PROJECTS"):
        sys.exit("js/config.js 里没有读到 SITE 或 PROJECTS。")
    return d


# ---------- helpers ----------
def esc(s):
    return html.escape(str("" if s is None else s), quote=True).replace("&#x27;", "&#39;")


def plain(h, limit=None):
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h or ""))).strip()
    t = re.sub(r" ([,.;:!?])", r"\1", t)
    if limit and len(t) > limit:
        t = t[:limit].rsplit(" ", 1)[0].rstrip(",;:—-") + "…"
    return t


def slug_of(p):
    return p.get("slug") or p["id"]


def url_of(p):
    return p.get("link") or slug_of(p) + ".html"


def read(path):
    with open(path, encoding="utf-8", newline="") as f:
        return f.read()


def write(path, s):
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(s)


def fill(doc, name, content):
    """Replace what is between <!--bake:name--> and <!--/bake--> (or <!--seo--> ... <!--/seo-->)."""
    eol = "\r\n" if "\r\n" in doc else "\n"
    content = content.replace("\r\n", "\n").replace("\n", eol)
    if name == "seo":
        pat = re.compile(r"<!--seo-->.*?<!--/seo-->", re.S)
        new = f"<!--seo-->{eol}{content}{eol}  <!--/seo-->"
    else:
        pat = re.compile(r"<!--bake:" + re.escape(name) + r"-->.*?<!--/bake-->", re.S)
        new = f"<!--bake:{name}-->{content}<!--/bake-->"
    if not pat.search(doc):
        sys.exit(f"页面里找不到 {name} 的标记，请不要删除 HTML 里的 <!--bake:...--> 注释。")
    return pat.sub(lambda m: new, doc, count=1)


# ---------- <head> ----------
def head(seo, title, desc, path, image, kind, ld, noindex=False):
    base = seo["url"].rstrip("/")
    canon = f"{base}/{path}"
    img = f"{base}/{image}"
    lines = [
        f"  <title>{esc(title)}</title>",
        f'  <meta name="description" content="{esc(desc)}">',
        f'  <meta name="author" content="{esc(seo["person"])}">',
    ]
    if noindex:
        lines.append('  <meta name="robots" content="noindex, follow">')
    else:
        lines += [
            f'  <link rel="canonical" href="{esc(canon)}">',
            f'  <meta property="og:type" content="{kind}">',
            f'  <meta property="og:site_name" content="{esc(seo["person"])}">',
            f'  <meta property="og:title" content="{esc(title)}">',
            f'  <meta property="og:description" content="{esc(desc)}">',
            f'  <meta property="og:url" content="{esc(canon)}">',
            f'  <meta property="og:image" content="{esc(img)}">',
            '  <meta name="twitter:card" content="summary_large_image">',
        ]
        for prof in seo.get("profiles", []):
            lines.append(f'  <link rel="me" href="{esc(prof)}">')
        for obj in ld:
            lines.append('  <script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    return "\n".join(lines)


def person_ld(site, full=True):
    seo, about = site["seo"], site.get("about", {})
    base = seo["url"].rstrip("/")
    p = {"@type": "Person", "@id": base + "/#person", "name": seo["person"], "url": base + "/"}
    if not full:
        return p
    given, _, family = seo["person"].partition(" ")
    email = next((l["url"] for l in about.get("links", []) if l.get("url", "").startswith("mailto:")), None)
    p.update({
        "alternateName": seo.get("altNames", []),
        "givenName": given, "familyName": family,
        "jobTitle": seo.get("jobTitle", "Artist"),
        "description": plain(about.get("text", "")),
        "image": f'{base}/{seo["image"]}',
        "birthDate": seo.get("birthYear"),
        "birthPlace": {"@type": "Place", "name": seo.get("birthPlace")},
        "homeLocation": {"@type": "Place", "name": seo.get("basedIn")},
        "nationality": {"@type": "Country", "name": "China"},
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": n} for n in seo.get("education", [])],
        "award": seo.get("award"),
        "email": email,
        "sameAs": seo.get("profiles", []),
        "subjectOf": [{"@type": "Article", "headline": f'{r["outlet"]}: {r["title"]}', "url": r["url"], "datePublished": str(r["year"]),
                       "publisher": {"@type": "Organization", "name": r["outlet"]}} for r in about.get("press", [])],
    })
    return {k: v for k, v in p.items() if v}


# ---------- project page body (same structure as js/project.js) ----------
def render_project(site, projects, blocks_by_id, p):
    alt = esc(f'{p["title"]} by {site["seo"]["person"]}')

    def media(src, caption=None):
        if re.search(r"\.(mp4|webm)$", src, re.I):
            poster = re.sub(r"\.(mp4|webm)$", "-poster.jpg", src, flags=re.I)
            return f'<video src="{esc(src)}" poster="{esc(poster)}" muted loop playsinline preload="none"></video>'
        a = esc(f"{plain(caption)} — {html.unescape(alt)}") if caption and plain(caption) else alt
        return f'<img src="{esc(src)}" alt="{a}" loading="lazy">'

    def cap(b):
        return f'<figcaption>{b["caption"]}</figcaption>' if b.get("caption") else ""

    def block(b):
        t = b.get("type")
        if t == "text":
            cls = "b-text" + (" center" if b.get("align") == "center" else "") + (" small" if b.get("size") == "small" else "")
            return f'<div{" id=" + chr(34) + esc(b["id"]) + chr(34) if b.get("id") else ""} class="{cls}">{b.get("html", "")}</div>'
        if t == "heading":
            return f'<h2 class="b-heading">{b.get("html", "")}</h2>'
        if t == "quote":
            return f'<blockquote class="b-quote">{b.get("html", "")}</blockquote>'
        if t == "pullquote":
            return f'<blockquote class="b-pullquote">{b.get("html", "")}</blockquote>'
        if t == "image":
            return f'<figure class="b-image">{media(b["src"], b.get("caption"))}{cap(b)}</figure>'
        if t in ("images", "slideshow"):
            return '<div class="b-row">' + "".join(f'<div class="b-cell">{media(s)}</div>' for s in b.get("items", [])) + "</div>"
        if t == "grid":
            out = []
            for it in b.get("items", []):
                o = {"src": it} if isinstance(it, str) else it
                out.append(f'<figure class="b-cell">{media(o["src"], o.get("caption"))}{cap(o)}</figure>')
            return '<div class="b-grid">' + "".join(out) + "</div>"
        if t == "compare":
            return f'<div class="b-row"><div class="b-cell">{media(b["before"])}</div><div class="b-cell">{media(b["after"])}</div></div>'
        if t == "video":
            return f'<figure class="b-videofig"><a href="{esc(b["src"])}">Video</a>{cap(b)}</figure>'
        if t == "instagram":
            return f'<p class="b-link"><a href="{esc(b["href"])}">View this post on Instagram</a></p>'
        if t == "link":
            small = f'<br><small>{b["caption"]}</small>' if b.get("caption") else ""
            return f'<p class="b-link"><a href="{esc(b["href"])}" target="_blank" rel="noopener">{b.get("html") or esc(b["href"])}</a>{small}</p>'
        if t == "divider":
            return '<hr class="b-divider">'
        if t == "columns":
            return '<div class="b-columns">' + "".join('<div class="b-col">' + "".join(block(x) for x in c.get("blocks", [])) + "</div>" for c in b.get("cols", [])) + "</div>"
        return ""

    bl = p.get("blocks") or blocks_by_id.get(p["id"])
    if bl:
        body = '<div class="proj-body">' + "".join(block(b) for b in bl) + "</div>"
    else:
        body = '<div class="proj-gallery">' + "".join(media(s) for s in p.get("images", []) if s != p.get("cover")) + "</div>"
    paragraphs = "".join(f"<p>{esc(t)}</p>" for t in re.split(r"\n\s*\n", p.get("description") or "") if t)
    credits = "".join(f"<dt>{esc(k)}</dt><dd>{esc(v)}</dd>" for k, v in p.get("credits", []))
    i = projects.index(p)
    nxt = projects[(i + 1) % len(projects)]
    meta = " · ".join(esc(x) for x in [p.get("category"), p.get("year")] if x)
    return f'''
    <div class="proj-head">
      <div>
        <h1 class="proj-title">{esc(p["title"])}</h1>
        {f'<div class="proj-subtitle">{esc(p["subtitle"])}</div>' if p.get("subtitle") else ""}
        <div class="proj-meta">{meta}</div>
      </div>
      <div class="proj-desc">{paragraphs}{f'<dl class="proj-credits">{credits}</dl>' if credits else ""}</div>
    </div>
    {body}
    {f'<a class="proj-next" href="{esc(url_of(nxt))}"><small>Next project</small><span>{esc(nxt["title"])} →</span></a>' if nxt is not p else ""}
  ''', bl or []


def project_images(p, blocks):
    """[(src, caption text)] for every still image of a project, in page order, without repeats."""
    out, seen = [], set()

    def add(src, caption=None):
        if src and src not in seen and not re.search(r"\.(mp4|webm)$", src, re.I):
            seen.add(src)
            out.append((src, plain(caption) if caption else ""))

    def walk(bl):
        for b in bl:
            t = b.get("type")
            if t == "image":
                add(b.get("src"), b.get("caption"))
            elif t in ("images", "slideshow"):
                for x in b.get("items", []):
                    add(x)
            elif t == "grid":
                for it in b.get("items", []):
                    add(it, None) if isinstance(it, str) else add(it.get("src"), it.get("caption"))
            elif t == "compare":
                add(b.get("before")); add(b.get("after"))
            elif t == "columns":
                for c in b.get("cols", []):
                    walk(c.get("blocks", []))

    add(p.get("cover"))
    walk(blocks)
    if not blocks:
        for x in p.get("images", []):
            add(x)
    return out


def first_text(blocks):
    for b in blocks:
        if b.get("type") == "text" and len(plain(b.get("html"))) > 60:
            return plain(b["html"], 170)
        if b.get("type") == "columns":
            t = first_text([x for c in b.get("cols", []) for x in c.get("blocks", [])])
            if t:
                return t
    return ""


# ---------- build ----------
def main():
    d = load_data()
    site, projects, blocks = d["SITE"], [p for p in d["PROJECTS"] if p and p.get("id")], d["BLOCKS"]
    seo = site.get("seo") or sys.exit("js/config.js 里缺少 seo 设置。")
    about = site.get("about", {})
    base = seo["url"].rstrip("/")
    name, person = site.get("name", ""), seo["person"]
    both = f'{person} ({", ".join(seo.get("altNames", []))})' if seo.get("altNames") else person
    own = [p for p in projects if not p.get("link")]
    slugs = [slug_of(p) for p in own]
    for s in slugs:
        if s in RESERVED or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", s) or slugs.count(s) > 1:
            sys.exit(f'项目的 slug "{s}" 不能用（要唯一，只能用小写英文、数字和 -，不能叫 index / works / about / project / imprint）。')

    # share image (1200x630) from the first project's cover, once
    if not os.path.exists(seo["shareImage"]):
        try:
            from PIL import Image, ImageOps
            src = next((p["cover"] for p in projects if p["id"] == "techno"), projects[0]["cover"])
            ImageOps.fit(Image.open(src).convert("RGB"), (1200, 630), Image.LANCZOS, centering=(0.5, 0.45)).save(seo["shareImage"], quality=88)
        except Exception as e:
            print("（没有生成分享图片：", e, "）")

    website_ld = {"@context": "https://schema.org", "@type": "WebSite", "@id": base + "/#website", "url": base + "/",
                  "name": person, "alternateName": seo.get("altNames", []) + [f"{person} — {seo.get('jobTitle', 'Artist')}"],
                  "inLanguage": "en", "author": {"@id": base + "/#person"}}
    person_full = dict({"@context": "https://schema.org"}, **person_ld(site))
    bio = [t for t in re.split(r"\n\s*\n", about.get("text", "")) if t]
    brand = esc(name)

    # ----- index.html -----
    doc = read("index.html")
    doc = fill(doc, "seo", head(seo, seo["title"], seo["description"], "", seo["shareImage"], "website", [website_ld, person_full]))
    doc = fill(doc, "brand", brand)
    works_list = "".join(f'<li><a href="{esc(url_of(p))}">{esc(p["title"])}{": " + esc(p["subtitle"]) if p.get("subtitle") else ""}</a></li>' for p in projects)
    intro = (f'<div class="sr-only"><h1>{esc(both)}</h1>' + "".join(f"<p>{esc(t)}</p>" for t in bio[:2])
             + f'<h2>Works</h2><ul>{works_list}</ul><p><a href="about.html">About, CV and contact</a></p></div>')
    write("index.html", fill(doc, "intro", intro))

    # ----- works.html -----
    doc = read("works.html")
    wdesc = plain(f'Selected works by {both}: ' + ", ".join(p["title"] for p in projects) + ".", 300)
    wld = {"@context": "https://schema.org", "@type": "CollectionPage", "url": f"{base}/works.html", "name": f"Works — {person}",
           "about": {"@id": base + "/#person"}, "isPartOf": {"@id": base + "/#website"},
           "mainEntity": {"@type": "ItemList", "itemListElement": [
               {"@type": "ListItem", "position": i + 1, "name": p["title"], "url": p.get("link") or f'{base}/{slug_of(p)}.html'} for i, p in enumerate(projects)]}}
    doc = fill(doc, "seo", head(seo, f"Works — {both}", wdesc, "works.html", seo["shareImage"], "website", [wld]))
    doc = fill(doc, "brand", brand)
    cards = "".join(f'''
        <a class="work" href="{esc(url_of(p))}">
          <span class="work-img"><img src="{esc(p["cover"])}" alt="{esc(p["title"])}" loading="lazy"></span>
          <span class="work-cap"><strong>{esc(p["title"])}</strong>{" : " + esc(p["subtitle"]) if p.get("subtitle") else ""}</span>
        </a>''' for p in projects)
    write("works.html", fill(doc, "works", cards))

    # ----- about.html -----
    doc = read("about.html")
    ald = {"@context": "https://schema.org", "@type": "ProfilePage", "url": f"{base}/about.html", "name": f"About — {person}",
           "isPartOf": {"@id": base + "/#website"}, "mainEntity": person_ld(site)}
    doc = fill(doc, "seo", head(seo, f"About — {both}", plain(about.get("text", ""), 300), "about.html", seo["image"], "profile", [ald]))
    doc = fill(doc, "brand", brand)
    if about.get("photo"):
        doc = fill(doc, "photo", f'<img id="aboutPhoto" src="{esc(about["photo"])}" alt="{esc(person)}">')
    doc = fill(doc, "text", "".join(f"<p>{esc(t)}</p>" for t in bio))
    links = []
    for l in about.get("links", []):
        if l["url"].lower().startswith("mailto:"):
            links.append(f'<li><a href="{esc(l["url"])}">{esc(l["label"])}{": " + esc(l["text"]) if l.get("text") else ""}</a></li>')
        elif l.get("download"):
            links.append(f'<li><a href="{esc(l["url"])}" download>{esc(l["label"])}</a></li>')
        else:
            links.append(f'<li><a href="{esc(l["url"])}" target="_blank" rel="noopener me">{esc(l["label"])}</a></li>')
    doc = fill(doc, "links", "".join(links))
    press = about.get("press", [])
    doc = fill(doc, "press", ('<hr class="b-divider"><h2 class="aboutpage-h">Press</h2><ul class="aboutpage-press">' + "".join(
        f'<li><span>{esc(r["year"])}</span><a href="{esc(r["url"])}" target="_blank" rel="noopener">{esc(r["outlet"])}{": " + esc(r["title"]) if r.get("title") else ""}</a></li>'
        for r in press) + "</ul>") if press else "")
    write("about.html", doc)

    # ----- project.html (old address, forwards to the new pages) + one page per project -----
    page_images = {"": [(seo["shareImage"], f"{person}, {seo.get('jobTitle', 'Artist')}")],
                   "about.html": [(about["photo"], person)] if about.get("photo") else [],
                   "works.html": [(p["cover"], f'{p["title"]} by {person}') for p in projects]}
    tpl = read("project.html")
    tpl = fill(fill(fill(fill(tpl, "seo", head(seo, f"Project — {person}", "", "project.html", "", "", [], noindex=True)),
                         "brand", brand), "proj", ""), "pid", "")
    write("project.html", tpl)
    for p in own:
        body, bl = render_project(site, projects, blocks, p)
        desc = plain(p.get("description"), 170) or first_text(bl) or f'{p["title"]} by {person}.'
        sub = f': {p["subtitle"]}' if p.get("subtitle") else ""
        desc = f'{p["title"]}{sub} — {person}. {desc}' if person not in desc else desc
        page = f"{slug_of(p)}.html"
        pics = project_images(p, bl)
        label = f'{p["title"]} by {person}'
        credit, skip = seo.get("imageCredit"), set(seo.get("creditExclude", []))
        imgs = []
        for src, c in pics:
            o = {"@type": "ImageObject", "contentUrl": f"{base}/{src}", "caption": f"{c} — {label}" if c else label}
            if credit and src not in skip:   # shown by Google Images as creator / credit / copyright
                o.update({"creator": {"@type": "Person", "@id": base + "/#person", "name": credit}, "creditText": credit,
                          "copyrightNotice": f"© {credit}", "acquireLicensePage": base + "/about.html"})
            imgs.append(o)
        page_images[page] = [(src, f"{c} — {label}" if c else label) for src, c in pics]
        ld = {"@context": "https://schema.org", "@type": "VisualArtwork" if p.get("category") == "Art" else "CreativeWork",
              "name": p["title"], "alternateName": p.get("subtitle"), "url": f"{base}/{page}", "description": plain(desc, 300),
              "image": imgs, "dateCreated": str(p.get("year") or ""), "genre": p.get("category"),
              "creator": person_ld(site, full=False), "isPartOf": {"@id": base + "/#website"}}
        crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": person, "item": base + "/"},
            {"@type": "ListItem", "position": 2, "name": "Works", "item": base + "/works.html"},
            {"@type": "ListItem", "position": 3, "name": p["title"]}]}
        doc = fill(tpl, "seo", head(seo, f'{p["title"]} — {person}', plain(desc, 300), page, p["cover"], "article",
                                     [{k: v for k, v in ld.items() if v}, crumbs]))
        doc = fill(doc, "proj", body)
        doc = fill(doc, "pid", f"<script>window.PROJECT_ID = {json.dumps(p['id'])};</script>")
        doc = doc.replace("<!doctype html>", "<!doctype html>\n<!-- 这个文件由 build.py 自动生成，不要直接修改；内容在 js/config.js 和 js/content.js 里。 -->".replace("\n", "\r\n" if "\r\n" in doc else "\n"), 1)
        write(page, doc)

    # ----- sitemap.xml + robots.txt -----
    today = datetime.date.today().isoformat()
    pages = [("", "1.0"), ("about.html", "0.9"), ("works.html", "0.9")] + [(f"{s}.html", "0.7") for s in slugs]
    def pics_xml(u):   # the images on each page, so Google Images can find them
        return "".join(f"\n    <image:image><image:loc>{esc(base + '/' + src)}</image:loc></image:image>" for src, _ in page_images.get(u, []))
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "".join(
        f"  <url><loc>{base}/{u}</loc><lastmod>{today}</lastmod><priority>{pr}</priority>{pics_xml(u)}{chr(10) + '  ' if page_images.get(u) else ''}</url>\n" for u, pr in pages) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /backup/\nDisallow: /nutemperor/BACKUP/\n\nSitemap: {base}/sitemap.xml\n")
    print(f"完成：3 个页面 + {len(own)} 个项目页 + sitemap.xml + robots.txt")
    for s in slugs:
        print("  ", s + ".html")


if __name__ == "__main__":
    main()
