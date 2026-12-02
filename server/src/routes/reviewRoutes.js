const express = require("express");
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { Review } = require("../models/Review");
const { Order } = require("../models/Order");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many review submissions. Please try again later." },
});

const createReviewSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name").max(80),
  rating: z.number().int().min(1, "Please choose a rating").max(5),
  comment: z.string().trim().max(500).optional().default(""),
  orderNumber: z.string().trim().min(1, "Order number is required").max(40),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required")
    .max(25)
    .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
});

function normalizePhone(value) {
  return String(value || "").replace(/[^\d]/g, "");
}

function summarize(reviews) {
  const total = reviews.length;
  const average = total
    ? reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / total
    : 0;
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const review of reviews) {
    const rating = Number(review.rating) || 0;
    if (distribution[rating] !== undefined) distribution[rating] += 1;
  }
  return { total, average: Math.round(average * 10) / 10, distribution };
}

// GET /api/reviews - published reviews plus the public rating summary
router.get("/", requireDatabase, async (_req, res, next) => {
  try {
    const [reviews, allRatings] = await Promise.all([
      Review.find({})
        .select("customerName rating comment createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Review.find({}).select("rating").lean(),
    ]);

    res.json({
      reviews: reviews.map((review) => ({
        id: review._id,
        customerName: review.customerName,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      })),
      summary: summarize(allRatings),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews - submit a review for a real, matching order (one per order)
router.post("/", submitLimiter, requireDatabase, async (req, res, next) => {
  try {
    const parsed = createReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid review details.",
        details: parsed.error.flatten(),
      });
    }

    const { customerName, rating, comment, phone } = parsed.data;
    const orderNumber = parsed.data.orderNumber.toUpperCase();

    const order = await Order.findOne({ orderNumber })
      .select("orderNumber customer")
      .lean();
    if (!order) {
      return res.status(404).json({
        error: "We couldn't find an order with that number. Please check and try again.",
      });
    }

    if (normalizePhone(order.customer?.phone) !== normalizePhone(phone)) {
      return res.status(403).json({
        error: "That order number doesn't match the phone number provided.",
      });
    }

    const existing = await Review.findOne({ orderNumber }).lean();
    if (existing) {
      return res.status(409).json({
        error: "A review has already been submitted for this order.",
      });
    }

    const review = await Review.create({
      customerName,
      rating,
      comment: comment || "",
      phone: normalizePhone(phone),
      order: order._id,
      orderNumber,
    });

    return res.status(201).json({
      review: {
        id: review._id,
        customerName: review.customerName,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "A review has already been submitted for this order.",
      });
    }
    return next(err);
  }
});

module.exports = router;
