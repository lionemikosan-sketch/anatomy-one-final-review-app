import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "解剖学Ⅰ 前期期末試験復習アプリ",
  description: "試験範囲の赤文字141語を、骨のプリントに書き込みながら覚えるフラッシュカードアプリ。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "解剖学Ⅰ 前期期末試験復習アプリ",
    description: "赤文字141語を、書いて覚える。",
    type: "website",
    locale: "ja_JP",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
