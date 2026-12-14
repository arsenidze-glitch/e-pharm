"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { List, Grid2x2, SlidersHorizontal } from "lucide-react";
import {
  articles,
  brands,
  cats,
  covers,
  ids,
  info,
  products,
  promos,
  search,
  subs,
  unique,
  Product,
} from "@/lib/data";
import { useShop, Modal } from "./store";
import { Basket, Account } from "./checkout";
import { Grid, Shelf, Buy, Actions } from "./cards";
import { Detail } from "./detail";
export default function Pages({
  path,
  title,
}: {
  path: string[];
  title: string;
}) {
  const [k, n, sub] = path,
    i = +n,
    { s } = useShop(),
    q = useSearchParams().get("q") || "";
  const category = k === "category" ? i : k === "promo" ? [1, 2, 4][i] : -1;
  let items =
    k === "search"
      ? search(q).map((p) => p.id)
      : k === "favorites" || k === "history"
        ? s[k]
        : k === "new"
          ? ids.slice(16).reverse()
          : k === "offers"
            ? ids.filter(
                (id) => products[id].cat === (products[s.history[0]]?.cat ?? 1),
              )
            : ids.filter((id) => {
                const p = products[id];
                return (
                  (category === -1 || p.cat === category) &&
                  (!sub || p.sub === title) &&
                  (!["sale", "promo"].includes(k) || p.off) &&
                  (k !== "brand" || brands[i] === p.brand)
                );
              });
  return (
    <>
      <div className="crumb">
        <Link href="/">Головна</Link> / <Link href="/catalog">Каталог</Link> /{" "}
        {sub && (
          <>
            <Link href={"/category/" + i}>{cats[i]}</Link> /{" "}
          </>
        )}
        {title}
      </div>
      {k !== "product" && (
        <h1>
          {title}
          {k === "search" && ` «${q}»`}
        </h1>
      )}
      {info[k] ? (
        <div className="box stack">
          {info[k].slice(1).map((t) =>
            t.includes("|") ? (
              <details key={t}>
                <summary>{t.split("|")[0]}</summary>
                {t.split("|")[1]}
              </details>
            ) : (
              <p key={t}>{t}</p>
            ),
          )}
          <Link
            className="link"
            href={
              k === "failed"
                ? "/cart"
                : k === "success"
                  ? "/orders"
                  : "/catalog"
            }
          >
            {k === "failed"
              ? "До кошика"
              : k === "success"
                ? "Мої замовлення"
                : "До каталогу"}
          </Link>
        </div>
      ) : k === "product" ? (
        <Detail id={i} />
      ) : k === "cart" ? (
        <Basket />
      ) : k === "compare" ? (
        <Compare />
      ) : [
          "account",
          "orders",
          "order",
          "bonus",
          "settings",
          "addresses",
        ].includes(k) ? (
        <Account page={k} id={i} />
      ) : k === "brands" ? (
        <div className="tiles">
          {brands.map((b, j) => (
            <Link key={j} href={"/brand/" + j}>
              {b}
            </Link>
          ))}
        </div>
      ) : k === "promos" || k === "blog" ? (
        <div className="stack">
          {promos.map((t, j) => (
            <Link
              key={j}
              className={"banner slide" + j}
              href={(k === "blog" ? "/article/" : "/promo/") + j}
            >
              <img src={`/${[0, 11, 5][j]}.webp`} alt="" />
              {k === "blog"
                ? articles[j][0]
                : t + " · до −" + [30, 10, 15][j] + "%"}
            </Link>
          ))}
        </div>
      ) : k === "article" ? (
        <>
          <article className="box stack">
            {articles[i].slice(1).map((t) => (
              <p key={t}>{t}</p>
            ))}
          </article>
          <Shelf
            title="За темою"
            url={"/promo/" + i}
            items={ids.filter((id) => products[id].cat === [1, 2, 4][i])}
          />
        </>
      ) : (
        <>
          {(k === "catalog" || (k === "category" && !sub)) && (
            <div className="tiles mb-5">
              {(k === "catalog" ? cats : subs(i)).map((t, j) => (
                <Link
                  key={j}
                  href={"/category/" + (k === "catalog" ? j : i + "/" + j)}
                >
                  <img
                    src={
                      "/" +
                      (k === "catalog"
                        ? covers[j]
                        : products.find((p) => p.sub === t)?.id) +
                      ".webp"
                    }
                    alt=""
                  />
                  {t}
                </Link>
              ))}
            </div>
          )}
          {k === "brand" && (
            <p>
              У каталозі {title}:{" "}
              {unique(items.map((id) => products[id].sub)).join(", ")}.
            </p>
          )}
          {items.length ? <Listing key={q} items={items} /> : <Empty />}
          <section>
            <h2>{title} на e-pharm</h2>
            <p>
              Порівнюйте ціни та наявність, зберігайте потрібні позиції в
              обраному. Уточнюйте склад, форму випуску та застереження за
              інструкцією виробника.
            </p>
          </section>
        </>
      )}
    </>
  );
}
export function Empty() {
  return (
    <>
      <div className="box">
        Тут поки немає товарів.{" "}
        <Link className="link" href="/catalog">
          Перейти до каталогу
        </Link>
      </div>
      <Shelf title="Популярні товари" url="/hits" items={ids} />
    </>
  );
}
function Compare() {
  const { s } = useShop(),
    [diff, set] = useState(false);
  if (!s.compare.length) return <Empty />;
  const ps = s.compare.map((i) => products[i]);
  return (
    <>
      <label>
        <input type="checkbox" onChange={(e) => set(e.target.checked)} /> Тільки
        відмінності
      </label>
      <div className="overflow-auto">
        <table>
          <tbody>
            <tr>
              <th>Товар</th>
              {ps.map((p) => (
                <td key={p.id}>
                  <Actions id={p.id} />
                  <Link href={"/product/" + p.id}>
                    {p.name}
                    <img className="h-32" src={`/${p.id}.webp`} alt="" />
                  </Link>
                  <Buy id={p.id} />
                </td>
              ))}
            </tr>
            {(
              ["brand", "price", "size", "rating", "stock", "sub"] as const
            ).map((key, i) =>
              diff && new Set(ps.map((p) => p[key])).size === 1 ? null : (
                <tr key={key}>
                  <th>
                    {
                      [
                        "Бренд",
                        "Ціна, ₴",
                        "Об’єм",
                        "Рейтинг",
                        "Наявність",
                        "Група",
                      ][i]
                    }
                  </th>
                  {ps.map((p) => (
                    <td key={p.id}>{p[key]}</td>
                  ))}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
function Listing({ items }: { items: number[] }) {
  const [sel, set] = useState<string[]>([]),
    [term, type] = useState(""),
    [min, low] = useState(""),
    [max, high] = useState(""),
    [sort, order] = useState(""),
    [list, view] = useState(false),
    [page, go] = useState(0),
    [limit, more] = useState(8),
    [drawer, open] = useState(false);
  const ps = items.map((i) => products[i]);
  const fields = ["brand", "sub", "stock"] as const;
  const groups = fields.map((key) => unique(ps.map((p) => p[key])));
  const flags = ["Акційні", "Рейтинг від 4.9"];
  function match(p: Product, t: string) {
    return t === flags[0]
      ? p.off > 0
      : t === flags[1]
        ? p.rating >= 4.9
        : fields.some((f) => p[f] === t);
  }
  const found = ps
    .filter(
      (p) =>
        p.price >= +min &&
        (!max || p.price <= +max) &&
        [...groups, ...flags.map((f) => [f])].every(
          (g) =>
            !g.some((t) => sel.includes(t)) ||
            g.some((t) => sel.includes(t) && match(p, t)),
        ),
    )
    .sort((a, b) =>
      sort === "asc"
        ? a.price - b.price
        : sort === "desc"
          ? b.price - a.price
          : sort === "rating"
            ? b.rating - a.rating
            : 0,
    );
  function toggle(t: string) {
    set(sel.includes(t) ? sel.filter((a) => a !== t) : [...sel, t]);
    go(0);
  }
  function reset() {
    set([]);
    low("");
    high("");
    type("");
    go(0);
  }
  const filters = (
    <div className="stack">
      <b>Ціна, ₴</b>
      <div className="flex gap-2">
        <input
          type="number"
          aria-label="Мінімум"
          min="0"
          placeholder="Від"
          value={min}
          onChange={(e) => {
            low(e.target.value);
            go(0);
          }}
        />
        <input
          type="number"
          min="0"
          aria-label="Максимум"
          placeholder="До"
          value={max}
          onChange={(e) => {
            high(e.target.value);
            go(0);
          }}
        />
      </div>
      {[...groups, flags].map((g, j) => (
        <details open key={j}>
          <summary>
            {["Бренд", "Група товарів", "Наявність", "Інші фільтри"][j]}
          </summary>
          {!j && g.length > 6 && (
            <input
              aria-label="Пошук бренду"
              placeholder="Знайти бренд"
              value={term}
              onChange={(e) => type(e.target.value)}
            />
          )}
          {g
            .filter((t) => j || t.toLowerCase().includes(term.toLowerCase()))
            .map((t) => (
              <label key={t}>
                <input
                  type="checkbox"
                  checked={sel.includes(t)}
                  onChange={() => toggle(t)}
                />{" "}
                {t} ({ps.filter((p) => match(p, t)).length})
              </label>
            ))}
        </details>
      ))}
      <button className="link" onClick={reset}>
        Скинути фільтри
      </button>
    </div>
  );
  return (
    <div className="listing">
      <aside className="box">{filters}</aside>
      <div className="min-w-0">
        <div className="row flex-wrap mb-3">
          <b>{found.length} товарів</b>
          <button
            className="lg:hidden"
            aria-label="Фільтри"
            onClick={() => open(true)}
          >
            <SlidersHorizontal />
          </button>
          <select
            className="ml-auto"
            aria-label="Сортування"
            onChange={(e) => {
              order(e.target.value);
              go(0);
            }}
          >
            <option value="">За популярністю</option>
            <option value="asc">Спочатку дешевші</option>
            <option value="desc">Спочатку дорожчі</option>
            <option value="rating">За рейтингом</option>
          </select>
          <button aria-label="Плитка" onClick={() => view(false)}>
            <Grid2x2 />
          </button>
          <button aria-label="Список" onClick={() => view(true)}>
            <List />
          </button>
        </div>
        {unique([...flags, ...sel]).map((t) => (
          <button
            key={t}
            className="chip"
            aria-pressed={sel.includes(t)}
            onClick={() => toggle(t)}
          >
            {t}
            {sel.includes(t) && " ×"}
          </button>
        ))}
        {(min || max) && (
          <button className="chip" onClick={reset}>
            {min || 0} – {max || "∞"} ₴ ×
          </button>
        )}
        <Grid
          list={list}
          items={found.slice(page * 8, page * 8 + limit).map((p) => p.id)}
        />
        {!found.length && (
          <button className="link" onClick={reset}>
            Нічого не знайдено · Скинути фільтри
          </button>
        )}
        {page * 8 + limit < found.length && (
          <button className="btn my-5" onClick={() => more(limit + 8)}>
            Показати ще
          </button>
        )}
        {found.length > 8 &&
          Array.from({ length: Math.ceil(found.length / 8) }, (_, i) => (
            <button
              className="chip"
              aria-pressed={i === page}
              key={i}
              onClick={() => {
                more(8);
                go(i);
                window.scrollTo(0, 0);
              }}
            >
              {i + 1}
            </button>
          ))}
      </div>
      {drawer && (
        <Modal side close={() => open(false)}>
          {filters}
          <button className="btn" onClick={() => open(false)}>
            Показати ({found.length})
          </button>
        </Modal>
      )}
    </div>
  );
}
