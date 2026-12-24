export const site = {
  name: "Sufret Beirut",
  arabic: "سُفرة بيروت",
  origin:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://sufret-beirut-sunrise.sleek-ape-4609.chatgpt.site",
  phone: "+961 3 140 184",
  instagram: "https://www.instagram.com/sufretbeirut/",
  lat: 33.9025147,
  lng: 35.4980136,
  photo: "/photos/hero-mezze-spread-REFERENCE.jpg",
  logo: "/photos/logo-instagram.jpg",
};
export const tel = "tel:" + site.phone.replaceAll(" ", "");
export const position = site.lat + "," + site.lng;
export const directions =
  "https://www.google.com/maps/dir/?api=1&destination=" + position;
export const ui = {
  en: {
    menu: "Menu",
    visit: "Visit",
    home: "Home",
    groups: ["Food", "Drinks", "Tobacco"],
    search: "Search menu",
    filter: "Allergens",
    sections: "All sections",
    gluten: "Avoid gluten",
    glutenNote:
      "Dishes listed with gluten are hidden. Shared fryers and surfaces are not covered. Tell staff if you have coeliac disease.",
    diabetes: "Diabetes",
    diabetesNote:
      "Hides sweets, sugary drinks, alcohol, molasses and dishes built around bread, rice, grains or potatoes. Carbs are not measured, and beans still count. Ask staff about portions.",
    allergenNote:
      "Only listed allergens are filtered. Please check with staff.",
    unrecorded: "No allergens recorded. Ask staff.",
    warning: "Allergen information may be incomplete. Ask staff.",
  },
  ar: null, // TODO: approved Arabic copy, item names and descriptions
};
export const locale: keyof typeof ui = "en";
export function direction(lang: keyof typeof ui) {
  return lang === "ar" ? "rtl" : "ltr";
}
export const labels = ui[locale] ?? ui.en;
