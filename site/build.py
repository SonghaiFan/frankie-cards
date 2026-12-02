#!/usr/bin/env python3
"""Build Frankie Cards' independent bilingual introduction; never reads environment files."""
import argparse
import html
import json
import shutil
from pathlib import Path

H = html.escape

SCREEN_META = {
    "library": ("site/assets/library-current.png", "library.png", 1720, 1224),
    "question": ("site/assets/question-current.png", "question.png", 1468, 1247),
    "settings": ("site/assets/settings-current.png", "settings.png", 1720, 1224),
}


def render_highlights(items, pre):
    blocks = []
    for item in items:
        energy = ""
        if "energy_caption" in item:
            energy = (
                f'<figure class="energy-figure">'
                f'<img src="{pre}media/card-energy-shapes.png" '
                f'alt="{H(item["energy_alt"], quote=True)}" width="256" height="128" loading="lazy" />'
                f'<figcaption>{H(item["energy_caption"])}</figcaption>'
                f"</figure>"
            )
        blocks.append(
            f'<article class="highlight-item">'
            f'<h3>{H(item["title"])}</h3>'
            f'<p>{H(item["body"])}</p>'
            f"{energy}"
            f"</article>"
        )
    return "".join(blocks)


def render_screens(items, pre):
    cards = []
    for item in items:
        sid = item["id"]
        _, filename, width, height = SCREEN_META[sid]
        caption = item["caption"]
        cards.append(
            f'<figure class="screen-card screen-{sid}">'
            f'<a href="{pre}media/{filename}">'
            f'<img src="{pre}media/{filename}" alt="{H(caption, quote=True)}" '
            f'width="{width}" height="{height}" loading="lazy" />'
            f"</a>"
            f"<figcaption>{H(caption)}</figcaption>"
            f"</figure>"
        )
    return "".join(cards)


def build(repo, out):
    cfg = json.loads((repo / "site/project.json").read_text(encoding="utf-8"))
    content = json.loads((repo / "site/content.json").read_text(encoding="utf-8"))

    out.mkdir(parents=True, exist_ok=True)
    media = out / "media"
    media.mkdir(exist_ok=True)

    shutil.copy(repo / "public/frankcards-site.css", out / "frankcards-site.css")
    shutil.copytree(repo / "public/fonts/allo", out / "fonts/allo", dirs_exist_ok=True)
    shutil.copy(repo / "site/style.css", out / "style.css")

    assets = [
        ("public/frankie-cards-logo.svg", "frankie-cards-logo.svg"),
        ("public/favicon-32.png", "favicon-32.png"),
        ("public/apple-touch-icon.png", "apple-touch-icon.png"),
        ("public/media/frankcards-flat-conversation.jpg", "frankcards-flat-conversation.jpg"),
        ("public/card-energy-shapes.png", "card-energy-shapes.png"),
        ("docs/readme/banner.png", "banner.png"),
        *((src, dest) for src, dest, _, _ in SCREEN_META.values()),
    ]
    for src, dest in assets:
        shutil.copy(repo / src, media / dest)

    (out / ".nojekyll").touch()

    app_url = cfg["app_url"].rstrip("/")
    pages_url = cfg["pages_url"].rstrip("/") + "/"
    repo_url = f'https://github.com/{cfg["repository"]}'

    for lang, c in content.items():
        zh = lang == "zh"
        pre = "../" if zh else "./"
        dest = out / "zh" if zh else out
        dest.mkdir(exist_ok=True)
        canonical = f"{pages_url}zh/" if zh else pages_url
        headline_html = "<br />".join(H(line) for line in c["headline_lines"])

        page = f"""<!doctype html>
<html lang="{'zh-CN' if zh else 'en'}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>{H(c['title'])}</title>
    <meta name="description" content="{H(c['intro'], quote=True)}" />
    <meta name="theme-color" content="#f1f4f3" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#151915" media="(prefers-color-scheme: dark)" />
    <link rel="icon" type="image/png" sizes="32x32" href="{pre}media/favicon-32.png?v=20261125-corners" />
    <link rel="apple-touch-icon" sizes="180x180" href="{pre}media/apple-touch-icon.png?v=20261125-corners" />
    <link rel="canonical" href="{canonical}" />
    <link rel="alternate" hreflang="en" href="{pages_url}" />
    <link rel="alternate" hreflang="zh-CN" href="{pages_url}zh/" />
    <link rel="stylesheet" href="{pre}fonts/allo/allo.css" />
    <link rel="stylesheet" href="{pre}frankcards-site.css" />
    <link rel="stylesheet" href="{pre}style.css?v=6fc54f40" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="{H(c['headline'], quote=True)}" />
    <meta property="og:description" content="{H(c['intro'], quote=True)}" />
    <meta property="og:url" content="{canonical}" />
    <meta property="og:image" content="{pages_url}media/frankcards-flat-conversation.jpg" />
  </head>
  <body>
    <a class="skip" href="#main">{'跳至正文' if zh else 'Skip to content'}</a>
    <div class="site-shell">
      <header class="site-header">
        <a class="site-brand" href="{pre}" aria-label="Frankie Cards">
          <img src="{pre}media/frankie-cards-logo.svg" alt="" width="40" height="40" />
          <strong>Frankie Cards</strong>
        </a>
        <nav class="site-nav" aria-label="{'主导航' if zh else 'Primary navigation'}">
          <a href="#highlights">{H(c['nav'][0])}</a>
          <a href="#screens">{H(c['nav'][1])}</a>
          <a href="{app_url}/support/">{H(c['nav'][2])}</a>
          <span class="site-nav-sep" aria-hidden="true">·</span>
          <a href="{pre}" lang="en"{' aria-current="page"' if not zh else ''}>EN</a>
          <a href="{pre}zh/" lang="zh-CN"{' aria-current="page"' if zh else ''}>中文</a>
        </nav>
      </header>
      <main id="main">
        <section class="marketing-hero" aria-labelledby="marketing-title">
          <div class="marketing-copy">
            <h1 id="marketing-title">{headline_html}</h1>
            <p>{H(c['intro'])}</p>
            <div class="marketing-actions">
              <a class="button" href="{app_url}">{H(c['open'])} ↗</a>
              <a class="button secondary" href="#highlights">{H(c['secondary'])}</a>
            </div>
          </div>
          <figure class="marketing-art">
            <img src="{pre}media/frankcards-flat-conversation.jpg" alt="{H(c['hero_alt'], quote=True)}" width="1536" height="1024" fetchpriority="high" />
          </figure>
        </section>
        <section class="editorial-section" id="highlights" aria-labelledby="note-title">
          <div class="marketing-note">
            <h2 id="note-title">{H(c['note_title'])}</h2>
            <p>{H(c['note_body'])}</p>
          </div>
          <div class="highlights-grid">
            {render_highlights(c['highlights'], pre)}
          </div>
        </section>
        <section class="screens-section" id="screens" aria-labelledby="screens-title">
          <div class="screens-head">
            <h2 id="screens-title">{H(c['screens_title'])}</h2>
            <p>{H(c['screens_intro'])}</p>
          </div>
          <div class="screens-grid">
            {render_screens(c['screens'], pre)}
          </div>
        </section>
      </main>
      <footer class="site-footer">
        <span>{H(c['footer_brand'])}</span>
        <span>
          <a href="{app_url}/privacy/">{H(c['privacy'])}</a>
          <span aria-hidden="true"> · </span>
          <a href="{app_url}/support/">{H(c['support'])}</a>
          <span aria-hidden="true"> · </span>
          <a href="{repo_url}">{H(c['source'])} ↗</a>
        </span>
      </footer>
    </div>
  </body>
</html>
"""
        (dest / "index.html").write_text(page, encoding="utf-8")
    print(out)


