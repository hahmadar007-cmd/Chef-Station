const express = require("express");
const Category = require("../models/Category");
const MenuItem = require("../models/MenuItem");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();

// GET /api/categories - active food categories
router.get("/categories", requireDatabase, async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// GET /api/menu - active categories and available menu items
router.get("/menu", requireDatabase, async (req, res, next) => {
  try {
    const { category } = req.query;
    const itemFilter = { isAvailable: true };
    if (category && typeof category === "string") {
      itemFilter.categorySlug = category.toLowerCase().trim();
    }

    const [categories, items] = await Promise.all([
      Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
      MenuItem.find(itemFilter).sort({ sortOrder: 1, name: 1 }).lean(),
    ]);

    res.json({ categories, items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
