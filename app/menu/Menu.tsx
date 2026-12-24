"use client";
import {
  useEffect,
  useRef,
  useState,
  useMemo,
  useLayoutEffect,
  type MouseEvent,
  type RefObject,
} from "react";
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
  overview,
  GLUTEN,
  unrecorded,
  type Category,
  type Item,
} from "@/lib/menu";
import { glideTo, isGliding, stopGlide } from "./glide";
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
// Full-screen dialogs have blank space of their own, so compare positions.
function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  if (
    e.target === e.currentTarget &&
    (e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom)
  )
    e.currentTarget.close();
}
const groupOf = (id: string) =>
  groups.findIndex((g) =>
    g.sections.some(
      (s) => slug(s.name) === id || s.items.some((i) => itemId(s, i) === id),
    ),
  );
const matches = (item: Item, term: string) =>
  (item.name + " " + item.description).toLowerCase().includes(term);
function Row({
  item,
  section,
  ll,
  ask,
}: {
  item: Item;
  section: Category;
  ll: boolean;
  ask: boolean;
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
      {ask && <p className="ask">{labels.unrecorded}</p>}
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
  // Gluten has its own button beside this one.
  const others = value.filter((a) => a !== GLUTEN).length;
  return (
    <>
      <button
        className={"chip" + (others ? " on" : "")}
        aria-haspopup="dialog"
        aria-describedby="warning"
        onClick={() => {
          setDraft(value);
          modal.current?.showModal();
        }}
      >
        <Icon name="filter" size={16} />
        {labels.filter}
        {others > 0 ? " (" + others + ")" : ""}
      </button>
      <dialog
        aria-labelledby="filter-title"
        aria-describedby="filter-info"
        ref={modal}
        onClick={closeOnBackdrop}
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
function Groups({
  value,
  onChange,
}: {
  value: number;
  onChange: (group: number) => void;
}) {
  return (
    <div className="switch flex" role="group" aria-label="Menu group">
      {labels.groups.map((t, i) => (
        <button
          type="button"
          key={t}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
function Rail({
  sections,
  target,
  onJump,
  onOverview,
}: {
  sections: Category[];
  target: RefObject<string>;
  onJump: (e: MouseEvent, id: string) => void;
  onOverview: () => void;
}) {
  const [overflow, setOverflow] = useState({ start: false, end: false });
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const selected = Math.min(active, sections.length - 1);
  useLayoutEffect(() => {
    const nodes = sections.map((s) => document.getElementById(slug(s.name))!);
    function update() {
      // Light up the chosen tab at once, not every tab along the way.
      if (isGliding()) {
        const chosen = sections.findIndex(
          (s) => slug(s.name) === target.current,
        );
        if (chosen >= 0) setActive(chosen);
        return;
      }
      const y = (rail.current?.offsetHeight ?? 0) + 24;
      const tops = nodes.map((n) => n.getBoundingClientRect().top);
      let next = 0;
      while (next + 1 < tops.length && tops[next + 1] <= y) next++;
      // The last sections cannot reach the bar. Show the one that was chosen,
      // or the final one when the guest scrolled here.
      if (
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2
      ) {
        const chosen = sections.findIndex(
          (s) => slug(s.name) === target.current,
        );
        if (chosen > next) next = chosen;
        else if (chosen < 0 && window.scrollY > 0) next = nodes.length - 1;
      } else target.current = "";
      setActive(next);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, [sections, target]);
  // Keep the current tab in view without moving the page.
  function align(behavior: ScrollBehavior) {
    const box = strip.current!;
    const outer = box.getBoundingClientRect(),
      inner = box
        .querySelector<HTMLElement>("[aria-current]")!
        .getBoundingClientRect();
    box.scrollBy({
      left: inner.left + inner.width / 2 - outer.left - outer.width / 2,
      behavior,
    });
  }
  useLayoutEffect(() => {
    align(isGliding() ? "smooth" : "auto");
  }, [selected]);
  useLayoutEffect(() => {
    align("auto");
    let width = strip.current!.clientWidth;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.target.clientWidth;
      if (next !== width) align("auto");
      width = next;
    });
    observer.observe(strip.current!);
    return () => observer.disconnect();
  }, [sections]);
  useLayoutEffect(() => {
    const box = strip.current!;
    function measure() {
      // scrollLeft is negative in right-to-left layouts.
      const x = Math.abs(box.scrollLeft);
      const start = x > 1,
        end = x + box.clientWidth < box.scrollWidth - 1;
      setOverflow((o) =>
        o.start === start && o.end === end ? o : { start, end },
      );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    box.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", measure);
    };
  }, [sections]);
  function page(step: number) {
    const box = strip.current!;
    const flip = getComputedStyle(box).direction === "rtl" ? -1 : 1;
    box.scrollBy({ left: step * flip * box.clientWidth * 0.7 });
  }
  return (
    <nav className="rail" aria-label="Menu sections" ref={rail}>
      <button
        className="overview-open"
        aria-haspopup="dialog"
        onClick={onOverview}
      >
        <Icon name="list" size={18} />
        {labels.sections}
      </button>
      <div className="strip" ref={strip}>
        {sections.map((s, i) => (
          <a
            href={"#" + slug(s.name)}
            key={s.name}
            aria-current={i === selected ? "location" : undefined}
            className={i === selected ? "selected" : undefined}
            onClick={(e) => onJump(e, slug(s.name))}
          >
            {title(s.name)}
          </a>
        ))}
      </div>
      {/* For a mouse, which cannot swipe. Keyboards reach the tabs directly. */}
      {(overflow.start || overflow.end) && (
        <div className="pager" aria-hidden="true">
          <button
            tabIndex={-1}
            className="back"
            disabled={!overflow.start}
            onClick={() => page(-1)}
          >
            <Icon name="right" size={18} />
          </button>
          <button
            tabIndex={-1}
            disabled={!overflow.end}
            onClick={() => page(1)}
          >
            <Icon name="right" size={18} />
          </button>
        </div>
      )}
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
  const map = useRef<HTMLDialogElement>(null);
  const catalogue = useRef<HTMLDivElement>(null);
  const target = useRef("");
  const pending = useRef("");
  // Tobacco is not food, so allergen filters pause there.
  const dietary = group !== 2;
  const filtering = dietary && excluded.length > 0;
  const term = q.trim().toLowerCase();
  const sections = useMemo(
    () =>
      groups[group].sections
        .map((s) => ({
          ...s,
          items: s.items.filter(
            (i) =>
              (!term || matches(i, term)) &&
              (!dietary || !excluded.some((x) => i.allergens.includes(x))),
          ),
        }))
        .filter((s) => s.items.length),
    [term, group, dietary, excluded],
  );
  const elsewhere = term
    ? groups
        .map((g, i) => ({
          i,
          n: g.sections
            .flatMap((s) => s.items)
            .filter(
              (x) =>
                matches(x, term) &&
                (i === 2 || !excluded.some((a) => x.allergens.includes(a))),
            ).length,
        }))
        .filter((g) => g.i !== group && g.n)
    : [];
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
  function changeGroup(next: number) {
    setGroup(next);
    resetHash();
  }
  // Replace the address instead of adding to it, so Back leaves the menu.
  function go(id: string) {
    target.current = id;
    location.replace("#" + id);
  }
  function jumpTo(e: MouseEvent, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    map.current?.close();
    target.current = id;
    glideTo(document.getElementById(id)!, catalogue.current!, () => go(id));
  }
  // Searching, filtering or switching group ends a glide in progress.
  useLayoutEffect(() => stopGlide, [sections]);
  // Links can point into any group. Open the right one before scrolling.
  useEffect(() => {
    function follow() {
      const id = location.hash.slice(1);
      const next = groupOf(id);
      if (next < 0 || document.getElementById(id)) return;
      pending.current = id;
      setQ("");
      setExcluded([]);
      setGroup(next);
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  useLayoutEffect(() => {
    if (!pending.current || !document.getElementById(pending.current)) return;
    go(pending.current);
    pending.current = "";
  }, [sections]);
  // A new group starts at its first section, not halfway down.
  const lastGroup = useRef(group);
  useLayoutEffect(() => {
    if (lastGroup.current === group) return;
    lastGroup.current = group;
    if (location.hash) return;
    const top = catalogue.current!.getBoundingClientRect().top;
    if (top < 0) document.getElementById("controls")!.scrollIntoView();
  }, [group]);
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
          <Groups value={group} onChange={changeGroup} />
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
        {dietary && (
          <>
            <div
              className="chips flex flex-wrap"
              role="group"
              aria-label="Dietary filters"
            >
              <button
                className="chip"
                aria-pressed={excluded.includes(GLUTEN)}
                onClick={() => {
                  setExcluded(
                    excluded.includes(GLUTEN)
                      ? excluded.filter((a) => a !== GLUTEN)
                      : [...excluded, GLUTEN],
                  );
                  resetHash();
                }}
              >
                {labels.gluten}
              </button>
              <Exclusions
                value={excluded}
                onChange={(a) => {
                  setExcluded(a);
                  resetHash();
                }}
              />
            </div>
            <p id="warning">{labels.warning}</p>
          </>
        )}
      </div>
      {group > 0 && (
        <p className="adult">
          {group === 1 ? "Alcoholic drinks" : "Tobacco products"} are for adults
          only.
        </p>
      )}
      {jump && (
        <a
          className="jump"
          href={"#" + breakfast}
          onClick={(e) => jumpTo(e, breakfast)}
        >
          Jump to {title(groups[0].sections[9].name)}{" "}
          <Icon name="down" size={16} />
        </a>
      )}
      <div className={term || filtering ? "summary" : "sr-only"}>
        <div className="flex items-center justify-between">
          <div role="status">
            {count === 0
              ? "No matching items"
              : count +
                " " +
                labels.groups[group].toLowerCase() +
                " " +
                (count === 1 ? "result" : "results")}
          </div>
          {(filtering || term) && (
            <button onClick={clear} className="reset">
              {filtering ? "Reset filters and search" : "Clear search"}
            </button>
          )}
        </div>
        {elsewhere.map((g) => (
          <button
            key={g.i}
            className="elsewhere"
            onClick={() => changeGroup(g.i)}
          >
            {g.n} more in {labels.groups[g.i]} <Icon name="right" size={14} />
          </button>
        ))}
        {filtering && excluded.includes(GLUTEN) && <p>{labels.glutenNote}</p>}
        {filtering && excluded.some((a) => a !== GLUTEN) && (
          <p>{labels.allergenNote}</p>
        )}
      </div>
      {sections.length > 0 && !term && group !== 2 && (
        <Rail
          sections={sections}
          target={target}
          onJump={jumpTo}
          onOverview={() => map.current?.showModal()}
        />
      )}
      <dialog
        className="overview"
        ref={map}
        aria-labelledby="overview-title"
        onClick={closeOnBackdrop}
      >
        <div className="overview-body">
          <div className="flex items-center justify-between">
            <h2 id="overview-title">{labels.sections}</h2>
            <button
              type="button"
              aria-label="Close sections"
              onClick={() => map.current?.close()}
            >
              <Icon name="x" size={22} />
            </button>
          </div>
          <Groups value={group} onChange={changeGroup} />
          {sections.length === 0 && <p>No matching items</p>}
          {overview(sections).map((h) => (
            <div key={h.heading} className="cluster">
              <h3>{h.heading}</h3>
              <ul>
                {h.sections.map((s) => (
                  <li key={s.name}>
                    <a
                      href={"#" + slug(s.name)}
                      onClick={(e) => jumpTo(e, slug(s.name))}
                    >
                      {title(s.name)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </dialog>
      <div className="catalogue" ref={catalogue}>
        {sections.map((s) => {
          const asks = s.items.filter((i) => filtering && unrecorded(s, i));
          const all = asks.length === s.items.length;
          return (
            <section
              className="menu-section"
              key={s.name}
              id={slug(s.name)}
              tabIndex={-1}
            >
              <h2 className="category">
                {title(s.name)}
                <Wave />
              </h2>
              {all && <p className="ask">{labels.unrecorded}</p>}
              <ul className="rows grid md:grid-cols-2">
                {s.items.map((item) => (
                  <Row
                    key={item.name}
                    item={item}
                    section={s}
                    ll={ll}
                    ask={!all && asks.includes(item)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="return flex items-center justify-between">
        <a href="#controls" onClick={(e) => jumpTo(e, "controls")}>
          Back to menu
        </a>
        <a href={currentMenu}>
          Original menu <Icon name="up" size={16} />
        </a>
      </div>
    </div>
  );
}
