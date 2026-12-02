const crypto = require("crypto");
const express = require("express");
const { z } = require("zod");
const MenuItem = require("../models/MenuItem");
const { Order } = require("../models/Order");
const {
  buildOrderWhatsAppMessage,
  buildClickToChatUrl,
  sendCloudNotificationIfConfigured,
} = require("../services/whatsappService");
const { requireDatabase } = require("../middleware/database");
const {
  RESTAURANT_COORDINATES,
  getMaxDeliveryRadiusKm,
  isValidCoordinate,
  checkDeliveryDistance,
} = require("../config/deliveryArea");

const router = express.Router();

function parseDeliveryFee(value, fallback) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function getDeliveryZoneFees() {
  return {
    pickup: 0,
    near: parseDeliveryFee(process.env.DELIVERY_FEE_NEAR, 50),
    standard: parseDeliveryFee(process.env.DELIVERY_FEE_STANDARD, 100),
    extended: parseDeliveryFee(process.env.DELIVERY_FEE_EXTENDED, 150),
  };
}

const locationSchema = z
  .object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
  })
  .nullable()
  .optional();

const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Customer name is required").max(80),
    phone: z
      .string()
      .trim()
      .min(7, "Valid phone number is required")
      .max(25)
      .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
  }),
  orderType: z.enum(["delivery", "takeaway"]).default("delivery"),
  branch: z.string().trim().max(160).optional().default("Near Taj Masjid, G Magnolia Park, Gujranwala"),
  deliveryZone: z.enum(["pickup", "near", "standard", "extended"]).default("near"),
  deliveryAddress: z
    .object({
      street: z.string().trim().max(300).optional().default(""),
      landmark: z.string().trim().max(150).optional().default(""),
      instructions: z.string().trim().max(400).optional().default(""),
      location: locationSchema,
    })
    .default({}),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1),
        variantKey: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "At least one item is required"),
});

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `CS-${y}${m}${d}-${rand}`;
}

// GET /api/orders/delivery-zones - exposes configured authoritative zone rates
router.get("/delivery-zones", (_req, res) => {
  const fees = getDeliveryZoneFees();
  res.json({
    restaurant: RESTAURANT_COORDINATES,
    maxRadiusKm: getMaxDeliveryRadiusKm(),
    zones: [
      { id: "near", label: "Nearby (G Magnolia Park / Railway Road Area)", fee: fees.near },
      { id: "standard", label: "Gujranwala City", fee: fees.standard },
      { id: "extended", label: "Outer Gujranwala", fee: fees.extended },
    ],
  });
});

