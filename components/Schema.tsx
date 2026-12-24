import { groups } from "@/lib/menu";
import { site, tel } from "@/lib/site";
export function Schema({ menu = false }: { menu?: boolean }) {
  const url = site.origin + "/menu/";
  const restaurant = {
    "@type": "Restaurant",
    "@id": site.origin + "/#restaurant",
    name: site.name,
    alternateName: site.arabic,
    url: site.origin,
    telephone: tel.slice(4),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Zaitunay Bay",
      addressLocality: "Beirut",
      addressCountry: "LB",
    },
    geo: { "@type": "GeoCoordinates", latitude: site.lat, longitude: site.lng },
    servesCuisine: "Lebanese",
    openingHours: "Mo-Su 08:00-00:00",
    sameAs: [site.instagram],
    hasMenu: { "@id": url },
  };
  const catalogue = {
    "@type": "Menu",
    "@id": url,
    url,
    name: site.name + " menu",
    hasMenuSection: groups.map((group) => ({
      "@type": "MenuSection",
      name: group.group,
      hasMenuSection: group.sections.map((s) => ({
        "@type": "MenuSection",
        name: s.name,
        hasMenuItem: s.items.map((i) => ({
          "@type": "MenuItem",
          name: i.name,
          description: i.description || undefined,
          offers: {
            "@type": "Offer",
            price: i.price_usd,
            priceCurrency: "USD",
          },
        })),
      })),
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": menu ? [restaurant, catalogue] : [restaurant],
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
