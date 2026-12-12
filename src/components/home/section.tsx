import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared width, spacing and centred heading for homepage sections. */
export function Section({ title, className, children }: { title?: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn("mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10", className)}>
      {title ? (
        <h2 className="mb-6 text-center font-sans text-[28px] font-semibold! leading-tight lg:mb-8 lg:text-4xl">{title}</h2>
      ) : null}
      {children}
    </section>
  );
}
