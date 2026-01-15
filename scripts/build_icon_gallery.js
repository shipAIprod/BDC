/**
 * build_icon_gallery.js
 *
 * Build-time script to generate an icon gallery.
 *
 * Compatible with Node.js 12
 *
 * Responsibilities:
 * - Read icon sources grouped by category
 * - Generate small PNG thumbnails
 * - Copy original large PNGs
 * - Build icons.index.json metadata file
 *
 * This script is NOT intended to run in production.
 */

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

/* ===============================
   CONFIG
================================ */

const largeSize = 256;
const smallSize = 64;

const SOURCE_DIR = path.join(__dirname, "icon_sources");
const OUTPUT_DIR = path.join(__dirname, "..", "public", "img", "gallery");
const INDEX_FILE = path.join(OUTPUT_DIR, "icons.index.json");
const VERSION_FILE = path.join(OUTPUT_DIR, "version.json");

/* ===============================
   HELPERS
================================ */

/**
 * Ensure output directory exists
 */
function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

/**
 * Clean output directory (Node 12 compatible)
 */
function cleanOutputDir() {
    if (fs.existsSync(OUTPUT_DIR)) {
        fs.rmdirSync(OUTPUT_DIR, { recursive: true });
    }
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * Convert file name into keywords
 * Example: "american-football-field.png" -> ["american", "football", "field"]
 */
function extractKeywords(filename) {
    return filename
        .replace(".png", "")
        .split(/[-_]/)
        .map(k => k.toLowerCase());
}

/**
 * Convert icon id to display name
 * Example: "blue-flag" -> "Blue Flag"
 */
function buildIconName(iconId) {
    return iconId
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

/**
 * Convert category id to display name
 * Examples:
 * - "sport-icons" -> "Sport Icons"
 * - "office_tools" -> "Office Tools"
 */
function buildCategoryName(categoryId) {
    return categoryId
        .split(/[-_]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

/* ===============================
   MAIN
================================ */

async function buildGallery() {
    cleanOutputDir();

    const index = [];
    
    // Generate a version timestamp for cache busting
    // This ensures images are reloaded when the gallery is rebuilt
    const version = Date.now();

    const categories = fs
        .readdirSync(SOURCE_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    for (const category of categories) {
        const categorySourcePath = path.join(SOURCE_DIR, category);
        const categoryOutputPath = path.join(OUTPUT_DIR, category);
        const categoryName = buildCategoryName(category);

        ensureDir(categoryOutputPath);

        const files = fs
            .readdirSync(categorySourcePath)
            .filter(file => file.endsWith(".png"));

        for (const file of files) {
            const iconId = file.replace(".png", "");
            const name = buildIconName(iconId);
            const keywords = extractKeywords(file);

            const iconOutputPath = path.join(categoryOutputPath, iconId);
            ensureDir(iconOutputPath);

            const sourceFilePath = path.join(categorySourcePath, file);

            const outputLarge = path.join(iconOutputPath, `large.png`);
            const outputSmall = path.join(iconOutputPath, `small.png`);

            // Copy original PNG (large size)
            fs.copyFileSync(sourceFilePath, outputLarge);

            // Generate small thumbnail
            await sharp(sourceFilePath)
                .resize(smallSize, smallSize)
                .png({ compressionLevel: 9 })
                .toFile(outputSmall);

            await sharp(sourceFilePath)
                .resize(largeSize, largeSize)
                .png({ compressionLevel: 9 })
                .toFile(outputLarge);

            // Register icon in index
            // Add version query parameter to force cache refresh when gallery is rebuilt
            index.push({
                id: iconId,
                name: name,
                category: {
                    id: category,
                    name: categoryName
                },
                keywords: keywords,
                icons: {
                    small: `/img/gallery/${category}/${iconId}/small.png?v=${version}`,
                    large: `/img/gallery/${category}/${iconId}/large.png?v=${version}`
                }
            });
        }
    }

    // Write index file
    fs.writeFileSync(
        INDEX_FILE,
        JSON.stringify(index, null, 2),
        "utf-8"
    );

    // Write version file for cache busting the JSON index
    fs.writeFileSync(
        VERSION_FILE,
        JSON.stringify({ version: version }, null, 2),
        "utf-8"
    );

    console.log("✔ Icon gallery built successfully");
    console.log(`✔ Icons indexed: ${index.length}`);
    console.log(`✔ Sizes: ${smallSize}px / ${largeSize}px`);
    console.log(`✔ Version: ${version}`);
}

buildGallery().catch(err => {
    console.error("✖ Error building icon gallery:", err);
    process.exit(1);
});
