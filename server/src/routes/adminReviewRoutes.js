const express = require("express");
const { Review } = require("../models/Review");
const { requireDatabase } = require("../middleware/database");
const { requireAdmin } = require("../middleware/auth");
const { buildReviewInsights } = require("../services/reviewInsights");

const router = express.Router();

// Every review-management endpoint requires a connected DB and a valid admin
// session — reusing the project's existing authentication, never bypassing it.
router.use(requireDatabase);
router.use(requireAdmin);

const RATINGS = [1, 2, 3, 4, 5];

function buildStats(reviews) {
  const total = reviews.length;
  const average = total
    ? reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / total
    : 0;

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let positive = 0;
  let neutral = 0;
  let negative = 0;

  for (const review of reviews) {
    const rating = Number(review.rating) || 0;
    if (distribution[rating] !== undefined) distribution[rating] += 1;
    if (rating >= 4) positive += 1;
    else if (rating <= 2) negative += 1;
    else neutral += 1;
  }

  const percent = (value) => (total ? Math.round((value / total) * 1000) / 10 : 0);

  return {
    total,
    average: Math.round(average * 10) / 10,
    distribution,
    positive,
    neutral,
    negative,
    positivePercent: percent(positive),
    neutralPercent: percent(neutral),
    negativePercent: percent(negative),
  };
}

// GET /api/admin/reviews?rating=4 - list reviews (optionally filtered) + stats
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const requested = Number(req.query.rating);
    if (RATINGS.includes(requested)) {
      filter.rating = requested;
    }

    const [reviews, allReviews] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }).limit(500).lean(),
      Review.find({}).select("rating").lean(),
    ]);

    return res.json({
      reviews: reviews.map((review) => ({
        id: review._id,
        customerName: review.customerName,
        rating: review.rating,
        comment: review.comment,
        orderNumber: review.orderNumber,
        createdAt: review.createdAt,
      })),
      stats: buildStats(allReviews),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/reviews/stats - dashboard numbers
router.get("/stats", async (_req, res, next) => {
  try {
    const reviews = await Review.find({}).select("rating").lean();
    return res.json({ stats: buildStats(reviews) });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/reviews/insights - local rule-based AI insights
router.get("/insights", async (_req, res, next) => {
  try {
    const reviews = await Review.find({})
      .select("rating comment createdAt")
      .lean();
    return res.json({ insights: buildReviewInsights(reviews) });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/reviews/:id - remove an inappropriate review
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Review not found." });
    }
    return res.json({ ok: true, id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
