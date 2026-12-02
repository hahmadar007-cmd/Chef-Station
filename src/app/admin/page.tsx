"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import StarRating from "@/components/StarRating";
import {
  formatReviewDate,
  ratingWord,
  type AdminReview,
  type ReviewInsights,
  type ReviewStats,
} from "@/lib/reviews";

type Tab = "dashboard" | "reviews" | "insights";

interface ListResponse {
  reviews: AdminReview[];
  stats: ReviewStats;
}

const TABS: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "reviews", label: "Reviews" },
  { id: "insights", label: "AI Insights" },
];

const RATING_FILTERS: (number | "all")[] = ["all", 5, 4, 3, 2, 1];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-black/5 shadow-sm p-5">
      <div className="text-xs uppercase tracking-wider text-black/50 mb-2">
        {label}
      </div>
      <div className="text-3xl font-bold text-black">{value}</div>
    </div>
  );
}

/**
 * Minimal owner portal. It reuses the project's existing admin authentication
 * (/api/admin/login | me | logout, cookie-based JWT) and only adds review
 * management on top. No existing auth logic is modified or bypassed.
 */
const AdminPage = () => {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("");

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<Tab>("dashboard");

  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [ratingFilter, setRatingFilter] = useState<number | "all">("all");
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  const [insights, setInsights] = useState<ReviewInsights | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ authenticated: boolean; username: string }>("/api/admin/me")
      .then((data) => {
        setAuthed(true);
        setUsername(data.username);
      })
      .catch(() => setAuthed(false))
      .finally(() => setChecking(false));
  }, []);

  const loadStats = useCallback(async () => {
    setStatsError(null);
    try {
      const data = await apiFetch<{ stats: ReviewStats }>(
        "/api/admin/reviews/stats"
      );
      setStats(data.stats);
    } catch (err) {
      setStatsError((err as Error).message || "Failed to load dashboard.");
    }
  }, []);

  const loadReviews = useCallback(async (filter: number | "all") => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const query = filter === "all" ? "" : `?rating=${filter}`;
      const data = await apiFetch<ListResponse>(`/api/admin/reviews${query}`);
      setReviews(data.reviews || []);
      setStats(data.stats || null);
    } catch (err) {
      setReviewsError((err as Error).message || "Failed to load reviews.");
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadInsights = useCallback(async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const data = await apiFetch<{ insights: ReviewInsights }>(
        "/api/admin/reviews/insights"
      );
      setInsights(data.insights);
    } catch (err) {
      setInsightsError((err as Error).message || "Failed to load insights.");
    } finally {
      setInsightsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    if (tab === "dashboard") loadStats();
    else if (tab === "reviews") loadReviews(ratingFilter);
    else if (tab === "insights") loadInsights();
  }, [authed, tab, ratingFilter, loadStats, loadReviews, loadInsights]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const data = await apiFetch<{ ok: boolean; username: string }>(
        "/api/admin/login",
        {
          method: "POST",
          body: JSON.stringify({
            username: loginUser.trim(),
            password: loginPass,
          }),
        }
      );
      setAuthed(true);
      setUsername(data.username);
      setLoginPass("");
    } catch (err) {
      setLoginError((err as Error).message || "Login failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Ignore — clearing local state below is enough to sign out the UI.
    }
    setAuthed(false);
    setStats(null);
    setReviews([]);
    setInsights(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    try {
      await apiFetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      await loadReviews(ratingFilter);
    } catch (err) {
      window.alert((err as Error).message || "Failed to delete review.");
    }
  };

  if (checking) {
    return (
      <main className="min-h-screen bg-body flex items-center justify-center">
        <p className="text-sm text-black/60">Checking session…</p>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="min-h-screen bg-body flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white shadow-xl border border-black/5 p-8">
          <h1 className="text-black text-2xl mb-1">Owner Portal</h1>
          <p className="text-xs text-black/55 mb-6">
            Sign in to manage customer reviews.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
                Username
              </span>
              <input
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                autoComplete="username"
                className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
              />
            </div>
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
                Password
              </span>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                autoComplete="current-password"
                className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-green hover:bg-green-hover disabled:opacity-60 text-white font-bold py-3.5 rounded transition-colors"
            >
              {loggingIn ? "Signing in…" : "Sign In"}
            </button>
          </form>
          {loginError && (
            <p className="text-xs text-orange mt-3 font-medium">{loginError}</p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-body">
      <header className="bg-black">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 py-4">
          <div>
            <span className="text-white font-lora font-bold text-lg">
              Chef&apos;s Station
            </span>
            <span className="text-orange font-semibold text-sm ml-3">
              Owner Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white/60 text-xs hidden sm:inline">
              Signed in as {username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-semibold text-white hover:text-orange"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto py-8">
        {/* Tabs */}
        <div className="inline-flex bg-white border border-black/10 p-1 rounded mb-8">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-5 py-2.5 rounded text-sm font-semibold transition-colors ${
                tab === item.id
                  ? "bg-orange text-white"
                  : "text-black/70 hover:text-black"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            {statsError && <p className="text-sm text-orange">{statsError}</p>}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Total Reviews"
                value={stats ? String(stats.total) : "—"}
              />
              <StatCard
                label="Average Rating"
                value={stats ? stats.average.toFixed(1) : "—"}
              />
              <StatCard
                label="Positive (4–5★)"
                value={stats ? `${stats.positivePercent}%` : "—"}
              />
              <StatCard
                label="Negative (1–2★)"
                value={stats ? `${stats.negativePercent}%` : "—"}
              />
            </div>

            <div className="bg-white border border-black/5 shadow-sm p-6">
              <h2 className="text-black text-lg mb-4">Rating distribution</h2>
              {(stats?.distribution &&
                [5, 4, 3, 2, 1].map((star) => {
                  const count = stats.distribution?.[star] ?? 0;
                  const pct = stats.total
                    ? Math.round((count / stats.total) * 100)
                    : 0;
                  return (
                    <div
                      key={star}
                      className="flex items-center gap-3 text-sm text-black/60 mb-2"
                    >
                      <span className="w-12 shrink-0">{star} star</span>
                      <div className="flex-1 h-2.5 bg-body rounded overflow-hidden">
                        <div
                          className="h-full bg-orange"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-10 text-right">{count}</span>
                    </div>
                  );
                })) || (
                <p className="text-sm text-black/50">No data yet.</p>
              )}
            </div>
          </div>
        )}

        {/* Reviews */}
        {tab === "reviews" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-black/50 mr-1">
                Filter:
              </span>
              {RATING_FILTERS.map((filter) => (
                <button
                  key={String(filter)}
                  type="button"
                  onClick={() => setRatingFilter(filter)}
                  className={`px-4 py-2 rounded text-sm font-semibold border transition-colors ${
                    ratingFilter === filter
                      ? "bg-orange text-white border-orange"
                      : "bg-white text-black/70 border-black/10 hover:border-orange"
                  }`}
                >
                  {filter === "all" ? "All" : `${filter} ★`}
                </button>
              ))}
            </div>

            {reviewsError && <p className="text-sm text-orange">{reviewsError}</p>}

            {reviewsLoading ? (
              <p className="text-sm text-black/50">Loading reviews…</p>
            ) : reviews.length === 0 ? (
              <p className="text-sm text-black/50">No reviews found.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-white border border-black/5 shadow-sm p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-black text-sm">
                          {review.customerName}
                        </div>
                        <div className="text-xs text-black/45 mt-0.5">
                          Order {review.orderNumber} •{" "}
                          {formatReviewDate(review.createdAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(review.id)}
                        className="text-xs font-semibold text-orange hover:text-orange-hover border border-orange/40 rounded px-3 py-1.5"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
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
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI Insights */}
        {tab === "insights" && (
          <div className="space-y-6">
            <p className="text-xs text-black/50">
              Automatic insights generated from your review data.
            </p>
            {insightsError && <p className="text-sm text-orange">{insightsError}</p>}

            {insightsLoading ? (
              <p className="text-sm text-black/50">Analysing reviews…</p>
            ) : insights && insights.total === 0 ? (
              <p className="text-sm text-black/50">
                Not enough reviews yet to generate insights.
              </p>
            ) : insights ? (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <StatCard
                    label="Positive (4–5★)"
                    value={`${insights.sentiment.positivePercent}%`}
                  />
                  <StatCard
                    label="Neutral (3★)"
                    value={`${insights.sentiment.neutralPercent}%`}
                  />
                  <StatCard
                    label="Negative (1–2★)"
                    value={`${insights.sentiment.negativePercent}%`}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-black/5 shadow-sm p-6">
                    <h2 className="text-black text-lg mb-4">Most praised</h2>
                    {insights.praisedItems.length === 0 ? (
                      <p className="text-sm text-black/50">
                        No positive themes detected yet.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {insights.praisedItems.map((item) => (
                          <li key={item.topic} className="text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-green">
                                {item.topic}
                              </span>
                              <span className="text-xs text-black/45">
                                {item.count} mention{item.count === 1 ? "" : "s"}
                              </span>
                            </div>
                            {item.keywords.length > 0 && (
                              <div className="text-xs text-black/50 mt-0.5">
                                {item.keywords.join(", ")}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="bg-white border border-black/5 shadow-sm p-6">
                    <h2 className="text-black text-lg mb-4">Common complaints</h2>
                    {insights.commonComplaints.length === 0 ? (
                      <p className="text-sm text-black/50">
                        No complaints detected yet.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {insights.commonComplaints.map((item) => (
                          <li key={item.topic} className="text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-orange">
                                {item.topic}
                              </span>
                              <span className="text-xs text-black/45">
                                {item.count} mention{item.count === 1 ? "" : "s"}
                              </span>
                            </div>
                            {item.sample && (
                              <div className="text-xs text-black/50 mt-0.5 italic">
                                “{item.sample}”
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-black/5 shadow-sm p-6">
                  <h2 className="text-black text-lg mb-4">
                    Improvement recommendations
                  </h2>
                  <ul className="space-y-2 list-disc pl-5">
                    {insights.recommendations.map((recommendation, index) => (
                      <li
                        key={index}
                        className="text-sm text-black/75 leading-6"
                      >
                        {recommendation}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminPage;
