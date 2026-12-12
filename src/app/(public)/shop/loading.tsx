import { ProductGridSkeleton } from "@/components/common/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

/** The shop while it loads: title band, then the grid. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-[1470px] px-4 pb-12 lg:px-12">
      <Skeleton className="h-[101px] w-full rounded-sm lg:h-[138px]" />
      <div className="mt-8">
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
