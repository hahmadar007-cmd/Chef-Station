"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import {
  formatReviewDate,
  ratingWord,
  type PublicReview,
  type ReviewSummary,
} from "@/lib/reviews";
import StarRating from "./StarRating";

interface ReviewsResponse {
  reviews: PublicReview[];
  summary: ReviewSummary;
}

const EMPTY_SUMMARY: ReviewSummary = { total: 0, average: 0, distribution: {} };

/**
 * Public customer reviews: shows the rating summary and existing reviews, and
 * lets a customer submit one review per order (verified against the order).
 *
 * Visually mirrors the checkout page's card/field styling; it introduces no
 * new global styles.
 */
const ReviewsSection = () => {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadReviews = useCallback(() => {
    setLoading(true);
    apiFetch<ReviewsResponse>("/api/reviews")
      .then((data) => {
        setReviews(data.reviews || []);
        setSummary(data.summary || EMPTY_SUMMARY);
        setLoadError(null);
      })
      .catch((err: Error) => {
        setLoadError(err.message || "Could not load reviews right now.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setFormError("Please enter your name.");
      return;
    }
    if (phone.trim().length < 7) {
      setFormError("Please enter a valid phone number.");
      return;
    }
    if (!orderNumber.trim()) {
      setFormError("Please enter the order number from your confirmation.");
      return;
    }
    if (rating < 1) {
      setFormError("Please choose a star rating.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch<{ review: PublicReview }>("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phone.trim(),
          orderNumber: orderNumber.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      setSuccess("Thank you! Your review has been submitted.");
      setName("");
      setPhone("");
      setOrderNumber("");
      setRating(0);
      setComment("");
      loadReviews();
    } catch (err) {
      setFormError((err as Error).message || "Could not submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
      {/* Reviews list + summary */}
      <div>
        <div className="bg-white shadow-xl border border-black/5 p-6 md:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="text-center shrink-0">
              <div className="text-4xl font-bold text-black">
                {summary.average.toFixed(1)}
              </div>
              <StarRating
                value={Math.round(summary.average)}
                size="sm"
                className="mt-1"
              />
              <div className="text-xs text-black/50 mt-1">
                {summary.total} review{summary.total === 1 ? "" : "s"}
              </div>
            </div>

            <div className="flex-1 w-full space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.distribution?.[star] ?? 0;
                const pct = summary.total
                  ? Math.round((count / summary.total) * 100)
                  : 0;
                return (
                  <div
                    key={star}
                    className="flex items-center gap-2 text-xs text-black/60"
                  >
                    <span className="w-10 shrink-0">{star} star</span>
                    <div className="flex-1 h-2 bg-body rounded overflow-hidden">
                      <div
                        className="h-full bg-orange"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {loading ? (
            <p className="text-sm text-black/50">Loading reviews…</p>
          ) : loadError ? (
            <p className="text-sm text-orange">{loadError}</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-black/50">
              No reviews yet — be the first to share your experience!
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white border border-black/5 shadow-sm p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-black text-sm">
                    {review.customerName}
                  </span>
                  <span className="text-xs text-black/45">
                    {formatReviewDate(review.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <StarRating value={review.rating} size="sm" />
                  <span className="text-xs text-black/50">
                    {ratingWord(review.rating)}
                  </span>
                </div>
                {review.comment && (
                  <p className="text-sm text-black/75 mt-2 whitespace-pre-line">
                    {review.comment}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Submission form */}
      <div className="bg-white shadow-xl border border-black/5 p-6 md:p-8 lg:sticky lg:top-6">
        <h2 className="text-black text-xl mb-1">Leave a review</h2>
        <p className="text-xs text-black/55 mb-6">
          Use the order number shown on your order confirmation so we can verify
          your order.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
              Your Name *
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ahmed Khan"
              className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
              Phone Number *
            </span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 0300 1234567"
              className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
            />
            <p className="text-xs text-black/45 mt-1">
              Must match the phone number used for the order.
            </p>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
              Order Number *
            </span>
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. CS-20260101-AB12"
              className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
              Your Rating *
            </span>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
              Comment (optional)
            </span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Tell us about the food, delivery or service…"
              className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-orange hover:bg-orange-hover disabled:opacity-60 text-white font-bold py-3.5 rounded transition-colors"
          >
            {submitting ? "Submitting…" : "Submit Review"}
          </button>
        </form>

        {formError && (
          <p className="text-xs text-orange mt-3 font-medium">{formError}</p>
        )}
        {success && (
          <p className="text-xs text-green mt-3 font-semibold">{success}</p>
        )}
      </div>
    </div>
  );
};

export default ReviewsSection;
