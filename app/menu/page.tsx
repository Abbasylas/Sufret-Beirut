import { Header, Footer } from "@/components/Common";
import { Schema } from "@/components/Schema";
import Menu from "./Menu";
import "./menu.css";
export const metadata = {
  title: "Menu",
  description:
    "Browse Sufret Beirut food, drinks and tobacco by section. Search ingredients, view listed allergens and switch between USD and Lebanese pounds.",
};
export default function Page() {
  return (
    <>
      <Schema menu />
      <Header page="menu" />
      <main id="content">
        <h1 className="sr-only">Sufret Beirut menu</h1>
        <Menu />
      </main>
      <Footer />
    </>
  );
}
