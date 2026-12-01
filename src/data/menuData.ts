export interface ItemVariant {
  key: string;
  label: string;
  price: number;
}

export interface ApiCategory {
  _id?: string;
  slug: string;
  name: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface ApiMenuItem {
  _id?: string;
  slug: string;
  name: string;
  categorySlug: string;
  sectionType: "deal" | "pizza" | "item";
  dealGroup?: "special" | "quick" | "pizza-combo" | "weekly" | "";
  subtitle?: string;
  badge?: string;
  description?: string;
  includedItems?: string[];
  image: string;
  variants: ItemVariant[];
  sortOrder?: number;
  isAvailable?: boolean;
}

// Single frontend source for the business WhatsApp number. Override it with the
// NEXT_PUBLIC_WHATSAPP_NUMBER env var; the checkout/order flow itself always uses
// the WhatsApp URL returned by the backend, never this constant.
const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923246486020";

export const RESTAURANT_INFO = {
  name: "Chef's Station",
  subtitle: "Food Court & Cafe",
  tagline: "Tasty Food, Happy Mood!",
  pizzaTagline: "Live Pizza — First Time in Town!",
  phone: "+92 324 6486020",
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  branches: [
    {
      label: "Main Branch",
      address: "Near Taj Masjid, G Magnolia Park, Gujranwala",
    },
    {
      label: "Sub Station",
      address: "Railway Road, Gujranwala",
    },
  ],
  highlights: [
    "Fresh Dough Daily",
    "Loaded Cheese",
    "Authentic Taste",
    "Live Making",
    "Take Away & Home Delivery Available",
  ],
};

export const DELIVERY_ZONES = [
  {
    id: "near" as const,
    label: "Nearby (G Magnolia Park / Railway Road Area)",
    fee: 50,
  },
  {
    id: "standard" as const,
    label: "Gujranwala City",
    fee: 100,
  },
  {
    id: "extended" as const,
    label: "Outer Gujranwala",
    fee: 150,
  },
];

export interface FeaturedFavorite {
  id: string;
  img: string;
  title: string;
  price: string;
  category: MenuCategoryId;
}

export const FEATURED_FAVORITES: FeaturedFavorite[] = [
  {
    id: "fav-deal-1",
    img: "/menu/deal-burger-combo.jpg",
    title: "Special Deal 1 — Zinger, Shawarma, Fries & Drink",
    price: "Rs. 750",
    category: "deals",
  },
  {
    id: "fav-pizza",
    img: "/menu/pizza-live.jpg",
    title: "Chef's Station Live Pizza (11 Flavors)",
    price: "From Rs. 550",
    category: "pizza",
  },
  {
    id: "fav-matka",
    img: "/menu/fries-matka.jpg",
    title: "Deal of Monday — Loaded Cheese Matka Fries",
    price: "Rs. 649",
    category: "deals",
  },
  {
    id: "fav-shapata",
    img: "/menu/wrap-shawarma.jpg",
    title: "Fakhriya Offer — Shapata Roll",
    price: "From Rs. 470",
    category: "wraps",
  },
];

export const FALLBACK_CATEGORIES: ApiCategory[] = [
  { slug: "deals", name: "Special Deals", sortOrder: 1, isActive: true },
  { slug: "pizza", name: "Live Pizza", sortOrder: 2, isActive: true },
  { slug: "burgers", name: "Burgers", sortOrder: 3, isActive: true },
  { slug: "fries", name: "Fries & Loaded", sortOrder: 4, isActive: true },
  { slug: "wraps", name: "Wraps & Shawarma", sortOrder: 5, isActive: true },
  { slug: "sandwiches", name: "Sandwiches & Paratha", sortOrder: 6, isActive: true },
  { slug: "sides", name: "Nuggets, Wings & Cafe", sortOrder: 7, isActive: true },
];

export const FALLBACK_MENU_ITEMS: ApiMenuItem[] = [
  // Weekly & Day Offers
  {
    slug: "dotd-large-pizza",
    name: "Deal of the Day — Large Pizza",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Pizza + Burger + 1L Drink",
    badge: "Deal of the Day",
    includedItems: ["1 Large Pizza", "1 Zinger Burger", "1 Liter Cold Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1500 }],
  },
  {
    slug: "dotd-medium-pizza",
    name: "Deal of the Day — Medium Pizza",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Pizza + Patty Burger + NR",
    badge: "Deal of the Day",
    includedItems: ["1 Medium Pizza", "1 Patty Burger", "NR (Regular Drink)"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1000 }],
  },
  {
    slug: "monday-matka",
    name: "Deal of Monday — Cheese Matka Fries",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Loaded Cheese Matka Fries",
    badge: "Monday Special",
    includedItems: ["Loaded Cheese Matka Fries", "Served hot in clay matka"],
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "standard", label: "Standard", price: 649 }],
  },
  {
    slug: "wednesday-fries",
    name: "Wednesday Offer — Cheese Loaded Fries",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Valid Wednesday Night Only",
    badge: "Wednesday Night",
    includedItems: ["Cheese Loaded Fries (Wednesday Night Offer)"],
    image: "/menu/fries-matka.jpg",
    variants: [
      { key: "small", label: "Small", price: 400 },
      { key: "large", label: "Large", price: 600 },
    ],
  },
  {
    slug: "shapata-roll-offer",
    name: "Fakhriya Offer — Shapata Roll",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Now Available!",
    badge: "Fakhriya Offer",
    includedItems: ["Freshly rolled Shapata Paratha Roll"],
    image: "/menu/wrap-shawarma.jpg",
    variants: [
      { key: "medium", label: "Medium Paratha", price: 470 },
      { key: "large", label: "Large Paratha", price: 800 },
    ],
  },
  {
    slug: "cheese-wrap-sandwich",
    name: "Cheese Wrap Sandwich",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "weekly",
    subtitle: "Melty Cheese • Samosa Shape",
    badge: "Single Rs. 550",
    includedItems: [
      "Single Cheese Wrap Sandwich",
      "Melty Cheese & Juicy Filling",
      "Freshly Made",
    ],
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "single", label: "Single", price: 550 }],
  },

  // Special Deals (1 - 9)
  {
    slug: "special-1",
    name: "Special Deal 1",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["1 Zinger Burger", "1 Shawarma", "Fries", "Regular Drink"],
    image: "/menu/deal-burger-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 750 }],
  },
  {
    slug: "special-2",
    name: "Special Deal 2",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["3 Zinger Burgers", "Fries", "1 Liter Drink"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1200 }],
  },
  {
    slug: "special-3",
    name: "Special Deal 3",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["2 Zinger Burgers", "2 Shawarma", "Fries", "1.5 Liter Drink"],
    image: "/menu/deal-burger-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1450 }],
  },
  {
    slug: "special-4",
    name: "Special Deal 4",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: [
      "1 Grill / Arabic / Fillet Burger",
      "2 Zinger Burgers",
      "2 Shawarma",
      "Large Fries",
    ],
    image: "/menu/deal-burger-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1900 }],
  },
  {
    slug: "special-5",
    name: "Deal of the Day (5 Thai Zinger)",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    badge: "Deal of the Day",
    includedItems: ["5 Thai Zinger Burgers", "Fries", "1.5 Liter Drink"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2100 }],
  },
  {
    slug: "special-6",
    name: "Special Deal 6",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["3 Paratha", "3 Shawarma", "3 Zinger Burgers", "Fries"],
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2750 }],
  },
  {
    slug: "special-7",
    name: "Special Deal 7",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["1 Zinger Wrap (Medium)", "Fries", "Regular Drink"],
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 550 }],
  },
  {
    slug: "special-8",
    name: "Special Deal 8",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    includedItems: ["Double Crunch Zinger", "Fries", "Regular Drink"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 550 }],
  },
  {
    slug: "special-9",
    name: "Special Deal 9",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "special",
    badge: "Family Feast",
    includedItems: [
      "5 Zinger Burgers",
      "10 Fried Wings",
      "Large Fries",
      "1.5 Liter Drink",
    ],
    image: "/menu/deal-wings-feast.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2650 }],
  },

  // Pizza Combos & Eid Offer
  {
    slug: "pizza-deal-1",
    name: "Starter Box",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 1",
    includedItems: ["1 Zinger", "1 Small Pizza", "Fries", "Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1000 }],
  },
  {
    slug: "pizza-deal-2",
    name: "Duo Feast",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 2",
    includedItems: ["2 Zinger", "1 Medium Pizza", "Fries", "1L Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1800 }],
  },
  {
    slug: "pizza-deal-3",
    name: "Trio Party",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 3",
    includedItems: ["3 Zinger", "1 Large Pizza", "Fries", "1.5L Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2600 }],
  },
  {
    slug: "pizza-deal-4",
    name: "Family Mega Box",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 4",
    badge: "Mega Box",
    includedItems: ["3 Zinger", "1 XL Pizza", "Large Fries", "1.5L Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 3100 }],
  },
  {
    slug: "pizza-deal-5",
    name: "Double Fun Deal",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 5",
    includedItems: ["2 Zinger", "2 Small Pizza", "Fries", "1L Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1850 }],
  },
  {
    slug: "pizza-deal-6",
    name: "Ultimate Combo",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    subtitle: "Pizza Deal 6",
    badge: "Best Value",
    includedItems: ["2 Zinger", "2 Shawarma", "1 Large Pizza", "Fries", "1.5L Drink"],
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2750 }],
  },
  {
    slug: "eid-offer-1",
    name: "Special Eid Offer — Single",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    badge: "Special Eid Offer",
    includedItems: ["1 Fillet Burger"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 400 }],
  },
  {
    slug: "eid-offer-2",
    name: "Special Eid Offer — Duo",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "pizza-combo",
    badge: "Special Eid Offer",
    includedItems: ["2 Fillet Burgers", "Fries", "NR 80"],
    image: "/menu/deal-burger-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 850 }],
  },

  // Quick Deals (1 - 9)
  {
    slug: "quick-1",
    name: "Quick Deal 1",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["1 Zinger", "Fries", "NR (Regular Drink)"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 430 }],
  },
  {
    slug: "quick-2",
    name: "Quick Deal 2",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["2 Zinger", "Fries", "NR (Regular Drink)"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 800 }],
  },
  {
    slug: "quick-3",
    name: "Quick Deal 3",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["3 Zinger", "Fries", "1 Litre Drink"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1200 }],
  },
  {
    slug: "quick-4",
    name: "Quick Deal 4",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["1 Paratha", "Fries", "NR (Regular Drink)"],
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 450 }],
  },
  {
    slug: "quick-5",
    name: "Quick Deal 5",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["1 Shawarma", "Fries", "NR (Regular Drink)"],
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 400 }],
  },
  {
    slug: "quick-6",
    name: "Quick Deal 6",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["Shawarma", "Zinger", "Paratha", "Fries", "1 Litre Drink"],
    image: "/menu/deal-burger-combo.jpg",
    variants: [{ key: "standard", label: "Standard", price: 1250 }],
  },
  {
    slug: "quick-7",
    name: "Quick Deal 7",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["1 Zinger Burger", "2 Fried Wings", "Fries", "Regular Drink"],
    image: "/menu/deal-wings-feast.jpg",
    variants: [{ key: "standard", label: "Standard", price: 550 }],
  },
  {
    slug: "quick-8",
    name: "Quick Deal 8",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["Double Crunch Zinger", "Fries", "Regular Drink"],
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: 550 }],
  },
  {
    slug: "quick-9",
    name: "Quick Deal 9",
    categorySlug: "deals",
    sectionType: "deal",
    dealGroup: "quick",
    includedItems: ["5 Zinger Burgers", "10 Fried Wings", "Large Fries", "1.5 Liter Drink"],
    image: "/menu/deal-wings-feast.jpg",
    variants: [{ key: "standard", label: "Standard", price: 2650 }],
  },

  // Live Pizza (11 Flavors + Cheese Sticks)
  ...[
    { slug: "pizza-chicken-tikka", name: "Chicken Tikka Pizza", orig: [550, 1000, 1500, 1950] },
    { slug: "pizza-fajita", name: "Fajita Pizza", orig: [550, 1000, 1500, 1950] },
    { slug: "pizza-texas-bbq", name: "Texas BBQ Hot & Spicy Pizza", orig: [550, 1000, 1500, 1950] },
    { slug: "pizza-malai-boti", name: "Malai Boti Pizza", orig: [600, 1100, 1600, 2100] },
    { slug: "pizza-creamy-melt", name: "Creamy Melt Pizza", orig: [600, 1100, 1600, 2100] },
    { slug: "pizza-supreme", name: "Supreme Pizza", orig: [650, 1000, 1500, 1950] },
    { slug: "pizza-muglai", name: "Muglai Pizza", orig: [600, 1100, 1600, 2100] },
    { slug: "pizza-afghani", name: "Afghani Pizza", orig: [600, 1100, 1600, 2100] },
    {
      slug: "pizza-chefs-special",
      name: "Chef's Station Special (Customers Live Making)",
      badge: "Live Making",
      orig: [600, 1100, 1600, 2100],
      image: "/menu/deal-pizza-combo.jpg",
    },
  ].map((p) => ({
    slug: p.slug,
    name: p.name,
    categorySlug: "pizza",
    sectionType: "pizza" as const,
    badge: p.badge || "",
    image: p.image || "/menu/pizza-live.jpg",
    variants: [
      { key: "orig-small", label: "Original - Small", price: p.orig[0] },
      { key: "orig-medium", label: "Original - Medium", price: p.orig[1] },
      { key: "orig-large", label: "Original - Large", price: p.orig[2] },
      { key: "orig-xl", label: "Original - XL", price: p.orig[3] },
      { key: "baba-small", label: "Baba Style - Small", price: 850 },
      { key: "baba-medium", label: "Baba Style - Medium", price: 1300 },
      { key: "baba-large", label: "Baba Style - Large", price: 1800 },
      { key: "baba-xl", label: "Baba Style - XL", price: 2450 },
    ],
  })),
  {
    slug: "pizza-lazania",
    name: "Lazania Pizza",
    categorySlug: "pizza",
    sectionType: "pizza",
    badge: "NEW",
    image: "/menu/deal-pizza-combo.jpg",
    variants: [{ key: "orig-large", label: "Large Only", price: 1450 }],
  },
  {
    slug: "pizza-peri-peri",
    name: "Peri Peri Pizza",
    categorySlug: "pizza",
    sectionType: "pizza",
    badge: "NEW",
    image: "/menu/pizza-live.jpg",
    variants: [
      { key: "orig-medium", label: "Medium", price: 1200 },
      { key: "orig-large", label: "Large", price: 1650 },
    ],
  },
  {
    slug: "creamy-sticks",
    name: "Creamy Cheese Sticks",
    categorySlug: "pizza",
    sectionType: "item",
    image: "/menu/pizza-live.jpg",
    variants: [
      { key: "4pcs", label: "4 PCS", price: 550 },
      { key: "6pcs", label: "6 PCS", price: 700 },
      { key: "8pcs", label: "8 PCS", price: 850 },
    ],
  },
  {
    slug: "muglai-sticks",
    name: "Muglai Cheese Sticks",
    categorySlug: "pizza",
    sectionType: "item",
    image: "/menu/pizza-live.jpg",
    variants: [
      { key: "4pcs", label: "4 PCS", price: 550 },
      { key: "6pcs", label: "6 PCS", price: 700 },
      { key: "8pcs", label: "8 PCS", price: 850 },
    ],
  },

  // Burgers
  ...[
    { slug: "b-zinger", name: "Zinger Burger", price: 330 },
    { slug: "b-double-zinger", name: "Double Zinger Burger", price: 550 },
    { slug: "b-fillet", name: "Fillet Burger", price: 400 },
    { slug: "b-double-crunch", name: "Double Crunch Burger", price: 450 },
    { slug: "b-mighty", name: "Mighty Burger", price: 650, badge: "NEW" },
    { slug: "b-patty", name: "Patty Burger", price: 270 },
    { slug: "b-double-patty", name: "Double Patty Burger", price: 400 },
    { slug: "b-double-patty-cheese", name: "Double Patty Cheese Burger", price: 450 },
    { slug: "b-grill", name: "Grill Burger", price: 450 },
    { slug: "b-anda", name: "Chicken Anda Burger", price: 330 },
    { slug: "b-cheese", name: "Chicken Cheese Burger", price: 350 },
    { slug: "b-zinger-cheese", name: "Zinger Cheese Burger", price: 800 },
    { slug: "b-zinger-thai", name: "Zinger Thai Burger", price: 400 },
  ].map((b) => ({
    slug: b.slug,
    name: b.name,
    categorySlug: "burgers",
    sectionType: "item" as const,
    badge: b.badge || "",
    image: "/menu/burger-zinger.jpg",
    variants: [{ key: "standard", label: "Standard", price: b.price }],
  })),

  // Fries & Loaded
  {
    slug: "f-small",
    name: "Fries (Small)",
    categorySlug: "fries",
    sectionType: "item",
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "small", label: "Small", price: 150 }],
  },
  {
    slug: "f-medium",
    name: "Fries (Medium)",
    categorySlug: "fries",
    sectionType: "item",
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "medium", label: "Medium", price: 200 }],
  },
  {
    slug: "f-large",
    name: "Fries (Large)",
    categorySlug: "fries",
    sectionType: "item",
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "large", label: "Large", price: 250 }],
  },
  {
    slug: "f-zinger",
    name: "Zinger Fries",
    categorySlug: "fries",
    sectionType: "item",
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "standard", label: "Standard", price: 350 }],
  },
  {
    slug: "f-matka",
    name: "Matka Cheese Fries",
    categorySlug: "fries",
    sectionType: "item",
    description: "Monday Special Offer: Rs. 649",
    image: "/menu/fries-matka.jpg",
    variants: [{ key: "standard", label: "Standard", price: 750 }],
  },
  {
    slug: "f-loaded-sauces",
    name: "Loaded Fries (Sauces)",
    categorySlug: "fries",
    sectionType: "item",
    image: "/menu/fries-matka.jpg",
    variants: [
      { key: "small", label: "Small", price: 400 },
      { key: "large", label: "Large", price: 600 },
    ],
  },
  {
    slug: "f-loaded-cheese",
    name: "Cheese Loaded Fries",
    categorySlug: "fries",
    sectionType: "item",
    description: "Wednesday Night Offer: Small Rs. 400 / Large Rs. 600",
    image: "/menu/fries-matka.jpg",
    variants: [
      { key: "small", label: "Small", price: 500 },
      { key: "large", label: "Large", price: 700 },
    ],
  },

  // Wraps & Shawarma
  {
    slug: "w-zinger",
    name: "Zinger Wrap",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [
      { key: "medium", label: "Medium", price: 450 },
      { key: "large", label: "Large", price: 700 },
    ],
  },
  {
    slug: "w-fillet",
    name: "Fillet Wrap",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [
      { key: "medium", label: "Medium", price: 500 },
      { key: "large", label: "Large", price: 750 },
    ],
  },
  {
    slug: "w-grill",
    name: "Grill Wrap",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [
      { key: "medium", label: "Medium", price: 500 },
      { key: "large", label: "Large", price: 750 },
    ],
  },
  {
    slug: "w-special",
    name: "Wrap Sandwich (Special) / Cheese Wrap",
    categorySlug: "wraps",
    sectionType: "item",
    badge: "NEW",
    description: "Melty cheese, juicy filling, freshly made",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "single", label: "Single", price: 550 }],
  },
  {
    slug: "s-chicken",
    name: "Chicken Shawarma",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 280 }],
  },
  {
    slug: "s-open",
    name: "Open Shawarma + 2 Bread",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 600 }],
  },
  {
    slug: "s-grill",
    name: "Grill Shawarma",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 370 }],
  },
  {
    slug: "s-malai",
    name: "Malai Boti Shawarma",
    categorySlug: "wraps",
    sectionType: "item",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: 350 }],
  },
  {
    slug: "w-shapata",
    name: "Shapata Roll",
    categorySlug: "wraps",
    sectionType: "item",
    badge: "Fakhriya Offer",
    image: "/menu/wrap-shawarma.jpg",
    variants: [
      { key: "medium", label: "Medium Paratha", price: 470 },
      { key: "large", label: "Large Paratha", price: 800 },
    ],
  },

  // Sandwiches & Paratha
  ...[
    { slug: "sw-bbq", name: "BBQ Sandwich", price: 400 },
    { slug: "sw-grill", name: "Grill Sandwich", price: 400 },
    { slug: "sw-malai", name: "Malai Boti Sandwich", price: 400 },
    { slug: "sw-club", name: "Club Sandwich", price: 400 },
    { slug: "sw-chicken", name: "Chicken Sandwich", price: 400 },
    { slug: "p-zinger", name: "Zinger Paratha", price: 380 },
    { slug: "p-kabab", name: "Kabab Paratha", price: 350 },
    { slug: "p-chicken", name: "Chicken Paratha", price: 350 },
    { slug: "p-malai", name: "Malai Boti Paratha", price: 400, badge: "NEW" },
    { slug: "p-nuggets", name: "Nuggets Paratha", price: 350 },
  ].map((item) => ({
    slug: item.slug,
    name: item.name,
    categorySlug: "sandwiches",
    sectionType: "item" as const,
    badge: item.badge || "",
    image: "/menu/wrap-shawarma.jpg",
    variants: [{ key: "standard", label: "Standard", price: item.price }],
  })),

  // Nuggets, Wings, Add-ons & Cafe
  ...[
    { slug: "n-nuggets", name: "Nuggets (10 Pieces)", price: 500, image: "/menu/wings-nuggets.jpg" },
    { slug: "n-hotshot", name: "Hot Shot (10 Pieces)", price: 550, image: "/menu/wings-nuggets.jpg" },
    { slug: "n-finger", name: "Finger Injected Nuggets (10 Pieces)", price: 600, image: "/menu/wings-nuggets.jpg" },
    { slug: "n-cheetos", name: "Cheetos Hot Shot (10 Pieces)", price: 600, badge: "NEW", image: "/menu/wings-nuggets.jpg" },
    { slug: "n-wings", name: "Crispy Wings (10 PC's)", price: 700, image: "/menu/wings-nuggets.jpg" },
    { slug: "c-tea", name: "Tea", price: 120, image: "/menu/wings-nuggets.jpg" },
    { slug: "c-qahwa", name: "Qahwa + Green Tea", price: 70, image: "/menu/wings-nuggets.jpg" },
    { slug: "c-coffee", name: "Coffee (Light & Strong)", price: 200, image: "/menu/wings-nuggets.jpg" },
    { slug: "a-cheese", name: "Add-on: Extra Cheese", price: 50, image: "/menu/fries-matka.jpg" },
    { slug: "a-sauce", name: "Add-on: Extra Sauce", price: 60, image: "/menu/fries-matka.jpg" },
    { slug: "a-bread", name: "Add-on: Bread (1 Piece)", price: 50, image: "/menu/wrap-shawarma.jpg" },
    { slug: "a-drink", name: "Add-on: Cold Drink", price: 80, image: "/menu/deal-burger-combo.jpg" },
    { slug: "a-fries-refill", name: "Add-on: Fries (Refill)", price: 100, image: "/menu/fries-matka.jpg" },
  ].map((item) => ({
    slug: item.slug,
    name: item.name,
    categorySlug: "sides",
    sectionType: "item" as const,
    badge: item.badge || "",
    image: item.image,
    variants: [{ key: "standard", label: "Standard", price: item.price }],
  })),
];

