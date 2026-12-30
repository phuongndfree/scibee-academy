#!/usr/bin/env python3
"""
Zero-token local PDF pre-extractor & cleaner for SciBee Academy knowledge mining.
Uses PyMuPDF (`pymupdf`) to strip repeating headers/footers/watermarks/phone
numbers and detect real embedded diagram images before AI sees the text.

Usage:
  python scripts/extract-pdf-clean.py <input.pdf> --out-txt <clean.txt> [--out-json <meta.json>] [--pages 63-76,101-102]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import pymupdf

BOILERPLATE_PATTERNS = [
    re.compile(r"^\s*KỲ THI OLYMPIC KHOA HỌC QUỐC TẾ HKISO.*$", re.IGNORECASE),
    re.compile(r"^\s*FERMAT Education:.*$", re.IGNORECASE),
    re.compile(r"^\s*Email:\s*hkiso@.*$", re.IGNORECASE),
    re.compile(r"^\s*Group:\s*Science Primary.*$", re.IGNORECASE),
    re.compile(r"https?://zalo\.me/\S+", re.IGNORECASE),
    re.compile(r"\b0906288528\b"),
    re.compile(r"\b0917830455\b"),
    re.compile(r"\b02466572055\b"),
    re.compile(r"^\s*\d{1,3}\s*$"),
]


def parse_pages_spec(spec: str | None, total_pages: int) -> list[int]:
    if not spec:
        return list(range(1, total_pages + 1))
    result: set[int] = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            start_s, end_s = part.split("-", 1)
            start = max(1, int(start_s.strip()))
            end = min(total_pages, int(end_s.strip()))
            for p in range(start, end + 1):
                result.add(p)
        else:
            p = int(part)
            if 1 <= p <= total_pages:
                result.add(p)
    return sorted(result)


def clean_page_text(raw: str) -> str:
    kept: list[str] = []
    for line in raw.splitlines():
        cleaned = line.replace("\u00a0", " ").replace("\ufeff", "").strip()
        if not cleaned:
            continue
        if any(p.match(cleaned) for p in BOILERPLATE_PATTERNS):
            continue
        for inline in (
            re.compile(r"https?://zalo\.me/\S+", re.IGNORECASE),
            re.compile(r"\b0906288528\b"),
        ):
            cleaned = inline.sub("", cleaned).strip()
        if cleaned:
            kept.append(cleaned)
    return "\n".join(kept)


def count_real_diagrams(page: pymupdf.Page, min_pt: float = 55.0) -> int:
    seen_rects: set[tuple[int, int, int, int]] = set()
    count = 0
    for img in page.get_images(full=True):
        xref = img[0]
        try:
            rects = page.get_image_rects(xref)
        except Exception:
            continue
        for r in rects:
            if r.width >= min_pt and r.height >= min_pt:
                key = (round(r.x0), round(r.y0), round(r.x1), round(r.y1))
                if key not in seen_rects:
                    seen_rects.add(key)
                    count += 1
    return count


def main() -> int:
    parser = argparse.ArgumentParser(description="Clean and pre-extract PDF text for SciBee mining.")
    parser.add_argument("input_pdf", help="Path to offline PDF (must stay outside Git).")
    parser.add_argument("--out-txt", required=True, help="Output cleaned text file path.")
    parser.add_argument("--out-json", default=None, help="Optional output metadata JSON path.")
    parser.add_argument("--pages", default=None, help="1-indexed pages e.g. '63-76,101-102'.")
    args = parser.parse_args()

    pdf_path = Path(args.input_pdf)
    if not pdf_path.exists():
        print(f"ERROR: File not found: {pdf_path}", file=sys.stderr)
        return 1

    doc = pymupdf.open(str(pdf_path))
    total_pages = len(doc)
    selected_pages = parse_pages_spec(args.pages, total_pages)

    raw_chars = 0
    clean_chars = 0
    sections: list[str] = []
    diagram_pages: list[dict[str, int]] = []

    for pnum in selected_pages:
        page = doc[pnum - 1]
        raw = page.get_text("text") or ""
        raw_chars += len(raw)
        cleaned = clean_page_text(raw)
        clean_chars += len(cleaned)
        diagrams = count_real_diagrams(page)
        if diagrams > 0:
            diagram_pages.append({"page": pnum, "diagrams": diagrams})
        sections.append(f"=== [PAGE {pnum} | diagrams={diagrams}] ===\n{cleaned}")

    out_txt = Path(args.out_txt)
    out_txt.parent.mkdir(parents=True, exist_ok=True)
    out_txt.write_text("\n\n".join(sections) + "\n", encoding="utf-8")

    saved_pct = round((1 - (clean_chars / raw_chars)) * 100, 1) if raw_chars > 0 else 0.0
    meta = {
        "total_pages": total_pages,
        "selected_pages": len(selected_pages),
        "raw_chars": raw_chars,
        "clean_chars": clean_chars,
        "saved_pct": saved_pct,
        "diagram_pages": diagram_pages,
    }
    if args.out_json:
        out_json = Path(args.out_json)
        out_json.parent.mkdir(parents=True, exist_ok=True)
        out_json.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"Extracted {len(selected_pages)}/{total_pages} pages -> {out_txt.name} | "
        f"chars: {raw_chars} -> {clean_chars} ({saved_pct}% stripped) | "
        f"diagram_pages: {len(diagram_pages)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
