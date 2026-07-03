#!/usr/bin/env python3
import re
from pathlib import Path

HTML_PATH = Path(__file__).resolve().parents[1] / "src/app/page-content.html"

REPLACEMENTS = {
    'class="inline-flex h-12 items-center whitespace-nowrap rounded-full bg-primary px-6 text-[15px] text-primary-foreground transition-colors hover:bg-[#2323ff]"': 'class="cta cta-primary"',
    'class="inline-flex h-12 items-center whitespace-nowrap rounded-full bg-secondary px-6 text-[15px] text-secondary-foreground transition-colors hover:bg-[#ececff] hover:text-[#2323ff]"': 'class="cta cta-secondary"',
    'class="inline-flex h-12 items-center whitespace-nowrap rounded-full bg-background px-6 text-[15px] text-foreground transition-colors hover:bg-[#ececff] hover:text-[#2323ff]"': 'class="cta cta-secondary cta-secondary--ghost"',
    'class="hidden h-9 items-center rounded-full bg-primary px-5 text-[13.5px] text-primary-foreground transition-colors hover:bg-[#2323ff] md:inline-flex"': 'class="cta cta-primary cta-primary--sm hidden md:inline-flex"',
}


def transform_cta_anchors(html: str) -> str:
    return html


def main() -> None:
    html = HTML_PATH.read_text(encoding="utf-8")

    for old, new in REPLACEMENTS.items():
        html = html.replace(old, new)

    html = transform_cta_anchors(html)
    HTML_PATH.write_text(html, encoding="utf-8")
    print(f"Updated CTAs in {HTML_PATH}")


if __name__ == "__main__":
    main()
