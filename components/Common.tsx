import Image from "next/image";
import { site, labels } from "@/lib/site";
import { Icon } from "./Icon";
export function Header({ page }: { page: "home" | "visit" | "menu" }) {
  return (
    <header className="mast flex items-center justify-between">
      <a className="brand" href="/" aria-label={site.name + " home"}>
        {site.name}
      </a>
      <nav aria-label="Main" className="flex items-center">
        {(["home", "menu", "visit"] as const).map((p) => (
          <a
            key={p}
            className={p === "home" ? "home-link" : ""}
            aria-current={page === p ? "page" : undefined}
            href={p === "home" ? "/" : "/" + p + "/"}
          >
            {labels[p]}
          </a>
        ))}
        <a aria-label="Sufret Beirut on Instagram" href={site.instagram}>
          <Icon name="instagram" size={20} />
        </a>
      </nav>
    </header>
  );
}
export function Logo({ intro = false }: { intro?: boolean }) {
  return (
    <Image
      className={intro ? "logo intro-logo" : "logo"}
      alt={intro ? "" : site.name + " • " + site.arabic}
      src={site.logo}
      width={intro ? 146 : 88}
      height={intro ? 146 : 88}
      decoding={intro ? "sync" : "async"}
      fetchPriority={intro ? "high" : "auto"}
      loading={intro ? "eager" : "lazy"}
      aria-hidden={intro || undefined}
    />
  );
}
export function Footer() {
  return (
    <footer className="foot flex items-center justify-center">
      <a href="/">
        <Logo />
      </a>
      <span>Zaitunay Bay, Beirut</span>
      <a className="action" href="/visit/">
        Visit us <Icon name="arrow" />
      </a>
    </footer>
  );
}
