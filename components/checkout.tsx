"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money, products, titles } from "@/lib/data";
import { useShop } from "./store";
import { Buy } from "./cards";
import { Heart, Trash2 } from "lucide-react";
const methods = ["Нова пошта · відділення", "Кур’єр", "Самовивіз"];
export function Basket({ mini = false }: { mini?: boolean }) {
  const { total, s, patch, entries, open, qty } = useShop(),
    [method, set] = useState(0),
    [code, input] = useState(""),
    [promo, apply] = useState(""),
    router = useRouter();
  const fee = [80, 120, 0][method],
    discount = promo === "PHARM10" ? Math.round(total / 10) : 0,
    sum = total + fee - discount;
  return (
    <>
      {mini && <h2>Кошик</h2>}
      {!entries.length ? (
        <div className="box stack">
          Кошик порожній
          <Link className="link" href="/catalog" onClick={() => open("")}>
            До каталогу
          </Link>
        </div>
      ) : (
        <form
          className={mini ? "stack" : "checkout"}
          onSubmit={(e) => {
            e.preventDefault();
            if (mini) {
              open("");
              router.push("/cart");
              return;
            }
            if (new FormData(e.currentTarget).get("pay") === "fail") {
              router.push("/failed");
              return;
            }
            patch({
              orders: [
                {
                  id: Date.now(),
                  cart: s.cart,
                  total: sum,
                  method: methods[method],
                },
                ...s.orders,
              ],
              cart: {},
            });
            router.push("/success");
          }}
        >
          <div className="stack">
            {entries.map((i) => {
              const p = products[i];
              return (
                <div key={i} className="box row flex-wrap">
                  <img
                    className="w-14 h-20 object-contain"
                    alt=""
                    src={`/${i}.webp`}
                  />
                  <Link
                    onClick={() => open("")}
                    className="flex-1 min-w-32"
                    href={"/product/" + i}
                  >
                    {p.brand} {p.name}, {p.size}
                    <small>{money(p.price)}</small>
                  </Link>
                  <Buy id={i} />
                  <b>{money(s.cart[i] * p.price)}</b>
                  <button
                    type="button"
                    title="Перемістити до обраного"
                    onClick={() => {
                      patch({
                        favorites: Array.from(new Set([...s.favorites, i])),
                      });
                      qty(i, 0);
                    }}
                  >
                    <Heart />
                  </button>
                  <button
                    type="button"
                    title="Видалити"
                    onClick={() => qty(i, 0)}
                  >
                    <Trash2 />
                  </button>
                </div>
              );
            })}
            {!mini && (
              <div className="box stack">
                <h2>Контактні дані</h2>
                <p>Тестове оформлення. Використовуйте вигадані дані.</p>
                <label>
                  Ім’я
                  <input required minLength={2} pattern=".*\S.*" />
                </label>
                <label>
                  Телефон
                  <input
                    type="tel"
                    pattern="[+]?[0-9]{10,12}"
                    required
                    placeholder="+380000000000"
                  />
                </label>
                <h2>Доставка</h2>
                <select
                  aria-label="Доставка"
                  onChange={(e) => set(+e.target.value)}
                >
                  {methods.map((m, i) => (
                    <option key={m} value={i}>
                      {m}
                    </option>
                  ))}
                </select>
                <label>
                  Місто
                  <input key={s.city} defaultValue={s.city} required />
                </label>
                {method < 2 ? (
                  <label>
                    {method ? "Адреса" : "Номер відділення"}
                    <input
                      key={method}
                      list="addresses"
                      required
                      minLength={method ? 5 : 1}
                      pattern={method ? ".*\\S.*" : "[0-9]+"}
                    />
                    <datalist id="addresses">
                      {s.addresses.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </datalist>
                  </label>
                ) : (
                  <p>Демонстраційний пункт · вул. Центральна, 10</p>
                )}
                <label>
                  Оплата
                  <select name="pay">
                    <option value="cash">При отриманні</option>
                    <option value="fail">Картка · тест відмови</option>
                  </select>
                </label>
                <label>
                  Коментар
                  <textarea />
                </label>
              </div>
            )}
          </div>
          <div className="box stack summary">
            <h2>Ваше замовлення</h2>
            <p>Товари: {money(total)}</p>
            {!mini && (
              <>
                <div className="row">
                  <input
                    aria-label="Промокод"
                    placeholder="PHARM10"
                    value={code}
                    onChange={(e) => input(e.target.value)}
                  />
                  <button
                    type="button"
                    className="link"
                    onClick={() => apply(code.trim().toUpperCase() || "-")}
                  >
                    Застосувати
                  </button>
                </div>
                {promo && !discount && <p>Невірний промокод</p>}
                <p>Знижка: −{money(discount)}</p>
                <p>Доставка: {money(fee)}</p>
              </>
            )}
            <b>Разом: {money(mini ? total : sum)}</b>
            <button className="btn pink">
              {mini ? "Оформити замовлення" : "Підтвердити демозамовлення"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
export function Account({ page, id }: { page: string; id: number }) {
  const { s, patch, notify } = useShop(),
    router = useRouter();
  return (
    <div className="listing">
      <div className="stack box">
        {[
          "account",
          "orders",
          "addresses",
          "favorites",
          "history",
          "offers",
          "bonus",
          "settings",
        ].map((k) => (
          <Link key={k} className={page === k ? "link" : ""} href={"/" + k}>
            {titles[k]}
          </Link>
        ))}
      </div>
      <div className="stack box">
        {page === "account" ? (
          <>
            <h2>Гостьовий профіль</h2>
            <p>
              Місто: {s.city}. Списки й тестові замовлення доступні в цьому
              браузері без реєстрації.
            </p>
          </>
        ) : page === "settings" ? (
          <label>
            <input
              type="checkbox"
              checked={s.news}
              onChange={(e) => patch({ news: e.target.checked })}
            />{" "}
            Зберігати вибір розсилки про акції (демо)
          </label>
        ) : page === "bonus" ? (
          <p>
            Тестовий баланс:{" "}
            {Math.floor(s.orders.reduce((a, o) => a + o.total, 0) / 100)} балів.
            За кожні 100 ₴ замовлень нараховується 1 бал.
          </p>
        ) : page === "addresses" ? (
          <>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                const a = String(new FormData(e.currentTarget).get("address"));
                patch({ addresses: Array.from(new Set([...s.addresses, a])) });
                e.currentTarget.reset();
                notify("Збережено");
              }}
            >
              <input
                name="address"
                required
                minLength={5}
                placeholder="Тестова адреса"
                aria-label="Адреса"
              />
              <button className="btn">Зберегти</button>
            </form>
            {s.addresses.map((a) => (
              <button
                key={a}
                onClick={() =>
                  patch({ addresses: s.addresses.filter((t) => t !== a) })
                }
              >
                {a} ×
              </button>
            ))}
          </>
        ) : !s.orders.length ? (
          "Замовлень ще немає"
        ) : (
          s.orders
            .filter((o) => !id || o.id === id)
            .map((o) => (
              <div key={o.id} className="stack">
                <Link className="link" href={"/order/" + o.id}>
                  №{o.id} · {money(o.total)} · Прийнято (демо)
                </Link>
                {!!id && (
                  <>
                    <p>{o.method}</p>
                    {Object.entries(o.cart).map(([i, n]) => (
                      <p key={i}>
                        {products[+i].name} × {n}
                      </p>
                    ))}
                    <button
                      className="btn"
                      onClick={() => {
                        const cart = { ...s.cart };
                        for (const [i, n] of Object.entries(o.cart))
                          cart[+i] = Math.min(99, (cart[+i] || 0) + n);
                        patch({ cart });
                        router.push("/cart");
                      }}
                    >
                      Повторити замовлення
                    </button>
                  </>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  );
}
