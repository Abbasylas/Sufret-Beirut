import type { Metadata, Viewport } from "next";
import { site, locale, direction } from "@/lib/site";
import "./globals.css";
export const viewport: Viewport = { themeColor: "#F7F1EA" };
export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    default: "Sufret Beirut | Lebanese restaurant at Zaitunay Bay",
    template: "%s | Sufret Beirut",
  },
  description:
    "Explore the Lebanese menu, plan your visit and reserve a table at Sufret Beirut on the waterfront at Zaitunay Bay, Beirut.",
  icons: { icon: site.logo },
  openGraph: {
    title: site.name,
    description:
      "A table to share, by the sea. Explore the menu at Zaitunay Bay, Beirut.",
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
        {children}
      </body>
    </html>
  );
}
