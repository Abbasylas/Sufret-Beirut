// Vercel supplies its own production address. Set NEXT_PUBLIC_SITE_URL for any other host.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const site = {
  name: "Sufret Beirut",
  arabic: "سُفرة بيروت",
  origin:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercel ? "https://" + vercel : "https://sufret-beirut.vercel.app"),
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
