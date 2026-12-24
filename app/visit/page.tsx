import { Header } from "@/components/Common";
import { Harbour } from "@/components/Harbour";
import { Icon } from "@/components/Icon";
import { Schema } from "@/components/Schema";
import { site, position, directions, tel } from "@/lib/site";
export const metadata = {
  title: "Visit Zaitunay Bay",
  description:
    "Get directions to Sufret Beirut at Zaitunay Bay, Beirut, Lebanon. Open daily from 8 AM to midnight. Call to reserve a table.",
};
export default function Visit() {
  return (
    <>
      <Schema />
      <Header page="visit" />
      <main id="content" className="visit">
        <h1>
          Meet us <em>at the bay.</em>
        </h1>
        <Harbour />
        <div className="address">
          <div>
            <h2>Zaitunay Bay</h2>
            <p>Beirut, Lebanon</p>
            <a className="action" href={directions}>
              Get directions <Icon name="up" size={17} />
            </a>
          </div>
          <div>
            <p>Open daily</p>
            <h2>8:00 AM to midnight</h2>
          </div>
          <div>
            <p>Call to reserve</p>
            <a className="number" href={tel}>
              <Icon name="phone" size={20} /> <bdi dir="ltr">{site.phone}</bdi>
            </a>
          </div>
        </div>
        <iframe
          title="Map of Sufret Beirut, Zaitunay Bay (Zaitouna Bay)"
          loading="lazy"
          src={
            "https://maps.google.com/maps?q=" + position + "&z=17&output=embed"
          }
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </main>
    </>
  );
}
