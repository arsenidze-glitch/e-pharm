import {
  products,
  cats,
  brands,
  articles,
  info,
  titles,
  promos,
  subs,
} from "@/lib/data";
import { notFound } from "next/navigation";
import Pages from "@/components/pages";
type Props = { params: Promise<{ path: string[] }> };
function label([key, id, sub, ...rest]: string[]) {
  if (rest.length) return;
  if (!id)
    return Object.hasOwn(titles, key)
      ? titles[key]
      : Object.hasOwn(info, key)
        ? info[key][0]
        : undefined;
  if (!/^\d+$/.test(id)) return;
  const i = +id;
  if (key === "category" && cats[i])
    return sub === undefined ? cats[i] : subs(i)[+sub];
  if (sub) return;
  switch (key) {
    case "product":
      return products[i]?.name;
    case "brand":
      return brands[i];
    case "article":
      return articles[i]?.[0];
    case "promo":
      return promos[i];
    case "order":
      return `Замовлення №${i}`;
    case "search":
      return "Пошук";
  }
}
export async function generateMetadata({ params }: Props) {
  return { title: `${label((await params).path) || "404"} — e-pharm.com.ua` };
}
export default async function Page({ params }: Props) {
  const path = (await params).path;
  const title = label(path);
  if (!title) notFound();
  return <Pages key={path.join("/")} path={path} title={title} />;
}
