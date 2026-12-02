const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

const OrderItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    variantKey: { type: String, required: true },
    variantLabel: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    orderType: {
      type: String,
      enum: ["delivery", "takeaway"],
      required: true,
      default: "delivery",
    },
    branch: {
      type: String,
      default: "Near Taj Masjid, G Magnolia Park, Gujranwala",
      trim: true,
    },
    deliveryZone: {
      type: String,
      enum: ["pickup", "near", "standard", "extended"],
      required: true,
      default: "near",
    },
    deliveryAddress: {
      street: { type: String, default: "", trim: true },
      landmark: { type: String, default: "", trim: true },
      instructions: { type: String, default: "", trim: true },
      location: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },
    // Straight-line distance (km) from the restaurant, recomputed server-side
    // and validated against the delivery radius. Delivery orders only.
    deliveryDistanceKm: { type: Number, min: 0 },
    items: {
      type: [OrderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Pending",
      index: true,
    },
    whatsappStatus: {
      type: String,
      enum: ["click_to_chat_generated", "cloud_api_sent"],
      default: "click_to_chat_generated",
    },
  },
  { timestamps: true }
);

module.exports = {
  Order: mongoose.model("Order", OrderSchema),
  ORDER_STATUSES,
};
