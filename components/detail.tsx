"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { products, ids, money, brands, cats } from "@/lib/data";
import { useShop, Modal } from "./store";
import { Actions, Price, Rating, Buy, Shelf } from "./cards";
export function Detail({ id, quick = false }: { id: number; quick?: boolean }) {
  const { s, patch, ready, open, qty } = useShop(),
    [pack, choose] = useState(1),
    [zoom, set] = useState(false),
    [stars, filter] = useState(0),
    router = useRouter(),
    p = products[id];
  const related = ids.filter(
      (i) => products[i].cat === p.cat && i !== id && i !== 28,
    ),
    reviews = [
      ...s.reviews.filter((r) => r.id === id),
      {
        stars: 5,
        text: "Олена · Отримала вчасно, упаковка ціла, термін придатності з запасом.",
      },
      {
        stars: p.rating === 5 ? 5 : 4,
        text: "Максим · Усе відповідає опису. Зручне пакування.",
      },
    ];
  useEffect(() => {
    if (ready && !quick)
      patch({
        history: [id, ...s.history.filter((i) => i !== id)].slice(0, 15),
      });
  }, [ready, id, quick]);
  const gallery = (
    <div className="gallery">
      {Array.from({ length: pack }, (_, i) => (
        <img
          style={{ width: 90 / pack + "%" }}
          key={i}
          alt={p.name}
          src={`/${id}.webp`}
        />
      ))}
    </div>
  );
  return (
    <>
      <div className={quick ? "detail" : "detail product-layout"}>
        <div className={quick ? "" : "product-photo box"}>
          <button
            className="w-full"
            aria-label="Збільшити"
            onClick={() => set(true)}
          >
            {gallery}
          </button>
          <div className="flex justify-center">
            {[1, 2].map((n) => (
              <button
                className="chip"
                aria-pressed={pack === n}
                key={n}
                onClick={() => choose(n)}
              >
                <img className="h-12" src={`/${id}.webp`} alt="" /> × {n}
              </button>
            ))}
          </div>
        </div>
        <div className={quick ? "stack box summary" : "product-panels"}>
          <div className="stack product-info">
            <h1>
              {`${p.brand} ${p.name.replace(/-(?=\d)/g, "‑")}, ${p.size}`}
            </h1>
            <div className="row">
              <Rating id={id} /> Код: {100100 + id}
              <Actions id={id} />
            </div>
            <dl className="facts">
              <div>
                <dt>Бренд</dt>
                <dd>
                  <Link
                    className="link"
                    onClick={() => open("")}
                    href={"/brand/" + brands.indexOf(p.brand)}
                  >
                    {p.brand}
                  </Link>
                </dd>
              </div>
              {!quick && (
                <>
                  <div>
                    <dt>Категорія</dt>
                    <dd>
                      <Link className="link" href={"/category/" + p.cat}>
                        {cats[p.cat]}
                      </Link>
                    </dd>
                  </div>
                  <div>
                    <dt>Упаковка</dt>
                    <dd>{p.size}</dd>
                  </div>
                </>
              )}
            </dl>
            <small>
              Демо. Упаковку згенеровано, написи на ній можуть бути неточними.
            </small>
            {!quick && (
              <a className="link" href="#desc">
                Усі характеристики ↓
              </a>
            )}
          </div>
          <div className={quick ? "stack" : "stack box summary purchase"}>
            <b className={id === 28 ? "" : "available"}>{p.stock}</b>
            <div>
              {[1, 2].map((n) => (
                <button
                  key={n}
                  className="chip"
                  aria-pressed={pack === n}
                  onClick={() => choose(n)}
                >
                  {n} × {p.size}
                </button>
              ))}
            </div>
            <strong className="text-2xl">{money(p.price * pack)}</strong>
            {!!p.off && (
              <p>
                <del>{money(p.old * pack)}</del> · Економія{" "}
                {money((p.old - p.price) * pack)}
              </p>
            )}
            <div className="row flex-wrap">
              {id === 28 ? (
                <Buy id={id} />
              ) : (
                <>
                  <button
                    className="btn pink"
                    onClick={() => {
                      qty(id, (s.cart[id] || 0) + pack);
                      open("cart");
                    }}
                  >
                    У кошик · {pack} шт.
                  </button>
                  <button
                    className="link"
                    onClick={() => {
                      qty(id, (s.cart[id] || 0) + pack);
                      open("");
                      router.push("/cart");
                    }}
                  >
                    Купити зараз
                  </button>
                </>
              )}
            </div>
            {quick ? (
              <Link
                className="link"
                href={"/product/" + id}
                onClick={() => open("")}
              >
                Перейти до товару
              </Link>
            ) : (
              <>
                <Link href="/delivery">
                  Доставка 1–3 дні · Оплата при отриманні
                </Link>
                <Link className="link" href="/returns">
                  Гарантія та повернення
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      {zoom && <Modal close={() => set(false)}>{gallery}</Modal>}
      {!quick && (
        <>
          <section className="box stack">
            <div className="row">
              <a className="link" href="#desc">
                Опис
              </a>
              <a className="link" href="#reviews">
                Відгуки
              </a>
              <a className="link" href="#faq">
                Питання
              </a>
            </div>
            <h2 id="desc">Характеристики</h2>
            <p>
              {p.name} від {p.brand} у категорії «{cats[p.cat]}». В упаковці —{" "}
              {p.size}. Дані демонстраційні, не є рекомендацією до застосування.
              Перед покупкою звірте маркування з інструкцією виробника.
            </p>
            <table>
              <tbody>
                {[
                  ["Бренд", p.brand],
                  ["Група", p.sub],
                  ["Фасування", p.size],
                  ["Артикул", 100100 + id],
                ].map(([t, v]) => (
                  <tr key={t}>
                    <th>{t}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h2 id="reviews">Відгуки · вибрані</h2>
            <div>
              {[0, 5, 4, 3, 2, 1].map((n) => (
                <button
                  key={n}
                  className="chip"
                  aria-pressed={stars === n}
                  onClick={() => filter(n)}
                >
                  {n ? n + " ★" : "Усі"} (
                  {reviews.filter((r) => !n || r.stars === n).length})
                </button>
              ))}
            </div>
            {reviews
              .filter((r) => !stars || stars === r.stars)
              .map((r, i) => (
                <p key={i}>
                  {r.stars} ★ · {r.text}
                </p>
              ))}
            <form
              className="row flex-wrap"
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                patch({
                  reviews: [
                    {
                      id,
                      text: String(d.get("text")),
                      stars: Number(d.get("stars")),
                    },
                    ...s.reviews,
                  ],
                });
                filter(0);
                e.currentTarget.reset();
              }}
            >
              <select aria-label="Оцінка" name="stars">
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <input
                className="flex-1 min-w-40"
                aria-label="Відгук"
                name="text"
                required
                maxLength={500}
                placeholder="Відгук на цьому пристрої"
              />
              <button className="btn">Додати</button>
            </form>
            <h2 id="faq">Питання та відповіді</h2>
            <details>
              <summary>Як перевірити термін придатності?</summary>Перевірте дату
              та номер партії на заводській упаковці при отриманні.
            </details>
          </section>
          {id !== 28 && (
            <div className="mobile-purchase">
              <b>{money(p.price * pack)}</b>
              <button
                className="btn pink"
                onClick={() => {
                  qty(id, (s.cart[id] || 0) + pack);
                  open("cart");
                }}
              >
                У кошик · {pack} шт.
              </button>
            </div>
          )}
          {p.cat > 0 && id !== 28 && (
            <div className="box stack">
              <h2>Разом дешевше</h2>
              <p>
                {p.brand} {p.name} + {products[related[0]].brand}{" "}
                {products[related[0]].name}
              </p>
              <p>
                З промокодом PHARM10 у кошику:{" "}
                {money(
                  p.price +
                    products[related[0]].price -
                    Math.round((p.price + products[related[0]].price) / 10),
                )}
              </p>
              <button
                className="btn"
                onClick={() => {
                  const other = related[0];
                  patch({
                    cart: {
                      ...s.cart,
                      [id]: Math.min(99, (s.cart[id] || 0) + 1),
                      [other]: Math.min(99, (s.cart[other] || 0) + 1),
                    },
                  });
                  open("cart");
                }}
              >
                Додати комплект
              </button>
            </div>
          )}
          <Shelf
            title="Схожі товари"
            items={related}
            url={"/category/" + p.cat}
          />
          <Shelf
            title="З цим купують"
            items={ids.filter((i) => products[i].cat !== p.cat)}
            url="/catalog"
          />
          <Shelf
            title="Ви переглядали"
            items={s.history.filter((i) => i !== id)}
            url="/history"
          />
        </>
      )}
    </>
  );
}
