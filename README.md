Express Service
===============

Boilerplate for building ExpressJS based REST services.

## Icon Gallery

The icon gallery is generated from source images using a build script.

### Generating Icons

To build the icon gallery:

```bash
node scripts/build_icon_gallery.js
```

### How It Works

1. **Source Images**: Place PNG source images in `scripts/icon_sources/{category}/` directories, where `{category}` is the category name (e.g., `banking`, `sport-icons`).

2. **Output**: The script generates:
   - Small thumbnails (64x64px) in `public/img/gallery/{category}/{icon-id}/small.png`
   - Large images (256x256px) in `public/img/gallery/{category}/{icon-id}/large.png`
   - Index file: `public/img/gallery/icons.index.json`

3. **Cache Busting**: Each build automatically adds a timestamp version parameter (`?v={timestamp}`) to all image URLs in the index. This ensures browsers automatically reload updated images when the gallery is rebuilt.

4. **Metadata**: The `icons.index.json` file contains:
   - Icon ID, name, and keywords
   - Category information
   - URLs for small and large versions (with version parameter)

### Requirements

- Node.js 12.x
- `sharp` package (for image processing)

### Notes

- The script cleans the output directory before generating new files
- Icon names are automatically converted from kebab-case to Title Case
- Keywords are extracted from the filename (split by `-` or `_`)
- This script should NOT be run in production; it's a build-time tool

