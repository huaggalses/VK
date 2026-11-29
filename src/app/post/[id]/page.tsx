import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { PostCard } from "@/components/site/post-card";
import { getAllPosts, getGroup } from "@/lib/feed";
import { absoluteDate } from "@/lib/format";
import type { Post } from "@/lib/types";

/**
 * Отдельная страница каждого объявления — главный SEO-рычаг сайта:
 * поисковик видит не одну сплошную ленту, а десятки страниц с уникальными
 * заголовками «Продам туфли 38 — объявления Тюмени» — именно они попадают
 * в выдачу по длинным местным запросам. Генерируются при каждой сборке
 * из свежей выгрузки ВК.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ id: String(p.id) }));
}

/** Заголовок объявления: первая строка текста, до 70 символов. */
function postTitle(p: Post): string {
  const first = (p.text.split("\n").find((l) => l.trim()) ?? "").trim();
  const t = first.length > 70 ? `${first.slice(0, 67).trimEnd()}…` : first;
  return t || "Объявление";
}

/** Описание для сниппета: текст поста, до 158 символов. */
function postDescription(p: Post): string {
  const raw = p.text.replace(/\s+/g, " ").trim();
  return raw.length > 158 ? `${raw.slice(0, 155).trimEnd()}…` : raw;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = getAllPosts().find((p) => p.id === Number(id));
  if (!post) return { title: "Объявление не найдено" };

  const g = getGroup();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const title = `${postTitle(post)} — объявления Тюмени`;
  const description =
    postDescription(post) ||
    `Объявление из группы «${g.name}» от ${absoluteDate(post.date)}.`;
  const canonical = `${base}/post/${post.id}/`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: g.name,
      locale: "ru_RU",
      publishedTime: post.date,
      images: post.photos[0] ? [{ url: post.photos[0] }] : undefined,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const postId = Number(id);
  const post = getAllPosts().find((p) => p.id === postId);
  if (!post) notFound();

  const g = getGroup();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const canonical = `https://huaggalses.github.io${base}/post/${post.id}/`;

  // Микроразметка SocialMediaPosting — поисковик понимает,
  // что это объявление, кто автор и когда опубликовано.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SocialMediaPosting",
    headline: postTitle(post),
    description: postDescription(post),
    datePublished: post.date,
    url: canonical,
    image: post.photos[0] || undefined,
    author: { "@type": "Organization", name: g.name, url: g.url },
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header group={g} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-14 pt-5 sm:px-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <nav aria-label="Навигация" className="mb-3">
          <a
            href={`${base}/`}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
          >
            ← Все объявления Тюмени
          </a>
        </nav>

        <h1 className="mb-4 text-xl font-bold leading-snug tracking-tight sm:text-2xl">
          {postTitle(post)}
        </h1>

        <PostCard post={post} groupName={g.name} />

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Опубликовано {absoluteDate(post.date)} в сообществе «{g.name}».
          Актуальность проверяйте в группе ВКонтакте — объявления публикуются
          бесплатно.
        </p>
      </main>

      <Footer group={g} />
    </div>
  );
}