// POST /api/orders - creates an order using authoritative DB prices
router.post("/", requireDatabase, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid order details.",
        details: parsed.error.flatten(),
      });
    }

    const payload = parsed.data;

    if (
      payload.orderType === "delivery" &&
      (!payload.deliveryAddress.street || payload.deliveryAddress.street.length < 5)
    ) {
      return res.status(400).json({
        error: "Complete delivery address is required for home delivery.",
      });
    }

    // Server-authoritative delivery-radius enforcement. The browser is never
    // trusted: the coordinates already stored on the address are revalidated
    // and the distance is recalculated here from trusted restaurant
    // coordinates. Takeaway orders are unaffected.
    let deliveryDistanceKm = null;
    if (payload.orderType === "delivery") {
      const customerLocation = payload.deliveryAddress.location;
      if (!isValidCoordinate(customerLocation)) {
        return res.status(400).json({
          error:
            "A valid delivery location (GPS coordinates) is required for home delivery.",
        });
      }

      const { distanceKm, withinRadius, maxRadiusKm } =
        checkDeliveryDistance(customerLocation);
      deliveryDistanceKm = Math.round(distanceKm * 100) / 100;

      if (!withinRadius) {
        return res.status(400).json({
          error: `Sorry, your location is outside our delivery area. We currently deliver within ${maxRadiusKm} km of Chef Station.`,
          distanceKm: deliveryDistanceKm,
          maxRadiusKm,
        });
      }
    }

    // Load authoritative menu items from MongoDB
    const slugs = [...new Set(payload.items.map((i) => i.slug.toLowerCase()))];
    const dbItems = await MenuItem.find({
      slug: { $in: slugs },
      isAvailable: true,
    }).lean();

    const itemMap = new Map(dbItems.map((item) => [item.slug, item]));
    const resolvedItems = [];
    let subtotal = 0;

    for (const reqItem of payload.items) {
      const dbItem = itemMap.get(reqItem.slug.toLowerCase());
      if (!dbItem) {
        return res.status(400).json({
          error: `Item "${reqItem.slug}" is unavailable or does not exist.`,
        });
      }

      const variant = dbItem.variants.find((v) => v.key === reqItem.variantKey);
      if (!variant) {
        return res.status(400).json({
          error: `Selected size/variant "${reqItem.variantKey}" is invalid for "${dbItem.name}".`,
        });
      }

      const lineTotal = variant.price * reqItem.quantity;
      subtotal += lineTotal;

      resolvedItems.push({
        menuItemId: dbItem._id,
        slug: dbItem.slug,
        name: dbItem.name,
        variantKey: variant.key,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: reqItem.quantity,
        lineTotal,
      });
    }

    const zoneFees = getDeliveryZoneFees();
    const effectiveZone =
      payload.orderType === "takeaway"
        ? "pickup"
        : payload.deliveryZone === "pickup"
        ? "near"
        : payload.deliveryZone;

    const deliveryCharge = zoneFees[effectiveZone] ?? zoneFees.near;
    const totalAmount = subtotal + deliveryCharge;

    // Build the WhatsApp message/URL *before* persisting the order. If WhatsApp
    // is misconfigured this fails now, so no order is saved and the customer can
    // safely retry without creating duplicate orders.
    const rawLocation =
      payload.orderType === "delivery" ? payload.deliveryAddress.location : null;
    const resolvedLocation =
      rawLocation &&
      typeof rawLocation.latitude === "number" &&
      typeof rawLocation.longitude === "number"
        ? {
            latitude: Number(rawLocation.latitude.toFixed(6)),
            longitude: Number(rawLocation.longitude.toFixed(6)),
          }
        : undefined;

    const orderDraft = {
      orderNumber: generateOrderNumber(),
      customer: payload.customer,
      orderType: payload.orderType,
      branch: payload.branch,
      deliveryZone: effectiveZone,
      deliveryAddress: {
        street: payload.orderType === "takeaway" ? "" : payload.deliveryAddress.street,
        landmark: payload.deliveryAddress.landmark || "",
        instructions: payload.deliveryAddress.instructions || "",
        ...(resolvedLocation ? { location: resolvedLocation } : {}),
      },
      deliveryDistanceKm: deliveryDistanceKm ?? undefined,
      items: resolvedItems,
      subtotal,
      deliveryCharge,
      totalAmount,
      status: "Pending",
      whatsappStatus: "click_to_chat_generated",
    };

    const whatsappMessage = buildOrderWhatsAppMessage(orderDraft);
    const whatsappUrl = buildClickToChatUrl(whatsappMessage);

    const order = await Order.create(orderDraft);

    // Reserved hook for future WhatsApp Business Cloud API
    await sendCloudNotificationIfConfigured(order);

    return res.status(201).json({
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        orderType: order.orderType,
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        totalAmount: order.totalAmount,
        items: order.items,
        createdAt: order.createdAt,
      },
      whatsappMessage,
      whatsappUrl,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/:orderNumber - public order status lookup
router.get("/:orderNumber", requireDatabase, async (req, res, next) => {
  try {
    const order = await Order.findOne({
      orderNumber: req.params.orderNumber.toUpperCase(),
    })
      .select("orderNumber status orderType subtotal deliveryCharge totalAmount items createdAt")
      .lean();

    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
