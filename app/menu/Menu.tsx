"use client";
import { useEffect, useRef, useState, useMemo, useLayoutEffect } from "react";
import { Icon, Wave } from "@/components/Icon";
import { labels } from "@/lib/site";
import {
  groups,
  allergens,
  price,
  title,
  slug,
  itemId,
  currentMenu,
  type Category,
  type Item,
} from "@/lib/menu";
function beirutMorning() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Beirut",
    }).format(new Date()),
  );
  return hour >= 6 && hour < 12;
}
function Row({
  item,
  section,
  ll,
}: {
  item: Item;
  section: Category;
  ll: boolean;
}) {
  const [name, portion] = title(item.name).split(/ (?=\()/);
  return (
    <li id={itemId(section, item)} className="dish" tabIndex={-1}>
      {item.image && (
        <img
          className="dish-image"
          src={item.image}
          width={108}
          height={108}
          loading="lazy"
          alt=""
        />
      )}
      <div className="flex items-baseline justify-between gap-3">
        <h3>
          {name}
          {portion && <span className="portion"> {portion}</span>}
        </h3>
        <bdi dir="ltr" className="price">
          {price(item, ll)}
        </bdi>
      </div>
      {item.description && <p>{item.description}</p>}
      {item.allergens.length > 0 && (
        <ul className="tags flex flex-wrap" aria-label="Listed allergens">
          {item.allergens.map((t) => (
            <li key={t}>
              <Icon name={t} size={16} />
              {t}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
function Exclusions({
  value,
  onChange,
}: {
  value: string[];
  onChange: (values: string[]) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<string[]>([]);
  return (
    <>
      <button
        className="filter flex items-center"
        aria-haspopup="dialog"
        aria-describedby="warning"
        onClick={() => {
          setDraft(value);
          modal.current?.showModal();
        }}
      >
        <Icon name="filter" size={18} />
        {labels.filter}
        {value.length > 0 ? " (" + value.length + ")" : ""}
      </button>
      <dialog
        aria-labelledby="filter-title"
        aria-describedby="filter-info"
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <form method="dialog" onSubmit={() => onChange(draft)}>
          <div className="flex items-center justify-between">
            <h2 id="filter-title">Exclude allergens</h2>
            <button
              type="button"
              aria-label="Close without applying"
              onClick={() => modal.current?.close()}
            >
              <Icon name="x" size={22} />
            </button>
          </div>
          <p id="filter-info">
            Hide items tagged with your selections. Other items may still
            contain these allergens. Please ask staff.
          </p>
          <div className="choices grid grid-cols-2">
            {allergens.map((t) => (
              <label key={t}>
                <input
                  type="checkbox"
                  value={t}
                  checked={draft.includes(t)}
                  onChange={(e) =>
                    setDraft(
                      e.currentTarget.checked
                        ? [...draft, t]
                        : draft.filter((a) => a !== t),
                    )
                  }
                />
                {t}
              </label>
            ))}
          </div>
          <div className="actions flex items-center justify-center">
            <button className="action primary">Apply filters</button>
            <button
              type="button"
              className="action"
              onClick={() => setDraft([])}
            >
              Clear all
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
function Rail({ sections }: { sections: Category[] }) {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLElement>(null);
  const selected = Math.min(active, sections.length - 1);
  useLayoutEffect(() => {
    const nodes = sections.map((s) => document.getElementById(slug(s.name))!);
    function update() {
      const y = (rail.current?.offsetHeight ?? 0) + 12;
      let next = 0;
      for (let i = 1; i < nodes.length; i++) {
        if (nodes[i].getBoundingClientRect().top > y) break;
        next = i;
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + innerHeight >=
          document.documentElement.scrollHeight - 2
      )
        next = nodes.length - 1;
      setActive(next);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);
  useLayoutEffect(() => {
    const strip = rail.current!;
    function align() {
      const current = strip.querySelector<HTMLElement>("[aria-current]")!;
      const outer = strip.getBoundingClientRect(),
        inner = current.getBoundingClientRect();
      strip.scrollLeft +=
        inner.left + inner.width / 2 - outer.left - outer.width / 2;
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [selected, sections]);
  return (
    <nav className="rail" aria-label="Menu sections" ref={rail}>
      {sections.map((s, i) => (
        <a
          href={"#" + slug(s.name)}
          key={s.name}
          aria-current={i === selected ? "location" : undefined}
          className={
            i === selected ? "selected" : i < selected ? "before" : "after"
          }
        >
          {i === selected - 1 && <Icon name="right" size={14} />}
          <span>{title(s.name)}</span>
          {i === selected + 1 && <Icon name="right" size={14} />}
        </a>
      ))}
    </nav>
  );
}
export default function Menu() {
  const [group, setGroup] = useState(0);
  const [ll, setLL] = useState(false);
  const [q, setQ] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const [morning, setMorning] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const term = q.trim().toLowerCase();
  const sections = useMemo(
    () =>
      groups[group].sections
        .map((s) => ({
          ...s,
          items: s.items.filter(
            (i) =>
              (!term ||
                (i.name + " " + i.description).toLowerCase().includes(term)) &&
              !excluded.some((x) => i.allergens.includes(x)),
          ),
        }))
        .filter((s) => s.items.length),
    [term, group, excluded],
  );
  const count = sections.reduce((sum, s) => sum + s.items.length, 0);
  useEffect(() => {
    const refresh = () => setMorning(beirutMorning());
    refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("hashchange", refresh);
    document.addEventListener("visibilitychange", refresh);
    try {
      setLL(sessionStorage.getItem("sufret:currency") === "LBP");
    } catch {}
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function currency(useLL: boolean) {
    setLL(useLL);
    try {
      sessionStorage.setItem("sufret:currency", useLL ? "LBP" : "USD");
    } catch {}
  }
  function resetHash() {
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
  }
  function clear() {
    setQ("");
    setExcluded([]);
    resetHash();
    search.current?.focus();
  }
  const breakfast = slug(groups[0].sections[9].name);
  const jump =
    morning &&
    group === 0 &&
    !term &&
    sections.some((s) => slug(s.name) === breakfast);
  return (
    <div className="menu-wrap">
      <div id="controls" className="toolbox">
        <div className="mode flex items-center justify-between">
          <div className="switch flex" role="group" aria-label="Menu group">
            {labels.groups.map((t, i) => (
              <button
                key={t}
                aria-pressed={group === i}
                onClick={() => {
                  setGroup(i);
                  resetHash();
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="Currency"
            className="money flex"
            dir="ltr"
          >
            {["USD", "LBP"].map((t, i) => (
              <button
                key={t}
                aria-pressed={ll === !!i}
                onClick={() => currency(!!i)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="tools flex items-center">
          <label className="searchbox flex items-center">
            <Icon name="search" />
            <input
              ref={search}
              type="search"
              value={q}
              placeholder={labels.search}
              aria-label="Search by name or ingredient in this group"
              onChange={(e) => {
                setQ(e.target.value);
                resetHash();
              }}
            />
          </label>
          <Exclusions
            value={excluded}
            onChange={(a) => {
              setExcluded(a);
              resetHash();
            }}
          />
        </div>
        <p id="warning">{labels.warning}</p>
      </div>
      {group > 0 && (
        <p className="adult">
          {group === 1 ? "Alcoholic drinks" : "Tobacco products"} are for adults
          only.
        </p>
      )}
      {jump && (
        <a className="jump" href={"#" + breakfast}>
          Jump to {title(groups[0].sections[9].name)}{" "}
          <Icon name="down" size={16} />
        </a>
      )}
      <div
        role="status"
        className={term || excluded.length ? "results" : "sr-only"}
      >
        {count === 0
          ? "No matching items"
          : count +
            " " +
            labels.groups[group].toLowerCase() +
            " " +
            (count === 1 ? "result" : "results")}
      </div>
      {(excluded.length > 0 || term) && (
        <button onClick={clear} className="reset">
          {excluded.length ? "Reset filters and search" : "Clear search"}
        </button>
      )}
      {excluded.length > 0 && (
        <p className="filtered">
          Only listed allergens are filtered. Please check with staff.
        </p>
      )}
      {sections.length > 0 && !term && group !== 2 && (
        <Rail sections={sections} />
      )}
      <div className="catalogue">
        {sections.map((s, i) => (
          <section
            className="menu-section"
            key={s.name}
            id={slug(s.name)}
            tabIndex={-1}
          >
            <h2 className={term || i > 0 ? "category" : "sr-only"}>
              {title(s.name)}
              <Wave />
            </h2>
            <ul className="rows grid md:grid-cols-2">
              {s.items.map((item) => (
                <Row key={item.name} item={item} section={s} ll={ll} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="return flex items-center justify-between">
        <a href="#controls">Back to menu</a>
        <a href={currentMenu}>
          Original menu <Icon name="up" size={16} />
        </a>
      </div>
    </div>
  );
}
