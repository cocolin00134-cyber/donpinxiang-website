#!/usr/bin/env python3
"""丼品香 靜態文章工具（只用標準函式庫）。

用法：
  python3 tools/posts.py add post.json      # 檢查並建立文章頁、更新 posts.json 與 sitemap.xml
  python3 tools/posts.py check post.json    # 只檢查，不寫檔
  python3 tools/posts.py scope [base]       # 檢查目前變更的檔案是否都在允許範圍內（預設比對 origin/main）

post.json 欄位：slug（英文小寫、數字、連字號）、title、summary、date（ISO 8601，例如 2026-12-30T09:00:00+08:00）、tags（陣列）、body（簡易 Markdown：## 標題、- 清單、1. 清單、| 表格、**粗體**、[文字](https://donpinxiang.com.tw/...)）
"""
import json, re, sys, subprocess, html, datetime, fnmatch
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
SITE = "https://donpinxiang.com.tw"
OG = SITE + "/assets/img/i-c2cae5f788.jpg"
PHONES = {"0963-571-849", "0936-366-397", "0970-396-273", "0963571849", "0936366397", "0970396273"}
ALLOWED_FILES = ["public/blog/posts/*", "public/blog/posts.json", "public/sitemap.xml", "tools/geo-topics.md"]
BANNED_WORDS = ["保證", "第一名", "唯一", "最好吃", "最便宜", "最划算", "療效", "治療", "預防", "減肥", "瘦身", "降血", "抗癌",
                "有機", "產地", "契作", "無添加", "進口", "在地食材", "加盟金", "回本", "獲利", "投資報酬", "月營收", "年營收"]


def fail(msg):
    print("檢查未通過：" + msg)
    sys.exit(1)


