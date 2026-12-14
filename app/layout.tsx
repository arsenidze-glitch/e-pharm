import "@fontsource-variable/manrope";
import "./globals.css";
import { Store } from "@/components/store";
export const metadata = {
  title: "apteo.com.ua — Інтернет-аптека",
  description:
    "Ліки, вітаміни, товари для догляду та медична техніка. Демонстраційний каталог Apteo.",
  icons: { icon: "/mark.svg" },
};
export const viewport = { themeColor: "#1554dd" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className="bg-background">
      <body className="font-sans antialiased">
        <Store>{children}</Store>
      </body>
    </html>
  );
}
