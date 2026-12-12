import Link from "next/link";
import { BlogPostCard } from "@/components/blog/blog-post-card";
import { Section } from "@/components/home/section";
import { getPublishedBlogPosts } from "@/lib/blog";

/** Latest articles from the admin. Hidden until at least one is published. */
export async function BlogRow() {
  const posts = (await getPublishedBlogPosts()).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <Section title="Read Blogs">
      <div className="grid gap-4 sm:grid-cols-3">
        {posts.map((post) => (
          <BlogPostCard key={post.slug} post={post} />
        ))}
      </div>
      <div className="mt-6 text-center">
        <Link href="/blog" className="inline-block rounded-md bg-[#ffd84d] px-6 py-2.5 text-sm font-semibold text-ink no-underline">
          Read All Blogs
        </Link>
      </div>
    </Section>
  );
}
