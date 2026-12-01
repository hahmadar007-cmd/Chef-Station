require("dotenv").config();
const { connectDatabase } = require("./config/db");
const Category = require("./models/Category");
const MenuItem = require("./models/MenuItem");
const { SEED_CATEGORIES, SEED_MENU_ITEMS } = require("./data/seedMenu");

async function seedIfEmpty({ force = false } = {}) {
  try {
    const catCount = await Category.countDocuments();
    const itemCount = await MenuItem.countDocuments();

    if (!force && catCount > 0 && itemCount > 0) {
      return { seeded: false, categories: catCount, items: itemCount };
    }

    for (const cat of SEED_CATEGORIES) {
      await Category.findOneAndUpdate(
        { slug: cat.slug },
        { $set: cat },
        { upsert: true, new: true }
      );
    }

    for (const item of SEED_MENU_ITEMS) {
      await MenuItem.findOneAndUpdate(
        { slug: item.slug },
        { $set: { ...item, isAvailable: true } },
        { upsert: true, new: true }
      );
    }

    return {
      seeded: true,
      categories: SEED_CATEGORIES.length,
      items: SEED_MENU_ITEMS.length,
    };
  } catch (err) {
    err.category = err.category || "database_seeding";
    console.error(
      `[seed] Database seeding failed (${err.name || "Error"}, code=${
        err.code || "none"
      }): ${err.message}`
    );
    throw err;
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDatabase();
      const result = await seedIfEmpty({ force: true });
      console.log("Database seed complete:", result);
      process.exit(0);
    } catch (err) {
      console.error("Database seed failed:", err);
      process.exit(1);
    }
  })();
}

module.exports = { seedIfEmpty };
