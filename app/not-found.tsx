import Link from "next/link";
export default function Missing() {
  return (
    <section>
      <h1>404 · Сторінку не знайдено</h1>
      <Link className="btn" href="/catalog">
        До каталогу
      </Link>
    </section>
  );
}