/* ------------------------------------------------------------------ */
/* Storefront view helpers (single source of truth: FALLBACK data)     */
/* ------------------------------------------------------------------ */

export type MenuCategoryId =
  | "deals"
  | "pizza"
  | "burgers"
  | "fries"
  | "wraps"
  | "sandwiches"
  | "sides";

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
}

export type DealGroup = "weekly" | "special" | "pizza-combo" | "quick";

export interface DealItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  items: string[];
  price: string;
  image: string;
  group: DealGroup;
  variants: ItemVariant[];
}

export interface PizzaPricing {
  small?: number;
  medium?: number;
  large?: number;
  xl?: number;
}

export interface PizzaMenuItem {
  id: string;
  name: string;
  image: string;
  tag?: string;
  original: PizzaPricing;
  babaStyle?: PizzaPricing;
  variants: ItemVariant[];
}

export interface CheeseStickItem {
  id: string;
  name: string;
  image: string;
  sizes: { label: string; price: string }[];
  variants: ItemVariant[];
}

export interface ALACarteItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  image: string;
  price: string;
  badge?: string;
  description?: string;
  variants: ItemVariant[];
}

function formatVariantPrice(variants: ItemVariant[]): string {
  if (variants.length === 0) return "";
  const prices = variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `Rs. ${min}` : `Rs. ${min} – Rs. ${max}`;
}

