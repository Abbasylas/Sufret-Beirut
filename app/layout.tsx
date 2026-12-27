import type { Metadata, Viewport } from "next";
import { site, locale, direction } from "@/lib/site";
import "./globals.css";
export const viewport: Viewport = { themeColor: "#F7F1EA" };
export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    default: "Sufret Beirut (design concept, not the official site)",
    template: "%s | Sufret Beirut (design concept)",
  },
  description:
    "A design concept by Abbas Al Shab, not the official website. Explore the Lebanese menu, plan your visit and reserve a table at Sufret Beirut on the waterfront at Zaitunay Bay, Beirut.",
  robots: { index: false, follow: false },
  icons: { icon: site.logo },
  openGraph: {
    title: `${site.name} (design concept, not the official site)`,
    description:
      "A design concept by Abbas Al Shab, not the official website. Explore the menu at Zaitunay Bay, Beirut.",
    type: "website",
    images: [site.logo],
  },
};
// Evaluate before paint. Never leave a guest facing a loading screen when storage or JS is unavailable.
const startup = `(()=>{try{
 const root=document.documentElement,key="sufret:morning";
 if(location.pathname!=="/"||location.hash||sessionStorage.getItem(key)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 sessionStorage.setItem(key,"seen");
 root.dataset.sunrise="on";
 function done(){delete root.dataset.sunrise}
 document.addEventListener("animationend",e=>{if(e.animationName==="signature")done()});
 for(const event of ["pointerdown","keydown","wheel","touchstart","pagehide"])window.addEventListener(event,done,{once:true,passive:true});
 setTimeout(done,3600);
}catch{}})()`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/Inter_400Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/Fraunces_400Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: startup }} />
      </head>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <p role="note" style={{ margin: 0, padding: "10px 16px", background: "#1b1b1b", color: "#fff", font: "500 14px/1.45 system-ui, sans-serif", textAlign: "center" }}>
          Design concept by Abbas Al Shab. Not the official Sufret Beirut website.
          Prices, hours and details may be wrong.
        </p>
        {children}
      </body>
    </html>
  );
}
