"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { products } from "@/lib/data";
import { Header, Footer } from "./header";
import { Basket } from "./checkout";
import { Detail } from "./detail";
import { X } from "lucide-react";
const empty = {
  city: "Київ",
  cart: {} as Record<number, number>,
  favorites: [] as number[],
  compare: [] as number[],
  history: [] as number[],
  queries: [] as string[],
  orders: [] as {
    id: number;
    total: number;
    cart: Record<number, number>;
    method: string;
  }[],
  alerts: [] as number[],
  news: false,
  addresses: [] as string[],
  reviews: [] as { id: number; text: string; stars: number }[],
};
type State = typeof empty;
function useData() {
  const [s, set] = useState(empty),
    [panel, open] = useState(""),
    [message, notify] = useState(""),
    [ready, start] = useState(false);
  const db = useRef<IDBDatabase | null>(null);
  const path = usePathname();
  useEffect(() => {
    open("");
  }, [path]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 2300);
      return () => clearTimeout(t);
    }
  }, [message]);
  useEffect(() => {
    let live = true;
    const r = indexedDB.open("epharm", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("shop");
    r.onsuccess = () => {
      if (!live) return;
      db.current = r.result;
      const read = r.result.transaction("shop").objectStore("shop").get(1);
      read.onsuccess = () => {
        if (live) {
          set({ ...empty, ...read.result });
          start(true);
        }
      };
    };
    r.onerror = () => start(true);
    return () => {
      live = false;
      db.current?.close();
    };
  }, []);
  useEffect(() => {
    if (ready)
      db.current
        ?.transaction("shop", "readwrite")
        .objectStore("shop")
        .put(s, 1);
  }, [ready, s]);
  function patch(p: Partial<State>) {
    set((prev) => ({ ...prev, ...p }));
  }
  function toggle(k: "favorites" | "compare" | "alerts", id: number) {
    const a = s[k];
    patch({ [k]: a.includes(id) ? a.filter((i) => i !== id) : [id, ...a] });
    notify(a.includes(id) ? "Видалено зі списку" : "Додано до списку");
  }
  function qty(id: number, n: number) {
    const cart = { ...s.cart };
    if (n > 0) cart[id] = Math.min(n, 99);
    else delete cart[id];
    patch({ cart });
    if (n && !s.cart[id]) notify("Товар додано до кошика");
  }
  const entries = Object.keys(s.cart).map(Number),
    count = entries.reduce((n, i) => n + s.cart[i], 0),
    total = entries.reduce((n, i) => n + products[i].price * s.cart[i], 0);
  return {
    s,
    patch,
    toggle,
    qty,
    panel,
    open,
    message,
    notify,
    ready,
    entries,
    total,
    count,
  };
}
const Context = createContext<ReturnType<typeof useData>>(null!);
export const useShop = () => useContext(Context);
export function Modal({
  children,
  close,
  side = false,
}: {
  children: React.ReactNode;
  close: () => void;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={side ? "side" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="box">
        <button className="float-right" aria-label="Закрити" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Store({ children }: { children: React.ReactNode }) {
  const data = useData();
  const { panel, open, message } = data;
  return (
    <Context.Provider value={data}>
      <Header />
      <main className="wrap" data-ready={data.ready}>
        {children}
      </main>
      <Footer />
      {panel && (
        <Modal side={panel === "cart"} close={() => open("")}>
          {panel === "cart" ? (
            <Basket mini />
          ) : panel === "city" ? (
            <>
              <h2>Ваше місто</h2>
              {[
                "Київ",
                "Львів",
                "Одеса",
                "Дніпро",
                "Харків",
                "Вінниця",
                "Полтава",
                "Чернівці",
                "Ужгород",
              ].map((city) => (
                <button
                  className="chip"
                  key={city}
                  onClick={() => {
                    data.patch({ city });
                    open("");
                  }}
                >
                  {city}
                </button>
              ))}
            </>
          ) : (
            <Detail id={Number(panel)} quick />
          )}
        </Modal>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </Context.Provider>
  );
}