def _add_family_navigation(repo, out):
    series = out / "series"
    series.mkdir(exist_ok=True)
    for icon in (repo / ".github/brand/series").glob("*.svg"):
        shutil.copyfile(icon, series / icon.name)
    for page in out.rglob("*.html"):
        prefix = "../" * (len(page.relative_to(out).parts) - 1)
        nav = (
            '<nav aria-label="Frankie projects" style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:28px 20px;max-width:100%;border-top:1px solid #8883">'
            '<a href="https://songhaifan.github.io/frankie-brain/" title="Frankie Brain" style="display:inline-flex;padding:6px"><img src="{prefix}series/brain.svg" width="28" height="28" alt="Frankie Brain" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-dictionary/" title="Blue Dictionary" style="display:inline-flex;padding:6px"><img src="{prefix}series/dictionary.svg" width="28" height="28" alt="Blue Dictionary" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-generative-art/" title="Frankie Generative Art Gallery" style="display:inline-flex;padding:6px"><img src="{prefix}series/generative-art.svg" width="28" height="28" alt="Frankie Generative Art Gallery" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-guitar/" title="Frankie Guitar" style="display:inline-flex;padding:6px"><img src="{prefix}series/guitar.svg" width="28" height="28" alt="Frankie Guitar" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-list/" title="Frank’s Life List" style="display:inline-flex;padding:6px"><img src="{prefix}series/list.svg" width="28" height="28" alt="Frank’s Life List" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-mbti/" title="Frankie MBTI" style="display:inline-flex;padding:6px"><img src="{prefix}series/mbti.svg" width="28" height="28" alt="Frankie MBTI" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-onitama/" title="Frankie Onitama" style="display:inline-flex;padding:6px"><img src="{prefix}series/onitama.svg" width="28" height="28" alt="Frankie Onitama" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-poker/" title="Frankie Poker" style="display:inline-flex;padding:6px"><img src="{prefix}series/poker.svg" width="28" height="28" alt="Frankie Poker" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-stocks/" title="Frankie Stocks" style="display:inline-flex;padding:6px"><img src="{prefix}series/stocks.svg" width="28" height="28" alt="Frankie Stocks" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-tarot/" title="Frankie Tarot" style="display:inline-flex;padding:6px"><img src="{prefix}series/tarot.svg" width="28" height="28" alt="Frankie Tarot" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-tarot-api/" title="Frankie Tarot API" style="display:inline-flex;padding:6px"><img src="{prefix}series/tarot-api.svg" width="28" height="28" alt="Frankie Tarot API" style="object-fit:contain;border:0;max-width:none"></a>'
            '<a href="https://songhaifan.github.io/frankie-werewolf/" title="Werewolf Local" style="display:inline-flex;padding:6px"><img src="{prefix}series/werewolf.svg" width="28" height="28" alt="Werewolf Local" style="object-fit:contain;border:0;max-width:none"></a>'
            "</nav>"
        ).replace("{prefix}", prefix)
        text = page.read_text(encoding="utf-8").replace("</body>", f"    {nav}\n  </body>")
        page.write_text(text, encoding="utf-8")


_build_native_intro = build


def build(repo, out):
    _build_native_intro(repo, out)
    _add_family_navigation(repo, out)

# Recompose the existing real demos into four evidence-led value chapters.
from landing import redesign
_build_before_redesign = build
def build(repo, out):
    _build_before_redesign(repo, out)
    redesign(repo, out)

if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--out',default='_site');a=ap.parse_args();build(Path(__file__).resolve().parents[1],Path(a.out).resolve())
