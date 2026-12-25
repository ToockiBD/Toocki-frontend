import Link from "next/link";

/** "View All" link shared by homepage section headings. */
export function ViewAllLink({ href }: { href: string }) {
  return (
    <Link href={href} className="shrink-0 text-sm font-normal text-accent no-underline hover:text-accent-dark sm:text-base">
      View All
    </Link>
  );
}
