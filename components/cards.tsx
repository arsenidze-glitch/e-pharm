"use client";
import {
  Heart,
  Scale,
  ShoppingCart,
  Star,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, products } from "@/lib/data";
import { useShop } from "./store";
export function Actions({ id }: { id: number }) {
  const { s, toggle } = useShop();
  return (
    <div className="tools">
      <button
        aria-label="Обране"
        aria-pressed={s.favorites.includes(id)}
        onClick={() => toggle("favorites", id)}
      >
        <Heart />
      </button>
      <button
        aria-label="Порівняти"
        aria-pressed={s.compare.includes(id)}
        onClick={() => toggle("compare", id)}
      >
        <Scale />
      </button>
    </div>
  );
}
export function Price({ id }: { id: number }) {
  const p = products[id];
  return (
    <div className="price">
      {!!p.off && <del>{money(p.old)}</del>}
      <strong className={p.off ? "discount" : ""}>{money(p.price)}</strong>
    </div>
  );
}
export function Buy({ id }: { id: number }) {
  const { qty, s, toggle } = useShop(),
    n = s.cart[id];
  return id === 28 ? (
    <button className="chip" onClick={() => toggle("alerts", id)}>
      {s.alerts.includes(id) ? "Відписатись" : "Сповістити"}
    </button>
  ) : n ? (
    <div className="step">
      <button type="button" aria-label="Менше" onClick={() => qty(id, n - 1)}>
        <Minus />
      </button>
      {n}
      <button type="button" aria-label="Більше" onClick={() => qty(id, n + 1)}>
        <Plus />
      </button>
    </div>
  ) : (
    <button
      className="btn buy"
      aria-label="Додати в кошик"
      onClick={() => qty(id, 1)}
    >
      <ShoppingCart />
      <span>В кошик</span>
    </button>
  );
}
export function Rating({ id }: { id: number }) {
  const p = products[id];
  return (
    <div className="rating">
      <Star size={16} fill="currentColor" />
      {p.rating.toFixed(1)} <span>({p.count})</span>
    </div>
  );
}
export function Card({ id }: { id: number }) {
  const p = products[id],
    { open } = useShop();
  return (
    <article className="card">
      <div className="labels">
        {!!p.off && <b>−{p.off}%</b>}
        {(id === 1 || id === 2 || id === 5) && <b className="hit">Хіт</b>}
        {(id === 3 || id > 20) && <b className="new">Новинка</b>}
      </div>
      <Actions id={id} />
      <Link className="photo" href={"/product/" + id}>
        <img loading="lazy" src={`/${id}.webp`} alt={p.name} />
      </Link>
      <button className="quick" onClick={() => open(String(id))}>
        <Eye size={17} />
        Швидкий перегляд
      </button>
      <div className="meta">
        <Rating id={id} />
        <small className={id < 27 || id > 28 ? "available" : ""}>
          {p.stock}
        </small>
      </div>
      <Link className="name" href={"/product/" + id}>
        {p.brand} {p.name}, {p.size}
      </Link>
      <div className="bottom">
        <Price id={id} />
        <Buy id={id} />
      </div>
    </article>
  );
}
export function Grid({
  items,
  list = false,
}: {
  items: number[];
  list?: boolean;
}) {
  return (
    <div className={"products " + (list ? "list" : "")}>
      {items.map((i) => (
        <Card key={i} id={i} />
      ))}
    </div>
  );
}
export function Shelf({
  title,
  items,
  url,
}: {
  title: string;
  items: number[];
  url: string;
}) {
  const [start, move] = useState(0);
  if (!items.length) return null;
  const rotate = (n: number) => move((start + n + items.length) % items.length);
  return (
    <section>
      <div className="heading">
        <h2>{title}</h2>
        <Link className="link ml-auto" href={url}>
          Всі товари <ArrowRight size={17} />
        </Link>
        {items.length > 2 && (
          <>
            <button
              className="circle"
              aria-label="Назад"
              onClick={() => rotate(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              aria-label="Далі"
              onClick={() => rotate(1)}
            >
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      <div className="shelf">
        <Grid
          items={[...items.slice(start), ...items.slice(0, start)].slice(0, 5)}
        />
      </div>
    </section>
  );
}
