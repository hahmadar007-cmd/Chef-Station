const express = require("express");
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const Category = require("../models/Category");
const MenuItem = require("../models/MenuItem");
const { Order, ORDER_STATUSES } = require("../models/Order");
const {
  COOKIE_NAME,
  verifyAdminCredentials,
  signAdminToken,
  requireAdmin,
} = require("../middleware/auth");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();
router.use(requireDatabase);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: "Too many login attempts. Please try again later." },
});

const categorySchema = z.object({
  slug: z.string().trim().min(2).max(50).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().default(""),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const menuItemSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  categorySlug: z.string().trim().min(2).max(50),
  sectionType: z.enum(["deal", "pizza", "item"]).default("item"),
  dealGroup: z.enum(["special", "quick", "pizza-combo", "weekly", ""]).optional().default(""),
  subtitle: z.string().trim().max(120).optional().default(""),
  badge: z.string().trim().max(50).optional().default(""),
  description: z.string().trim().max(300).optional().default(""),
  includedItems: z.array(z.string().trim()).optional().default([]),
  image: z.string().trim().min(1).default("/menu/burger-zinger.jpg"),
  variants: z
    .array(
      z.object({
        key: z.string().trim().min(1),
        label: z.string().trim().min(1),
        price: z.number().min(0),
      })
    )
    .min(1),
  sortOrder: z.number().int().optional().default(0),
  isAvailable: z.boolean().optional().default(true),
});

// Auth endpoints
router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }
    const valid = await verifyAdminCredentials(String(username), String(password));
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = signAdminToken(String(username));
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 12 * 60 * 60 * 1000,
    });
    return res.json({ ok: true, username });
  } catch (err) {
    return next(err);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ ok: true });
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({ authenticated: true, username: req.admin.username });
});

// Orders management
router.get("/orders", requireAdmin, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ORDER_STATUSES.includes(String(req.query.status))) {
      filter.status = String(req.query.status);
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ orders, statuses: ORDER_STATUSES });
  } catch (err) {
    next(err);
  }
});

router.patch("/orders/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed: ${ORDER_STATUSES.join(", ")}`,
      });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

// Categories management
router.get("/categories", requireAdmin, async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post("/categories", requireAdmin, async (req, res, next) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid category data.", details: parsed.error.flatten() });
    }
    const created = await Category.create(parsed.data);
    return res.status(201).json({ category: created });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Category slug already exists." });
    }
    return next(err);
  }
});

router.patch("/categories/:id", requireAdmin, async (req, res, next) => {
  try {
    const parsed = categorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid category update.", details: parsed.error.flatten() });
    }
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: "Category not found." });
    }
    return res.json({ category: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete("/categories/:id", requireAdmin, async (req, res, next) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Category not found." });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// Menu items management
router.get("/menu", requireAdmin, async (_req, res, next) => {
  try {
    const items = await MenuItem.find().sort({ categorySlug: 1, sortOrder: 1, name: 1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post("/menu", requireAdmin, async (req, res, next) => {
  try {
    const parsed = menuItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid menu item data.", details: parsed.error.flatten() });
    }
    const created = await MenuItem.create(parsed.data);
    return res.status(201).json({ item: created });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Menu item slug already exists." });
    }
    return next(err);
  }
});

router.patch("/menu/:id", requireAdmin, async (req, res, next) => {
  try {
    const parsed = menuItemSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid menu item update.", details: parsed.error.flatten() });
    }
    const updated = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: "Menu item not found." });
    }
    return res.json({ item: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete("/menu/:id", requireAdmin, async (req, res, next) => {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Menu item not found." });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
