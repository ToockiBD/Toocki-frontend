import type { Metadata } from "next";
import Link from "next/link";
import { BlogList } from "@/components/blog/blog-list";
import { SITE_NAME } from "@/constants/site";
import { getPublishedBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: `Charging tips and product guides from ${SITE_NAME}.`,
  alternates: { canonical: "/blog" },
};

const PER_PAGE = 10;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const posts = await getPublishedBlogPosts();
  const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
  const requested = Number((await searchParams).page) || 1;
  const page = Math.min(Math.max(1, Math.floor(requested)), pages);

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 md:px-6">
      <h1 className="text-center font-sans! text-[28px] font-semibold! text-ink md:text-[32px]">{SITE_NAME} Blogs</h1>

      {posts.length === 0 ? (
        <p className="mt-8 rounded-sm bg-white py-16 text-center text-sm text-ink-soft">New articles are on the way.</p>
      ) : (
        <BlogList posts={posts.slice((page - 1) * PER_PAGE, page * PER_PAGE)} />
      )}

      {pages > 1 ? (
        <nav aria-label="Blog pages" className="mt-10 flex flex-wrap justify-center gap-6 border-t border-ink/10 pt-5 text-sm">
          {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
            <Link
              key={number}
              href={number === 1 ? "/blog" : `/blog?page=${number}`}
              aria-current={number === page ? "page" : undefined}
              className={number === page ? "text-accent" : "text-ink"}
            >
              {number}
            </Link>
          ))}
          {page < pages ? <Link href={`/blog?page=${page + 1}`} className="text-ink">Next</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}
