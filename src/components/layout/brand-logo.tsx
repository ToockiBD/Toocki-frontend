import Link from "next/link";
import { cn } from "@/lib/utils";

const SIZE_STYLES = { sm: "text-xl", md: "text-2xl", lg: "text-[28px]", header: "text-[32px] lg:text-[40px]", footer: "text-[56px] md:text-[40px]" } as const;

type BrandLogoProps = {
  href?: string;
  size?: keyof typeof SIZE_STYLES;
  variant?: "full" | "icon";
  className?: string;
  label?: string;
  priority?: boolean;
};

/** Placeholder text wordmark until the official Toocki logo file is added. */
export function BrandLogo({ href = "/", size = "md", className, label = "Toocki Bangladesh home" }: BrandLogoProps) {
  return (
    <Link href={href} aria-label={label} className={cn("inline-flex items-baseline no-underline", className)}>
      <span className={cn("font-sans font-black lowercase leading-none tracking-tight text-ink", SIZE_STYLES[size])}>
        toocki<span className="text-accent">.</span>
      </span>
    </Link>
  );
}
