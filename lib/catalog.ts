import catalogData from "@/data/catalog.json";

export type Category = "top" | "bottom" | "dress" | "outerwear" | "shoes" | "accessories";

export type CatalogItem = {
  id: string;
  brand: string;
  productName: string;
  imageUrl: string;
  price: number;
  currency: "USD";
  category: Category;
  styleTags: string[];
  colors: string[];
  shipsTo: string[];
  productUrl: string;
};

export const CATALOG = catalogData as CatalogItem[];

export function shipsToCountry(item: CatalogItem, countryCode: string): boolean {
  return item.shipsTo.includes("*") || item.shipsTo.includes(countryCode);
}

export function getPriceBounds(): { min: number; max: number } {
  const prices = CATALOG.map((item) => item.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function filterCatalog(
  items: CatalogItem[],
  { country, minPrice, maxPrice }: { country: string; minPrice: number; maxPrice: number }
): CatalogItem[] {
  return items.filter(
    (item) =>
      shipsToCountry(item, country) && item.price >= minPrice && item.price <= maxPrice
  );
}
