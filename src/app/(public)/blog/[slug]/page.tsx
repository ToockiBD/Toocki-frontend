import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBlogPostBySlug } from "@/lib/blog";
import { SITE_NAME } from "@/constants/site";
import { renderBlogContent } from "@/lib/blog-renderer";
import { ProductImage } from "@/components/common/product-image";
import { JsonLd } from "@/components/seo/json-ld";
import { generateArticleJsonLd, generateBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { decodePathSegment } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodePathSegment((await params).slug);
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    return buildPageMetadata({
      title: "Article not found",
      description: `We could not find that article on the ${SITE_NAME} blog.`,
      path: `/blog/${encodeURIComponent(slug)}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.seoTitle?.trim() || post.title,
    description: post.seoDescription?.trim() || post.excerpt,
    path: `/blog/${post.slug}`,
    images: post.coverImage ? [post.coverImage] : [],
    openGraphType: "article",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const slug = decodePathSegment((await params).slug);
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  const publishedAt = post.publishedAt ?? post.createdAt;
  const dateLabel = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="mx-auto max-w-[900px] px-4 py-6 md:py-10">
      <JsonLd
        data={generateArticleJsonLd({
          slug: post.slug,
          title: post.title,
          description: post.seoDescription?.trim() || post.excerpt,
          image: post.coverImage ?? "",
          date: publishedAt ?? "",
        })}
      />
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <h1 className="text-center font-sans! text-xl font-bold! uppercase leading-snug text-ink md:text-2xl">
        {post.title}
      </h1>
      {dateLabel || post.author ? (
        <p className="mt-3 text-center text-sm text-ink-muted">
          {[post.author ? `By ${post.author}` : "", dateLabel].filter(Boolean).join(" · ")}
        </p>
      ) : null}

      <div className="mt-8 rounded-sm border-l-4 border-accent bg-accent-pale p-5">
        <p className="text-base font-semibold text-ink">TL;DR: Key Takeaways</p>
        <p className="mt-2 text-sm leading-6 text-ink-soft">{post.excerpt}</p>
      </div>

      {post.coverImage ? (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-sm bg-white">
          <ProductImage
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 48rem"
            priority
          />
        </div>
      ) : null}

      <div className="mt-10">{renderBlogContent(post.content)}</div>

      <div className="mt-12 rounded-2xl bg-surface p-8 text-center">
        <h2 className="text-lg font-display font-semibold text-ink">
          Loved this read?
        </h2>
        <p className="mt-2 text-sm text-ink/50">
          Shop Toocki chargers, cables and power banks.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent"
        >
          Shop Now
        </Link>
      </div>
    </div>
  );
}

