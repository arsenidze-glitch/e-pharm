"use client";
import Link from "next/link";
import {
  MapPin,
  ChevronDown,
  Phone,
  UserRound,
  Heart,
  Scale,
  ShoppingCart,
  LayoutGrid,
  Search,
  Pill,
  Leaf,
  Sparkles,
  Baby,
  HeartPulse,
  Droplets,
  BadgePercent,
  House,
  X,
  ChevronRight,
} from "lucide-react";
import {
  cats,
  subs,
  brands,
  info,
  money,
  search,
  unique,
  titles,
} from "@/lib/data";
import { useShop } from "./store";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
const icons = [Pill, Leaf, Sparkles, Baby, HeartPulse, Droplets];
function Logo() {
  return (
    <Link href="/" className="logo">
      <img src="/mark.svg" alt="" />
      apteo<span>.com.ua</span>
    </Link>
  );
}
export function CategoryMenu() {
  return (
    <nav className="categories" aria-label="Категорії товарів">
      <div className="wrap">
        <Link href="/promos">
          <BadgePercent />
          Акції
          <ChevronRight />
        </Link>
        {cats.map((c, i) => {
          const Icon = icons[i];
          return (
            <Link key={c} href={"/category/" + i}>
              <Icon />
              {c}
              <ChevronRight />
            </Link>
          );
        })}
        <Link href="/brands">
          <LayoutGrid />
          Бренди
          <ChevronRight />
        </Link>
      </div>
    </nav>
  );
}
export function Header() {
  const { s, patch, count, total, open } = useShop(),
    [mode, show] = useState(""),
    [q, set] = useState(""),
    [cat, pick] = useState(0),
    router = useRouter(),
    path = usePathname();
  useEffect(() => {
    show("");
    set("");
  }, [path]);
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") show("");
    }
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  function go(text: string) {
    show("");
    set("");
    if (text.trim())
      patch({ queries: unique([text, ...s.queries]).slice(0, 5) });
    router.push("/search?q=" + encodeURIComponent(text.trim()));
  }
  const found = search(q);
  const catalog = () => show(mode === "menu" ? "" : "menu");
  const cart = (
    <button
      onClick={() => {
        show("");
        open("cart");
      }}
      aria-label="Кошик"
    >
      <i>
        <ShoppingCart />
        <em>{count}</em>
      </i>
      <strong>{money(total)}</strong>
    </button>
  );
  return (
    <>
      <div className="wrap top">
        <button onClick={() => open("city")}>
          <MapPin />
          {s.city}
          <ChevronDown size={14} />
        </button>
        {["about", "delivery", "returns", "blog", "contacts"].map((k) => (
          <Link key={k} href={"/" + k}>
            {info[k]?.[0] || titles[k]}
          </Link>
        ))}
        <a href="tel:0800300103" className="ml-auto">
          <Phone />0 800 300 103
        </a>
        <Link href="/account">
          <UserRound />
          Мій кабінет
        </Link>
      </div>
      {mode && (
        <button
          aria-label="Закрити меню"
          className="backdrop"
          onClick={() => show("")}
        />
      )}
      <header
        onClick={(e) => {
          if ((e.target as Element).closest("a")) show("");
        }}
      >
        <div className="wrap bar">
          <Logo />
          <button className="btn pink catalog" onClick={catalog}>
            {mode === "menu" ? <X /> : <LayoutGrid />}Каталог товарів
            <ChevronDown size={17} />
          </button>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(q);
            }}
          >
            <Search />
            <input
              type="search"
              aria-label="Пошук"
              placeholder="Пошук ліків, товарів та брендів"
              value={q}
              onChange={(e) => {
                set(e.target.value);
                show("search");
              }}
              onFocus={() => show("search")}
              onClick={() => show("search")}
            />
            <button>Знайти</button>
            {mode === "search" && (
              <div className="drop stack">
                {!q ? (
                  <>
                    {s.queries.length > 0 && (
                      <>
                        <b>Історія пошуку</b>
                        <div>
                          {s.queries.map((t) => (
                            <button
                              type="button"
                              className="chip"
                              key={t}
                              onClick={() => go(t)}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    <b>Популярні запити</b>
                    <div>
                      {[
                        "Омега-3",
                        "Магній",
                        "Нурофєн",
                        "Solgar",
                        "Тонометр",
                      ].map((t) => (
                        <button
                          type="button"
                          className="chip"
                          key={t}
                          onClick={() => go(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div>
                    {cats.map(
                      (c, i) =>
                        c.toLowerCase().includes(q.toLowerCase()) && (
                          <Link
                            className="chip"
                            key={i}
                            href={"/category/" + i}
                          >
                            {c}
                          </Link>
                        ),
                    )}
                    {brands.map(
                      (b, i) =>
                        b.toLowerCase().includes(q.toLowerCase()) && (
                          <Link className="chip" key={b} href={"/brand/" + i}>
                            {b}
                          </Link>
                        ),
                    )}
                  </div>
                )}
                {found.slice(0, 4).map((p) => (
                  <Link className="row" key={p.id} href={"/product/" + p.id}>
                    <img
                      width="42"
                      className="h-12 object-contain"
                      src={`/${p.id}.webp`}
                      alt=""
                    />
                    <span>
                      {p.brand} {p.name}
                      <small>{p.stock}</small>
                    </span>
                    <b className="ml-auto whitespace-nowrap">
                      {money(p.price)}
                    </b>
                  </Link>
                ))}
                {found.length ? (
                  <button className="link">
                    Усі результати ({found.length})
                  </button>
                ) : (
                  <Link href="/catalog">
                    Нічого не знайдено · Перейти до каталогу
                  </Link>
                )}
              </div>
            )}
          </form>
          <div className="actions">
            <Link aria-label="Порівняння" href="/compare">
              <i>
                <Scale />
                {!!s.compare.length && <em>{s.compare.length}</em>}
              </i>
            </Link>
            <Link aria-label="Обране" href="/favorites">
              <i>
                <Heart />
                {!!s.favorites.length && <em>{s.favorites.length}</em>}
              </i>
            </Link>
            {cart}
          </div>
          {mode === "menu" && (
            <div className="mega drop">
              <div className="stack">
                <Link className="link" href="/catalog">
                  Весь каталог
                </Link>
                {cats.map((c, i) => (
                  <button
                    className={cat === i ? "link" : ""}
                    key={i}
                    onMouseEnter={() => pick(i)}
                    onClick={() => pick(i)}
                  >
                    {c}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
              <div className="stack">
                <Link className="link" href={"/category/" + cat}>
                  {cats[cat]}
                </Link>
                {subs(cat).map((sub, i) => (
                  <Link href={`/category/${cat}/${i}`} key={sub}>
                    {sub}
                  </Link>
                ))}
                <Link href="/brands">Усі бренди</Link>
                <Link href="/promos">Акції</Link>
              </div>
            </div>
          )}
        </div>
      </header>
      {path !== "/" && <CategoryMenu />}
      <nav className="mobile">
        <Link href="/">
          <House />
          Головна
        </Link>
        <button onClick={catalog}>
          <LayoutGrid />
          Каталог
        </button>
        <Link href="/favorites">
          <Heart />
          Обране
        </Link>
        <button onClick={() => open("cart")}>
          <ShoppingCart />
          Кошик ({count})
        </button>
        <Link href="/account">
          <UserRound />
          Кабінет
        </Link>
      </nav>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <Logo />
          <p>Інтернет-аптека</p>
          <p>0 800 300 103</p>
        </div>
        {[
          ["catalog", "promos", "brands", "new", "sale"],
          ["delivery", "returns", "faq", "reviews", "contacts"],
          ["about", "blog", "offer", "privacy", "account"],
        ].map((group, i) => (
          <div key={i} className="stack">
            {group.map((k) => (
              <Link key={k} href={"/" + k}>
                {titles[k] || info[k][0]}
              </Link>
            ))}
          </div>
        ))}
        <p className="col-span-full">
          © apteo.com.ua · Демонстраційна вітрина. Зображення та характеристики
          ілюстративні. Самолікування може бути шкідливим для вашого здоров’я.
        </p>
      </div>
    </footer>
  );
}