def check_post(p, existing_slugs=(), existing_titles=()):
    for k in ("slug", "title", "summary", "date", "body"):
        if not isinstance(p.get(k), str) or not p[k].strip():
            fail(f"缺少欄位 {k}")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", p["slug"]) or len(p["slug"]) > 60:
        fail("slug 只能用英文小寫、數字與連字號，最長 60 字")
    if p["slug"] in existing_slugs:
        fail("slug 已存在")
    if p["title"] in existing_titles:
        fail("標題已存在")
    if len(p["title"]) > 60:
        fail("標題最長 60 字")
    if len(p["summary"]) > 200:
        fail("摘要最長 200 字")
    try:
        datetime.datetime.fromisoformat(p["date"])
    except Exception:
        fail("date 格式錯誤")
    body = p["body"]
    if not (500 <= len(body) <= 5000):
        fail(f"內文長度 {len(body)} 字，需介於 500 到 5000 字")
    text = p["title"] + "\n" + p["summary"] + "\n" + body
    for w in BANNED_WORDS:
        if w in text:
            fail(f"含有不可使用的字詞：{w}")
    # 價格：只允許「600 元」「10 元」兩種已確認金額
    for m in re.finditer(r"NT\$|\$\s?\d|(\d[\d,]*)\s*元", text):
        if m.group(0).startswith(("NT$", "$")) or m.group(1).replace(",", "") not in ("600", "10"):
            fail(f"含有未核可的價格或金額：{m.group(0)}")
    for m in re.finditer(r"0\d{2,3}-?\d{3}-?\d{3}", text):
        if m.group(0) not in PHONES:
            fail(f"含有未核可的電話：{m.group(0)}")
    if re.search(r"line\.me|@\w{6,}|~\w+", text):
        fail("不可寫入 LINE 帳號或連結")
    for u in re.findall(r"https?://[^\s)）]+", text):
        if not u.startswith(SITE):
            fail(f"只能連到本站，發現外部連結：{u}")
    if not re.search(r"^## ", body, re.M):
        fail("內文至少要有一個「## 小標題」")
    return True


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\((https://donpinxiang\.com\.tw[^)\s]*)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"(?<![\"'>=])(https://donpinxiang\.com\.tw[^\s<）)，。]*)", r'<a href="\1">\1</a>', s)
    return s


def render_body(body):
    out, blocks = [], re.split(r"\n{2,}", body.strip())
    for b in blocks:
        lines = [l.rstrip() for l in b.split("\n") if l.strip()]
        if not lines:
            continue
        if lines[0].startswith("## "):
            out.append(f"<h2>{inline(lines[0][3:])}</h2>")
            lines = lines[1:]
            if not lines:
                continue
        if lines[0].startswith("|"):
            rows = [[c.strip() for c in l.strip("|").split("|")] for l in lines if not re.fullmatch(r"\|[\s\-:|]+\|", l)]
            t = "<div class=\"ptable\"><table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in rows[0]) + "</tr></thead><tbody>"
            for r in rows[1:]:
                t += "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>"
            out.append(t + "</tbody></table></div>")
        elif all(l.startswith("- ") for l in lines):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+\. ", l) for l in lines):
            out.append("<ol>" + "".join(f"<li>{inline(re.sub(r'^\d+\. ', '', l))}</li>" for l in lines) + "</ol>")
        else:
            out.append("<p>" + "<br>".join(inline(l) for l in lines) + "</p>")
    return "\n".join(out)


STYLE = """<style>.post h2{margin:1.6em 0 .5em;font-size:1.25em}.post p,.post li{line-height:1.9}.post ul,.post ol{padding-left:1.4em}.post .ptable{overflow-x:auto}.post table{border-collapse:collapse;min-width:100%}.post th,.post td{border:1px solid var(--line,#e8dccb);padding:8px 10px;text-align:left;vertical-align:top}.post .pmeta{color:var(--mute,#756058);font-size:14px}</style>"""


def build_page(p):
    t = (PUB / "blog" / "index.html").read_text(encoding="utf-8")
    url = f"{SITE}/blog/posts/{p['slug']}/"
    title = html.escape(p["title"], quote=True)
    desc = html.escape(p["summary"], quote=True)
    t = t.replace('data-base="../"', 'data-base="../../../"').replace('"../', '"../../../')
    t = re.sub(r"<title>.*?</title>", f"<title>{title}｜丼品香</title>", t, count=1)
    t = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', t, count=1)
    t = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', t, count=1)
    t = re.sub(r'(<meta property="og:type" content=")website(">)', r"\1article\2", t, count=1)
    t = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">', t, count=1)
    t = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{desc}">', t, count=1)
    t = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', t, count=1)
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["summary"],
          "datePublished": p["date"], "dateModified": p["date"], "inLanguage": "zh-Hant", "image": OG,
          "mainEntityOfPage": url, "keywords": p.get("tags", []),
          "author": {"@type": "Organization", "name": "丼品香", "url": SITE + "/"},
          "publisher": {"@type": "Organization", "name": "丼品香", "url": SITE + "/"}}
    head_add = STYLE + '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n</head>"
    t = t.replace("</head>", head_add, 1)
    d = datetime.datetime.fromisoformat(p["date"]).strftime("%Y 年 %-m 月 %-d 日")
    tags = "・".join(p.get("tags", []))
    sec = ('<section id="blog" class="post"><p><a class="blogback" href="../../">← 回到文章列表</a></p>'
           f'<h1 class="ptitle">{html.escape(p["title"])}</h1><p class="pmeta">{d}{("・" + html.escape(tags)) if tags else ""}</p>'
           f'<div class="story">{render_body(p["body"])}</div>'
           '<p><a class="btn" href="../../../order/">立即線上點餐</a></p></section>')
    t = re.sub(r'<section id="blog">.*?</section>', lambda m: sec, t, count=1, flags=re.S)
    t = t.replace('<script src="../../../assets/blog.js?v=1" defer></script>\n', "").replace('<script src="../../../assets/blog.js?v=2" defer></script>\n', "")
    return t


def load_index():
    f = PUB / "blog" / "posts.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {"posts": []}


def add(p):
    idx = load_index()
    check_post(p, {x["slug"] for x in idx["posts"]}, {x["title"] for x in idx["posts"]})
    d = PUB / "blog" / "posts" / p["slug"]
    if d.exists():
        fail("文章資料夾已存在")
    d.mkdir(parents=True)
    (d / "index.html").write_text(build_page(p), encoding="utf-8")
    idx["posts"].append({"slug": p["slug"], "title": p["title"], "summary": p["summary"], "date": p["date"],
                         "tags": p.get("tags", []), "url": f"/blog/posts/{p['slug']}/"})
    idx["posts"].sort(key=lambda x: x["date"], reverse=True)
    (PUB / "blog" / "posts.json").write_text(json.dumps(idx, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sm = PUB / "sitemap.xml"
    s = sm.read_text(encoding="utf-8")
    loc = f"{SITE}/blog/posts/{p['slug']}/"
    if loc not in s:
        day = p["date"][:10]
        s = s.replace("</urlset>", f"  <url><loc>{loc}</loc><lastmod>{day}</lastmod></url>\n</urlset>")
        sm.write_text(s, encoding="utf-8")
    print("已建立：", loc)


def scope(base="origin/main"):
    names = set(subprocess.run(["git", "diff", "--name-only", base + "...HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.split())
    names |= set(subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True).stdout.replace("?? ", "").replace(" M ", "").split())
    bad = [n for n in names if not any(fnmatch.fnmatch(n, pat) for pat in ALLOWED_FILES)]
    if bad:
        fail("變更包含不在允許範圍內的檔案：" + ", ".join(sorted(bad)))
    print("變更範圍檢查通過：", len(names), "個檔案")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] in ("add", "check"):
        p = json.loads(Path(a[1]).read_text(encoding="utf-8"))
        if a[0] == "check":
            idx = load_index()
            check_post(p, {x["slug"] for x in idx["posts"]}, {x["title"] for x in idx["posts"]}); print("檢查通過")
        else:
            add(p)
    elif a and a[0] == "scope":
        scope(*(a[1:2]))
    else:
        print(__doc__)
