import source from "@/data/diet.json";
import { groups, itemId, type Category, type Item } from "./menu";
// Reviewed by hand from the printed names and descriptions, never from recipes.
// "diabetes" is an allow-list, so a new dish stays hidden until it is reviewed.
const glutenNotTagged = new Set(source.gluten_not_tagged);
const diabetes = new Set(source.diabetes);
const known = new Set(
  groups.flatMap((g) =>
    g.sections.flatMap((s) => s.items.map((i) => itemId(s, i))),
  ),
);
for (const id of [...glutenNotTagged, ...diabetes])
  if (!known.has(id)) throw new Error("Check diet.json, unknown item " + id);

export const GLUTEN = "Gluten";
export function contains(section: Category, item: Item, allergen: string) {
  return (
    item.allergens.includes(allergen) ||
    (allergen === GLUTEN && glutenNotTagged.has(itemId(section, item)))
  );
}
export const suitsDiabetes = (section: Category, item: Item) =>
  diabetes.has(itemId(section, item));
// An empty allergen list means "not recorded", except for plain water.
export const unrecorded = (section: Category, item: Item) =>
  item.allergens.length === 0 && section.name !== "WATER";