function pricingFromVariants(
  variants: ItemVariant[],
  prefix: string
): PizzaPricing {
  const pricing: PizzaPricing = {};
  variants.forEach((v) => {
    if (v.key === `${prefix}-small`) pricing.small = v.price;
    if (v.key === `${prefix}-medium`) pricing.medium = v.price;
    if (v.key === `${prefix}-large`) pricing.large = v.price;
    if (v.key === `${prefix}-xl`) pricing.xl = v.price;
  });
  return pricing;
}

export const MENU_CATEGORIES: MenuCategory[] = FALLBACK_CATEGORIES.map((c) => ({
  id: c.slug as MenuCategoryId,
  label: c.name,
}));

export const DEALS_DATA: DealItem[] = FALLBACK_MENU_ITEMS.filter(
  (i) => i.sectionType === "deal"
).map((i) => ({
  id: i.slug,
  title: i.name,
  subtitle: i.subtitle,
  badge: i.badge,
  items: i.includedItems ?? [],
  price: formatVariantPrice(i.variants),
  image: i.image,
  group: (i.dealGroup || "special") as DealGroup,
  variants: i.variants,
}));

export const PIZZA_MENU: PizzaMenuItem[] = FALLBACK_MENU_ITEMS.filter(
  (i) => i.sectionType === "pizza"
).map((i) => {
  const babaStyle = pricingFromVariants(i.variants, "baba");
  return {
    id: i.slug,
    name: i.name,
    image: i.image,
    tag: i.badge || undefined,
    original: pricingFromVariants(i.variants, "orig"),
    babaStyle: Object.keys(babaStyle).length > 0 ? babaStyle : undefined,
    variants: i.variants,
  };
});

export const CHEESE_STICKS: CheeseStickItem[] = FALLBACK_MENU_ITEMS.filter(
  (i) => i.slug === "creamy-sticks" || i.slug === "muglai-sticks"
).map((i) => ({
  id: i.slug,
  name: i.name,
  image: i.image,
  sizes: i.variants.map((v) => ({ label: v.label, price: `Rs. ${v.price}` })),
  variants: i.variants,
}));

const A_LA_CARTE_CATEGORIES: MenuCategoryId[] = [
  "burgers",
  "fries",
  "wraps",
  "sandwiches",
  "sides",
];

export const A_LA_CARTE_ITEMS: ALACarteItem[] = FALLBACK_MENU_ITEMS.filter(
  (i) =>
    i.sectionType === "item" &&
    A_LA_CARTE_CATEGORIES.includes(i.categorySlug as MenuCategoryId)
).map((i) => ({
  id: i.slug,
  name: i.name,
  category: i.categorySlug as MenuCategoryId,
  image: i.image,
  price: formatVariantPrice(i.variants),
  badge: i.badge || undefined,
  description: i.description,
  variants: i.variants,
}));
