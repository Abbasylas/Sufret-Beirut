import source from "@/data/menu.json";
export type Item = {
  name: string;
  price_usd: number;
  description: string;
  allergens: string[];
  image?: string;
};
export type Category = { name: string; items: Item[] };
export type Group = { group: string; sections: Category[] };
export const groups: Group[] = source.menu;
export const allergens = Array.from(
  new Set(
    groups.flatMap((g) =>
      g.sections.flatMap((s) => s.items.flatMap((i) => i.allergens)),
    ),
  ),
);
export const llPerDollar = Number(
  source.exchange_rate.split("=")[1].replace(/[^0-9]/g, ""),
);
if (!Number.isSafeInteger(llPerDollar) || llPerDollar <= 0)
  throw new Error("Check menu.json exchange_rate");
export function price(item: Item, ll: boolean) {
  return ll
    ? (item.price_usd * llPerDollar).toLocaleString("en-US") + " LL"
    : "$" + item.price_usd.toFixed(2);
}
export function title(name: string) {
  return name
    .toLowerCase()
    .replace(/\b[a-z]/g, (a) => a.toUpperCase())
    .replace(/\b(With|For|And)\b/g, (m) => m.toLowerCase())
    .replace(/\b(Ixsir|Bqa|Btl)\b/g, (m) => m.toUpperCase());
}
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
export const itemId = (category: Category, item: Item) =>
  slug(category.name) + "-" + slug(item.name);
export const currentMenu = source.source;
export const GLUTEN = "Gluten";
// An empty allergen list means "not recorded", except for plain water.
export const unrecorded = (section: Category, item: Item) =>
  item.allergens.length === 0 && section.name !== "WATER";
// Headings for the "All sections" overview. Order inside a heading follows the menu.
const headings: Record<string, string[]> = {
  "Mezze and salads": [
    "ARMASHET",
    "SALADS",
    "COLD MEZZE",
    "FATTEH",
    "HOT MEZZE",
  ],
  Mains: ["GRILL & PLATTERS", "SUFRET WLEDNA"],
  "Breakfast and bakery": ["BREAKFAST", "MANAKISH", "ALLITAH"],
  Sweets: ["DESSERTS", "ARABIC ICE CREAM"],
  "Soft and hot drinks": [
    "WATER",
    "JUICES",
    "SOFT DRINKS",
    "HOT BEVERAGES",
    "MILKSHAKE",
  ],
  "Beer and spirits": ["BEER", "ARAK", "WHISKEY", "VODKA", "GIN"],
  Wine: ["LOCAL WHITE WINE", "LOCAL ROSE WINE", "LOCAL RED WINE", "PROSECCO"],
};
export function overview(sections: Category[]) {
  const placed = Object.values(headings).flat();
  return [
    ...Object.entries(headings).map(([heading, names]) => ({
      heading,
      sections: sections.filter((s) => names.includes(s.name)),
    })),
    {
      heading: "More",
      sections: sections.filter((s) => !placed.includes(s.name)),
    },
  ].filter((h) => h.sections.length);
}
