"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import {
  cats,
  covers,
  products,
  ids,
  brands,
  articles,
  info,
  promos,
} from "@/lib/data";
import { CategoryMenu } from "@/components/header";
import { Shelf } from "@/components/cards";
import { useShop } from "@/components/store";
export default function Home() {
  const [slide, set] = useState(0),
    { s } = useShop();
  return (
    <>
      <div className="showcase">
        <CategoryMenu />
        <div className={"hero slide" + slide}>
          {slide === 0 ? (
            <img
              className="scene"
              src="/apteo.webp"
              alt=""
              fetchPriority="high"
            />
          ) : (
            <img
              className="object"
              alt=""
              src={slide === 1 ? "/3.webp" : "/5.webp"}
            />
          )}
          <div className="copy">
            <h1>
              {promos[slide]}
              <br />
              зі знижкою <span>до {[30, 10, 15][slide]}%</span>
            </h1>
            <p>
              {
                [
                  "Турбота про здоров’я всієї родини",
                  "Щоденний догляд від улюблених брендів",
                  "Для контролю здоров’я вдома",
                ][slide]
              }
            </p>
            <Link href={"/promo/" + slide} className="btn pink">
              До пропозицій <ArrowRight size={19} />
            </Link>
          </div>
          <button
            className="circle prev"
            aria-label="Попередня акція"
            onClick={() => set((slide + 2) % 3)}
          >
            <ChevronLeft />
          </button>
          <button
            className="circle next"
            aria-label="Наступна акція"
            onClick={() => set((slide + 1) % 3)}
          >
            <ChevronRight />
          </button>
          <div className="dots">
            {promos.map((t, i) => (
              <button
                key={i}
                aria-label={t}
                aria-current={slide === i}
                onClick={() => set(i)}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="benefits">
        <span className="row">
          <Truck />
          Доставка по Україні
        </span>
        <span className="row">
          <ShieldCheck />
          Оплата при отриманні
        </span>
        <span className="row">
          <Headphones />
          Підтримка щодня
        </span>
      </div>
      <Shelf title="Хіти продажів" items={ids.slice(0, 15)} url="/hits" />
      <div className="offers">
        {[1, 2].map((i) => (
          <Link key={i} href={"/promo/" + i} className={"slide" + i}>
            <div>
              <b>До −{i === 1 ? 10 : 15}%</b>
              <h2>{promos[i]}</h2>
              <ArrowRight />
            </div>
            <img src={i === 1 ? "/11.webp" : "/5.webp"} alt="" />
          </Link>
        ))}
      </div>
      <section>
        <h2>Популярні категорії</h2>
        <div className="tiles">
          {cats.map((c, i) => (
            <Link key={i} href={"/category/" + i}>
              <img loading="lazy" src={`/${covers[i]}.webp`} alt="" />
              {c}
            </Link>
          ))}
        </div>
      </section>
      <Shelf title="Новинки" items={ids.slice(16).reverse()} url="/new" />
      <Shelf
        title="Акційні товари"
        items={ids.filter((i) => products[i].off)}
        url="/sale"
      />
      <section>
        <h2>Популярні бренди</h2>
        <div className="tiles">
          {brands.slice(0, 6).map((b, i) => (
            <Link href={"/brand/" + i} key={b}>
              {b}
            </Link>
          ))}
        </div>
      </section>
      <Shelf
        title="Рекомендуємо вам"
        items={ids.filter(
          (i) => products[i].cat === (products[s.history[0]]?.cat ?? 1),
        )}
        url="/offers"
      />
      <Shelf title="Ви переглядали" items={s.history} url="/history" />
      <section>
        <h2>Корисні статті</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {articles.map(([a, b], i) => (
            <Link className="box stack" key={i} href={"/article/" + i}>
              <b>{a}</b>
              <p>{b}</p>
              <span className="link">Читати далі</span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>Відгуки покупців</h2>
        <Link href="/reviews">{info.reviews[1]}</Link>
      </section>
      <h2>Інтернет-аптека apteo.com.ua</h2>
      <p>
        У каталозі зібрано товари для домашньої аптечки, вітаміни, засоби
        гігієни та догляду. Виберіть категорію або знайдіть товар за назвою,
        порівняйте фасування й ціни. Перед використанням лікарських засобів
        проконсультуйтеся з лікарем.
      </p>
    </>
  );
}
