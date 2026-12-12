"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, BadgeCheck, Loader2, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewForm } from "@/components/reviews/review-form";
import { useProductReviews, useReviewEligibility } from "@/hooks/use-reviews";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import type { ProductReview, ReviewSort } from "@/types/review";

const SORT_OPTIONS: Array<{ value: ReviewSort; label: string }> = [
    { value: "newest", label: "Newest" },
    { value: "highest", label: "Highest rating" },
    { value: "lowest", label: "Lowest rating" },
    { value: "verified", label: "Verified purchase" },
];

const DISTRIBUTION_STARS: Array<"5" | "4" | "3" | "2" | "1"> = ["5", "4", "3", "2", "1"];

function formatReviewDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function StarRow({ rating, className }: { rating: number; className?: string }) {
    const rounded = Math.round(rating);

    return (
        <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={cn(
                        "h-3.5 w-3.5",
                        star <= rounded ? "fill-[#2f7d4f] text-[#2f7d4f]" : "text-[#2f7d4f]/40",
                    )}
                />
            ))}
        </span>
    );
}

/** Centred title, then average, star bars and the button, as three columns. */
export function ReviewHeader({
    average,
    count,
    distribution,
    action,
}: {
    average: number;
    count: number;
    distribution?: Partial<Record<(typeof DISTRIBUTION_STARS)[number], number>>;
    action?: React.ReactNode;
}) {
    return (
        <div>
            <h2 className="text-center font-sans! text-xl font-semibold! text-ink">Customer Reviews</h2>
            <div className="mt-5 grid items-center gap-5 border-b border-ink/10 pb-5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-ink/10">
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2">
                        <StarRow rating={average} className="[&_svg]:h-4 [&_svg]:w-4" />
                        <span className="text-sm text-ink underline">{average.toFixed(2)} out of 5</span>
                    </div>
                    <p className="text-sm text-ink-soft">
                        Based on {count} {count === 1 ? "review" : "reviews"}
                    </p>
                </div>
                <div className="mx-auto w-full max-w-[300px] space-y-1.5 md:px-4">
                    {DISTRIBUTION_STARS.map((stars) => {
                        const total = distribution?.[stars] ?? 0;
                        const percent = count > 0 ? Math.round((total / count) * 100) : 0;

                        return (
                            <div key={stars} className="flex items-center gap-3">
                                <StarRow rating={Number(stars)} />
                                <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink/[0.07]">
                                    <span className="block h-full rounded-full bg-[#2f7d4f]" style={{ width: `${percent}%` }} />
                                </span>
                                <span className="w-7 text-right text-xs text-ink-soft">{total}</span>
                            </div>
                        );
                    })}
                </div>
                <div className="flex justify-center px-2 text-center">{action}</div>
            </div>
        </div>
    );
}

function ReviewCard({ review }: { review: ProductReview }) {
    return (
        <article className="border-t border-ink/10 py-5 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-3">
                <StarRow rating={review.rating} />
                <span className="text-sm font-medium text-ink">{review.authorName}</span>
                {review.verifiedPurchase ? (
                    <Badge variant="outline" className="gap-1 border-emerald-200 bg-emerald-50 text-[11px] font-semibold uppercase text-emerald-700">
                        <BadgeCheck className="h-3 w-3" />
                        Verified purchase
                    </Badge>
                ) : null}
                <span className="text-xs text-[#6B655F]">{formatReviewDate(review.createdAt)}</span>
            </div>

            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#453F3B]">{review.comment}</p>

            {/* Review images are temporarily disabled — restore this block to re-enable review images. */}
            {/*
            {review.images.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-3">
                    {review.images.map((image, index) => (
                        <span
                            key={`${image.url}-${index}`}
                            className="relative h-20 w-20 overflow-hidden rounded-xl border border-ink/10 bg-[#FAF9F7]"
                        >
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={image.url}
                                alt={image.alt || `Review image ${index + 1}`}
                                className="h-full w-full object-cover"
                                loading="lazy"
                            />
                        </span>
                    ))}
                </div>
            ) : null}
            */}
        </article>
    );
}

