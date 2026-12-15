import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SIZE_DIMENSIONS = {
  sm: { width: 112, height: 22 },
  md: { width: 128, height: 25 },
  lg: { width: 150, height: 29 },
  header: { width: 180, height: 35 },
  footer: { width: 220, height: 43 },
} as const;

const SIZE_CLASSES = {
  sm: "w-[112px]",
  md: "w-[128px]",
  lg: "w-[150px]",
  header: "w-[132px] sm:w-[152px] lg:w-[160px] xl:w-[180px]",
  footer: "w-[220px]",
} as const;

type BrandLogoProps = {
  href?: string;
  size?: keyof typeof SIZE_DIMENSIONS;
  variant?: "full" | "icon";
  className?: string;
  label?: string;
  priority?: boolean;
};

/** Official Toocki wordmark used throughout the site. */
export function BrandLogo({
  href = "/",
  size = "md",
  className,
  label = "Toocki Bangladesh home",
  priority = true,
}: BrandLogoProps) {
  const dimensions = SIZE_DIMENSIONS[size];

  return (
    <Link href={href} aria-label={label} className={cn("inline-flex shrink-0 no-underline", className)}>
      <Image
        src="/logo/toocki-wordmark.svg"
        alt=""
        aria-hidden="true"
        width={dimensions.width}
        height={dimensions.height}
        priority={priority}
        unoptimized
        className={cn("h-auto", SIZE_CLASSES[size])}
      />
    </Link>
  );
}
