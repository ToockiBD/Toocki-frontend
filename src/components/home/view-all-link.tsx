import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** "View All" with a circled arrow, shared by every homepage section heading. */
export function ViewAllLink({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-accent no-underline hover:text-accent-dark sm:text-base">
      View All
      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-current">
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
