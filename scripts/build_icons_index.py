#!/usr/bin/env python3
"""
build_icons_index.py

Builds the static icon index consumed by the frontend icon gallery.

This script scans the `public/icons/` directory, where each subdirectory
represents an icon category. Category folders must start with a numeric
prefix that defines their display order (e.g. `1-feedback`, `2-education`).

Each category folder contains SVG icon files. SVG filenames must start
with a numeric prefix to guarantee uniqueness (e.g. `014-negative-review.svg`).

From this structure, the script generates two static files in the same
directory:

- icons.index.json
  A categorized index of all icons, used by the frontend. Each category
  includes:
  - id: category identifier (folder name without numeric prefix)
  - name: human-readable category name
  - sort: numeric sort order derived from the folder prefix
  - icons: list of icons in that category

  Each icon entry includes:
  - id: icon identifier, including the numeric prefix
  - name: human-readable icon name (numeric prefix removed)
  - keywords: search keywords derived from the icon name (split by hyphens)
  - icon.svg: public SVG path with cache-busting version query parameter

- version.json
  Contains a single `version` field with a millisecond timestamp. This file
  must not be cached and is used by the frontend to always fetch the latest
  version of `icons.index.json` and SVG assets.

Key conventions:
- Source and output directory is the same: `public/icons/`.
- Category order is controlled explicitly via numeric folder prefixes.
- Icon uniqueness is guaranteed by keeping the numeric prefix in the icon id.
- Cache busting is handled via a `?v=<timestamp>` query parameter.
- The script is deterministic and safe to run multiple times.

Input / Output directory:
  public/icons/
"""
import os
import json
import time
import re

ICON_SOURCE_DIR = os.path.join("..", "public", "icons")
OUTPUT_DIR = os.path.join("..", "public", "icons")

ICONS_INDEX_PATH = os.path.join(OUTPUT_DIR, "icons.index.json")
VERSION_PATH = os.path.join(OUTPUT_DIR, "version.json")

NUMERIC_PREFIX_REGEX = re.compile(r"^\d{3}-")
CATEGORY_PREFIX_REGEX = re.compile(r"^(\d+)-")


def ensure_dir(path):
    if not os.path.exists(path):
        os.makedirs(path)


def humanize(text):
    return text.replace("-", " ").title()


def build_icons_index():
    ensure_dir(OUTPUT_DIR)

    version = int(time.time() * 1000)
    categories = []

    for category_folder in sorted(os.listdir(ICON_SOURCE_DIR)):
        category_path = os.path.join(ICON_SOURCE_DIR, category_folder)

        if not os.path.isdir(category_path):
            continue

        match = CATEGORY_PREFIX_REGEX.match(category_folder)
        if not match:
            # Skip folders without numeric prefix
            continue

        sort_order = int(match.group(1))
        category_id = CATEGORY_PREFIX_REGEX.sub("", category_folder)
        category_name = humanize(category_id)

        icons = []

        for filename in sorted(os.listdir(category_path)):
            if not filename.lower().endswith(".svg"):
                continue

            icon_id = filename.replace(".svg", "")

            clean_name = NUMERIC_PREFIX_REGEX.sub("", icon_id)

            icon_entry = {
                "id": icon_id,
                "name": humanize(clean_name),
                "keywords": clean_name.split("-"),
                "icon": {
                    "svg": f"/icons/{category_folder}/{filename}?v={version}"
                }
            }

            icons.append(icon_entry)

        categories.append({
            "id": category_id,
            "name": category_name,
            "sort": sort_order,
            "icons": icons
        })

    # Sort categories by explicit sort order
    categories.sort(key=lambda c: c["sort"])

    with open(ICONS_INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(categories, f, indent=2, ensure_ascii=False)

    with open(VERSION_PATH, "w", encoding="utf-8") as f:
        json.dump({"version": version}, f, indent=2)

    print(f"✔ icons.index.json generado ({len(categories)} categorías)")
    print(f"✔ version.json generado (version={version})")


if __name__ == "__main__":
    build_icons_index()