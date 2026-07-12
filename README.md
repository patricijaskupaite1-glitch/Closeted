# Style Match

Upload a Pinterest board (or paste a board link) and find real clothing brands with a similar
style — filtered by which countries they ship to and your price range.

## How it works

1. **You provide images** — either upload screenshots/saved images from a board, or paste a
   public Pinterest board URL (best-effort import, see limitation below).
2. **Claude looks at the images together** (`lib/anthropic.ts`) and returns a structured "style
   profile": aesthetic labels (e.g. "old money", "streetwear", "cottagecore"), dominant colors,
   garment categories, and formality — not a pixel-by-pixel comparison, a vibe read.
3. **The catalog is filtered** (`lib/catalog.ts`) by your selected shipping country and price
   range.
4. **Remaining items are scored** (`lib/matching.ts`) against the style profile by tag/color/category
   overlap and ranked. Every result shows which tags it matched on, so the ranking is explainable.

No accounts, no database — images are processed in memory per request and never stored.

## Setup

1. Install dependencies (already done if you're reading this after the initial build):
   ```
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
   Get a key at [console.anthropic.com](https://console.anthropic.com/).
3. Run the dev server:
   ```
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## The product catalog is a placeholder — read this before you rely on it

`data/catalog.json` is a **hand-built, ~60-item sample catalog** of real brands (Uniqlo, Zara,
H&M, ASOS, Reformation, COS, Ganni, The Row, etc.) spanning budget to luxury, with realistic
prices, style tags, colors, and shipping regions. Product images are **placeholder photos**
(picsum.photos), not real product photography — swap `imageUrl` for real images once you have a
real feed. Product links currently point at brand homepages, not specific SKUs.

This exists so the whole app — matching, filters, results — works today without waiting on
external approvals. To go live with real, current inventory, sign up for a product/affiliate
feed (e.g. Rakuten Advertising, AWIN, or CJ Affiliate) and replace the data source in
`lib/catalog.ts` (`CATALOG` export) with a call to that feed, keeping the same `CatalogItem`
shape. Nothing in the matching or UI code needs to change.

## Known limitation: Pinterest board import

Pinterest boards render most pins client-side via infinite scroll, so a plain server-side fetch
(`app/api/pinterest-import/route.ts`) often only picks up a handful of images — or none, for
boards with many pins. When that happens the UI tells the user to upload images manually instead.
This is a structural limitation of scraping Pinterest without their (approval-gated) API, not a
bug to chase — manual upload is the reliable path.

## Project structure

```
app/
  page.tsx                     Main flow: upload/import -> style profile -> filters -> results
  api/analyze/route.ts         Images -> Claude vision -> style profile (JSON)
  api/pinterest-import/route.ts  Board URL -> best-effort scraped image URLs
  api/match/route.ts           Style profile + filters -> ranked catalog matches
lib/
  anthropic.ts                 Claude API client (server-only, needs ANTHROPIC_API_KEY)
  styleProfile.ts              Zod schema for the extracted style profile
  catalog.ts                   Catalog loader + shipping/price filter helpers
  matching.ts                  Tag/color/category overlap scoring
  countries.ts                 Country list for the shipping filter
data/catalog.json              Sample brand/product catalog (see above)
components/                    UploadZone, PinterestImportForm, FilterPanel,
                                StyleProfileSummary, ResultsGrid
```
