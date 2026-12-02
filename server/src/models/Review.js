const mongoose = require("mongoose");

// A customer review left against a completed order.
//
// Reviews are tied to a specific order so that (a) only real customers can
// leave one and (b) the same order can never be reviewed twice. The unique
// index on `orderNumber` enforces one-review-per-order at the database level.
const ReviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    // Related order, when available.
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    orderNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    // Stored normalized (digits only) purely to prevent duplicate/spam reviews;
    // it is never exposed by the public API.
    phone: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

ReviewSchema.index({ orderNumber: 1 }, { unique: true });
ReviewSchema.index({ createdAt: -1 });

module.exports = {
  Review: mongoose.model("Review", ReviewSchema),
};
