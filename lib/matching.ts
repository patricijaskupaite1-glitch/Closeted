import type { CatalogItem } from "./catalog";
import type { StyleProfile } from "./styleProfile";

export type MatchResult = {
  item: CatalogItem;
  score: number;
  matchedTags: string[];
  matchedColors: string[];
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

// Two strings "match" if either contains the other, so e.g. "old money" matches
// "old money aesthetic" and "minimalist" matches "minimalist chic".
function fuzzyIncludes(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  return na.length > 0 && nb.length > 0 && (na.includes(nb) || nb.includes(na));
}

const TAG_WEIGHT = 3;
const COLOR_WEIGHT = 1;
const CATEGORY_WEIGHT = 2;

export function scoreItem(item: CatalogItem, profile: StyleProfile): MatchResult {
  const matchedTags: string[] = [];
  const matchedColors: string[] = [];
  let score = 0;

  for (const itemTag of item.styleTags) {
    if (profile.aestheticTags.some((profileTag) => fuzzyIncludes(itemTag, profileTag))) {
      score += TAG_WEIGHT;
      matchedTags.push(itemTag);
    }
  }

  for (const itemColor of item.colors) {
    if (profile.colors.some((profileColor) => fuzzyIncludes(itemColor, profileColor))) {
      score += COLOR_WEIGHT;
      matchedColors.push(itemColor);
    }
  }

  if (profile.categories.includes(item.category)) {
    score += CATEGORY_WEIGHT;
  }

  return { item, score, matchedTags, matchedColors };
}

export function rankCatalog(
  items: CatalogItem[],
  profile: StyleProfile,
  limit = 24
): MatchResult[] {
  return items
    .map((item) => scoreItem(item, profile))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
