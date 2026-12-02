/**
 * Shared types and helpers for the customer-review feature.
 *
 * The backend is the source of truth; these types simply describe the JSON it
 * returns so the public /reviews page and the /admin portal stay type-safe.
 */
export interface PublicReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewSummary {
  total: number;
  average: number;
  distribution: Record<string, number>;
}

export interface ReviewStats extends ReviewSummary {
  positive: number;
  neutral: number;
  negative: number;
  positivePercent: number;
  neutralPercent: number;
  negativePercent: number;
}

export interface AdminReview extends PublicReview {
  orderNumber: string;
}

export interface ReviewInsightTopic {
  topic: string;
  count: number;
  keywords: string[];
  sample: string;
}

export interface ReviewInsights {
  total: number;
  average: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
    positivePercent: number;
    neutralPercent: number;
    negativePercent: number;
  };
  commonComplaints: ReviewInsightTopic[];
  praisedItems: ReviewInsightTopic[];
  recommendations: string[];
}

export function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ratingWord(rating: number): string {
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4) return "Very good";
  if (rating >= 3) return "Average";
  if (rating >= 2) return "Poor";
  return "Very poor";
}
