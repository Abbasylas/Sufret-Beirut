import Image from "next/image";
import { Footer, Logo, Header } from "@/components/Common";
import { Schema } from "@/components/Schema";
import { Harbour } from "@/components/Harbour";
import { Icon, Wave } from "@/components/Icon";
import { site, tel } from "@/lib/site";
import { groups, title, itemId, slug } from "@/lib/menu";
// Only references into the captured JSON. No duplicated item fields.
const picks = [
  [3, 0],
  [2, 0],
  [9, 0],
  [5, 3],
  [6, 0],
].map(([i, j]) => {
  const section = groups[0].sections[i];
  return { section, item: section.items[j] };
});
const tray = picks[2];
export default function Home() {
  return (
    <>
      <Schema />
      <div className="landing">
        <Header page="home" />
        <main id="content" className="hero">
          <div className="welcome">
            <div className="place flex items-center justify-center">
              <Wave />
              Zaitunay Bay, Beirut
              <Wave />
            </div>
            <h1>
              A table to share,
              <br />
              <em>by the sea.</em>
            </h1>
            <div className="actions flex items-center justify-center">
              <a href="/menu/" className="primary action">
                View menu <Icon name="arrow" size={21} />
              </a>
              <a href={tel} className="action">
                <Icon name="phone" size={18} /> Reserve
              </a>
            </div>
          </div>
          <Image
            className="mezze"
            src={site.photo}
            alt="Sufret Beirut — سُفرة بيروت — shared mezze plates"
            width={541}
            height={374}
            loading="eager"
            fetchPriority="high"
          />
        </main>
        <Logo intro />
        <Harbour />
      </div>
      <section className="story">
        <h2>
          Room for <em>one more.</em>
        </h2>
        <p>
          In Beirut, we make room by moving the plates a little closer together.
          Then we pass the food around and settle in for a long conversation.
        </p>
      </section>
      <div className="spread grid lg:grid-cols-2">
        <section className="features">
          <h2>To share</h2>
          {picks.map(({ section, item }) => (
            <a
              key={itemId(section, item)}
              href={"/menu/#" + itemId(section, item)}
            >
              {title(item.name)} <Icon name="up" size={17} />
            </a>
          ))}
        </section>
        <section className="breakfast">
          <h2>Breakfast for two</h2>
          <p>{tray.item.description}</p>
          <a className="action" href={"/menu/#" + slug(tray.section.name)}>
            Breakfast menu <Icon name="arrow" />
          </a>
        </section>
      </div>
      <Footer />
    </>
  );
}
