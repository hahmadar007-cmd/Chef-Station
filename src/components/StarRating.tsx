"use client";

import { FaStar } from "react-icons/fa";

const SIZE_CLASSES = {
  sm: "text-base",
  md: "text-2xl",
  lg: "text-3xl",
} as const;

interface StarRatingProps {
  /** Current rating (0–5). */
  value: number;
  /** When provided the stars become interactive. */
  onChange?: (rating: number) => void;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

/**
 * A small 1–5 star control reused by the public review form and the owner
 * portal. Renders as static stars when no onChange is supplied.
 */
const StarRating = ({
  value,
  onChange,
  size = "md",
  className = "",
}: StarRatingProps) => {
  const interactive = typeof onChange === "function";

  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`Rating: ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className={`${SIZE_CLASSES[size]} leading-none transition-colors ${
            star <= value ? "text-orange" : "text-black/20"
          } ${
            interactive ? "cursor-pointer hover:text-orange/70" : "cursor-default"
          }`}
        >
          <FaStar />
        </button>
      ))}
    </div>
  );
};

export default StarRating;
