# Image & Design System — Nadja Porcelain Design

Reference guide for preparing images for the website. Share with photographers/designers.

---

## Per Product — 5 Images Required

Each product needs these 5 images:

| Image | Purpose | Source Size | Aspect Ratio | Format | Filename |
|-------|---------|-------------|--------------|--------|----------|
| **Card** | Shop grid, collections grid, related products | 1200×1500px | 4:5 portrait | JPG 80% | `card.jpg` |
| **Gallery 1** | Product page — front view | 1200×1600px | 3:4 portrait | JPG 80% | `gallery-1.jpg` |
| **Gallery 2** | Product page — gold detail close-up | 1200×1600px | 3:4 portrait | JPG 80% | `gallery-2.jpg` |
| **Gallery 3** | Product page — worn/lifestyle shot | 1200×1600px | 3:4 portrait | JPG 80% | `gallery-3.jpg` |
| **Gallery 4** | Product page — back/alternate angle | 1200×1600px | 3:4 portrait | JPG 80% | `gallery-4.jpg` |

### Notes
- Gallery images are also used as thumbnails (CSS scales them to 72px wide)
- Card image is the "hero" shot shown in all grid listings
- CSS `object-fit: cover` handles cropping — images just need to be **at least** the listed size
- JPG at 80% quality keeps files under ~150KB each
- Use PNG only if the product needs transparency (cutout on white)

---

## Per Product — 1 Optional Story Image

| Image | Purpose | Source Size | Aspect Ratio | Format | Filename |
|-------|---------|-------------|--------------|--------|----------|
| **Story** | Product story section (behind this piece) | 1400×1000px | 7:5 landscape | JPG 80% | `story.jpg` |

This shows the making process — hands applying gold, brushwork detail, etc.

---

## Per Collection — 1 Optional Banner

| Image | Purpose | Source Size | Aspect Ratio | Format | Filename |
|-------|---------|-------------|--------------|--------|----------|
| **Banner** | Collection header/hero (future) | 1800×900px | 2:1 landscape | JPG 80% | `banner.jpg` |

---

## Editorial / About Section — 4 Images

| Image | Purpose | Source Size | Aspect Ratio | Format |
|-------|---------|-------------|--------------|--------|
| **Workshop** | About section — main left image | 1200×1600px | 3:4 portrait | JPG |
| **Gold detail** | About section — small top right | 800×600px | 4:3 landscape | JPG |
| **Kiln** | About section — small bottom right | 800×600px | 4:3 landscape | JPG |
| **Gold process** | Gold feature section | 1600×1400px | ~8:7 | JPG |

---

## Brand Assets

| Asset | Purpose | Size | Format |
|-------|---------|------|--------|
| **Nav logo** | Navbar (horizontal layout) | ~400×120px, transparent BG | PNG |
| **Footer logo** | Footer (stacked/square ok) | ~600×600px, transparent BG | PNG |
| **Favicon** | Browser tab icon | 32×32 or scalable | SVG |
| **OG default** | Social sharing fallback | 1200×630px | JPG |
| **Hero video** | Homepage hero background | 1920×1080 min, H.264 | MP4 |

---

## Folder Structure

```
assets/
├── favicon.svg
├── logo-nav.png
├── logo-footer.png
├── og-default.jpg
├── hero-video.mp4
├── editorial/
│   ├── workshop.jpg
│   ├── gold-detail.jpg
│   ├── kiln.jpg
│   └── gold-process.jpg
└── products/
    ├── luna-pendant/
    │   ├── card.jpg
    │   ├── gallery-1.jpg
    │   ├── gallery-2.jpg
    │   ├── gallery-3.jpg
    │   ├── gallery-4.jpg
    │   └── story.jpg
    ├── arc-earrings/
    │   └── (same structure)
    ├── solstice-ring/
    │   └── ...
    ├── gilded-cuff/
    │   └── ...
    ├── dew-drop-necklace/
    │   └── ...
    ├── eclipse-pendant/
    │   └── ...
    ├── lumina-bracelet/
    │   └── ...
    ├── crescent-studs/
    │   └── ...
    ├── void-pendant/
    │   └── ...
    ├── terra-ring/
    │   └── ...
    ├── pebble-earrings/
    │   └── ...
    └── wave-cuff/
        └── ...
```

---

## Photography Guidelines

### Product Card Shots (card.jpg)
- Clean, neutral background (white or warm cream)
- Product centered, ~70% of frame
- Even, soft lighting — no harsh shadows
- Consistent angle across all products

### Gallery Shots (gallery-1 through gallery-4)
1. **Front view** — straight-on, product fills frame
2. **Gold detail** — macro/close-up of the liquid gold application
3. **Lifestyle** — worn on model, natural light, minimal styling
4. **Back/alternate** — reverse side or different angle

### Story Shots (story.jpg)
- Landscape orientation
- Show the making process: hands, brush, kiln, workshop
- Warm, natural lighting
- Slightly desaturated/editorial tone

### About Section
- Workshop: wide shot of studio with artist working
- Gold detail: extreme close-up of gold being applied
- Kiln: pieces laid out before/after firing

---

## CSS Display Summary

How images are displayed on the site (all use `object-fit: cover`):

| Context | CSS Aspect Ratio | Displayed At |
|---------|-----------------|--------------|
| Shop grid card | 4:5 | ~300px wide |
| Collections grid (small) | 4:5 | ~250px wide |
| Collections grid (featured) | full height | ~500px wide |
| Product gallery main | 3:4 | ~600px wide |
| Product gallery thumb | 3:4 | 72px wide |
| Related products | 5:6 | ~350px wide |
| About main | 3:4 | ~500px wide |
| About small | 4:3 | ~350px wide |
| Product story | 7:5 | ~700px wide |
| Gold feature | ~8:7 | ~800px wide |

---

## Current Product → Folder Mapping

| Current File | Product | New Path |
|-------------|---------|----------|
| prod1.jpg | Luna Pendant | `luna-pendant/card.jpg` |
| prod2.jpg | Arc Earrings | `arc-earrings/card.jpg` |
| prod3.jpg | Eclipse Pendant | `eclipse-pendant/card.jpg` |
| prod4.jpg | Gilded Cuff | `gilded-cuff/card.jpg` |
| prod5.jpg | Solstice Ring | `solstice-ring/card.jpg` |
| prod6.jpg | Dew Drop Necklace | `dew-drop-necklace/card.jpg` |
| prod7.jpg | Lumina Bracelet | `lumina-bracelet/card.jpg` |
| prod8.jpg | Crescent Studs | `crescent-studs/card.jpg` |
| prod9.png | Void Pendant | `void-pendant/card.png` |
| prod10.jpg | Terra Ring | `terra-ring/card.jpg` |