export function ProductReviews({
    productId,
    productName,
}: {
    productId: string;
    productName: string;
}) {
    const [sort, setSort] = useState<ReviewSort>("newest");
    const [page, setPage] = useState(1);
    const [formOpen, setFormOpen] = useState(false);
    const { isAuthenticated, _ready } = useAuthStore();

    const { data, isLoading, isError, error, refetch, isFetching } = useProductReviews(
        productId,
        sort,
        page,
    );
    const { data: eligibility } = useReviewEligibility(productId, _ready && isAuthenticated);

    const summary = data?.summary;
    const reviews = useMemo(() => data?.reviews ?? [], [data?.reviews]);
    const totalPages = Math.max(data?.pagination.totalPages ?? 1, 1);
    const reviewCount = summary?.reviewCount ?? 0;

    const reviewCta = useMemo(() => {
        if (!_ready) return null;

        if (!isAuthenticated) {
            return (
                <Button variant="outline" size="sm" asChild>
                    <Link href="/login">Sign in to review</Link>
                </Button>
            );
        }

        if (eligibility?.hasReviewed) {
            return (
                <span className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-medium capitalize text-[#6B655F]">
                    Your review is {eligibility.review?.status ?? "pending"}
                </span>
            );
        }

        if (eligibility?.eligible) {
            return (
                <Button className="w-48 rounded-full border border-[#2f7d4f] bg-transparent text-[#2f7d4f] hover:bg-[#2f7d4f] hover:text-white" onClick={() => setFormOpen(true)}>
                    Write a review
                </Button>
            );
        }

        return (
            <span className="text-xs text-[#6B655F]">
                Only customers who purchased this product can review it.
            </span>
        );
    }, [_ready, eligibility, isAuthenticated]);

    if (isLoading) {
        return (
            <div className="rounded-sm bg-white p-4 md:p-6">
                <div className="flex items-center gap-2 text-sm text-[#6B655F]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading reviews...
                </div>
                <div className="mt-5 space-y-3">
                    <div className="h-4 w-40 animate-pulse rounded-base bg-ink/[0.06]" />
                    <div className="h-4 w-full animate-pulse rounded-base bg-ink/[0.06]" />
                    <div className="h-4 w-2/3 animate-pulse rounded-base bg-ink/[0.06]" />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-sm bg-white p-4 md:p-6">
                <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 text-brand-400" />
                    <div>
                        <p className="text-sm font-semibold text-ink">Unable to load reviews</p>
                        <p className="mt-1 text-sm text-[#6B655F]">
                            {error?.message || "Please try again in a moment."}
                        </p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={() => void refetch()} disabled={isFetching}>
                            {isFetching ? "Retrying..." : "Retry"}
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <ReviewHeader
                average={summary?.averageRating ?? 0}
                count={reviewCount}
                distribution={summary?.ratingDistribution}
                action={reviewCta}
            />

            {reviews.length === 0 ? (
                <p className="py-8 text-center text-sm text-ink-soft">No reviews yet.</p>
            ) : (
                <>
                    <div className="py-4">
                        <label className="sr-only" htmlFor="review-sort">
                            Sort by
                        </label>
                        <select
                            id="review-sort"
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value as ReviewSort);
                                setPage(1);
                            }}
                            className="h-9 rounded bg-transparent pr-2 text-sm text-[#2f7d4f] outline-hidden focus-visible:ring-2 focus-visible:ring-[#2f7d4f]"
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="border-t border-ink/10 pt-5">
                        {reviews.map((review) => (
                            <ReviewCard key={review.id} review={review} />
                        ))}
                    </div>

                    {totalPages > 1 ? (
                        <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                            <Button type="button" variant="outline" size="sm" onClick={() => setPage((current) => Math.max(current - 1, 1))} disabled={page <= 1}>
                                Previous
                            </Button>
                            <span className="text-xs text-ink-soft">
                                Page {page} of {totalPages}
                            </span>
                            <Button type="button" variant="outline" size="sm" onClick={() => setPage((current) => Math.min(current + 1, totalPages))} disabled={page >= totalPages}>
                                Next
                            </Button>
                        </div>
                    ) : null}
                </>
            )}

            <ReviewForm open={formOpen} onOpenChange={setFormOpen} productId={productId} productName={productName} />
        </div>
    );
}
