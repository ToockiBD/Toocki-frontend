import Link from "next/link";
import { ProductImage } from "@/components/common/product-image";
import { formatBlogDate } from "@/components/blog/blog-post-card";
import type { BlogPostSummary } from "@/types/blog";

/** Two columns of title, opening lines and byline; a picture where there is one. */
export function BlogList({ posts }: { posts: BlogPostSummary[] }) {
  return (
    <div className="mt-6 grid items-start gap-x-4 gap-y-9 md:grid-cols-2">
      {posts.map((post) => {
        const date = formatBlogDate(post.publishedAt ?? post.createdAt);

        return (
          <article key={post.slug} className="min-w-0">
            <Link href={`/blog/${post.slug}`} className="group block no-underline">
              {post.coverImage ? (
                <span className="relative mb-4 block aspect-[16/9] overflow-hidden rounded-sm bg-white">
                  <ProductImage
                    src={post.coverImage}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </span>
              ) : null}
              <h2 className="truncate font-sans! text-lg font-semibold! text-ink group-hover:text-accent">{post.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted md:line-clamp-2">{post.excerpt}</p>
              <p className="mt-3 text-sm text-ink-muted">
                {post.author ? <>By <span className="text-ink">{post.author}</span></> : null}
                {date ? <span className="ml-2 text-ink">{date}</span> : null}
              </p>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
