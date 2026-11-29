import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/site/theme-provider";
import { getGroup } from "@/lib/feed";
import { withBase } from "@/lib/base-path";
import { compact } from "@/lib/format";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

/**
 * SEO-метаданные сайта. Собираются при каждой сборке из свежих данных группы:
 * title/description с городом и словами «объявления/работа/реклама» — то,
 * по чему ищут местные услуги и вещи. canonical/OG/Twitter — чтобы красивые
 * сниппеты и превью-карточки в мессенджерах и соцсетях.
 */
export function generateMetadata(): Metadata {
  const g = getGroup();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const title = `${g.name} — объявления, работа, реклама в Тюмени`;
  const description =
    `Бесплатные объявления Тюмени: продать, купить, найти работу. ` +
    `Свежие объявления частных лиц и бизнеса — ${compact(g.members)} участников, ` +
    `лента обновляется каждые 15 минут.`;
  const ogImage = { url: `${base}/og-image.jpg`, width: 1200, height: 630, alt: g.name };

  return {
    metadataBase: new URL("https://huaggalses.github.io"),
    title,
    description,
    keywords: [
      "бесплатные объявления Тюмени",
      "объявления Тюмень",
      "продать вещи Тюмень",
      "купить Тюмень",
      "работа Тюмень",
      "реклама Тюмень",
      "барахолка Тюмень",
      "доска объявлений Тюмень",
    ],
    authors: [{ name: g.name, url: g.url }],
    alternates: { canonical: `${base}/` },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${base}/`,
      siteName: g.name,
      locale: "ru_RU",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${base}/og-image.jpg`],
    },
    icons: {
      icon: [
        { url: withBase("/icon.png"), type: "image/png", sizes: "512x512" },
        { url: withBase("/logo.svg"), type: "image/svg+xml" },
      ],
      apple: withBase("/apple-icon.png"),
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${manrope.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
