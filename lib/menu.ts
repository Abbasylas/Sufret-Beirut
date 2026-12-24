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
