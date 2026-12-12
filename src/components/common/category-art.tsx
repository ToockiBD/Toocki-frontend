import { TOOCKI_CATEGORIES } from "@/constants/toocki";

export type CategoryArtName = (typeof TOOCKI_CATEGORIES)[number]["art"];

/** A bundled category drawing. Only built-in names are accepted, never a stored URL. */
export function CategoryArt({ name, className }: { name: CategoryArtName; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/art/${name}.svg`} alt="" className={className} />;
}
