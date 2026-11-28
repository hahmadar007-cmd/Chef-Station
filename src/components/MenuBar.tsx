"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import { IoIosArrowRoundForward } from "react-icons/io";

import { fadeIn } from "../../variants";
import {
  A_LA_CARTE_ITEMS,
  CHEESE_STICKS,
  DEALS_DATA,
  FEATURED_FAVORITES,
  MENU_CATEGORIES,
  MenuCategoryId,
  PIZZA_MENU,
} from "@/data/menuData";

type DealFilter = "all" | "weekly" | "special" | "pizza-combo" | "quick";

const DEAL_SUBFILTERS: { id: DealFilter; label: string }[] = [
  { id: "all", label: "All Deals" },
  { id: "weekly", label: "Day & Weekly Offers" },
  { id: "special", label: "Special Deals (1–9)" },
  { id: "pizza-combo", label: "Pizza Combos & Eid" },
  { id: "quick", label: "Quick Deals (1–9)" },
];

const MenuBar = () => {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>("deals");
  const [dealFilter, setDealFilter] = useState<DealFilter>("all");
  const [pizzaRange, setPizzaRange] = useState<"original" | "baba">("original");

  const filteredDeals =
    dealFilter === "all"
      ? DEALS_DATA
      : DEALS_DATA.filter((d) => d.group === dealFilter);

  const filteredItems = A_LA_CARTE_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const selectCategory = (cat: MenuCategoryId) => {
    setActiveCategory(cat);
  };

  return (
    <section className="relative py-12 xl:py-24 bg-menu bg-no-repeat" id="menu">
      <div className="container mx-auto">
        {/* Top Section Header (Preserves original alignment & motion) */}
        <motion.div
          variants={fadeIn("left", 0.3)}
          initial="hidden"
          whileInView={"show"}
          viewport={{ once: false, amount: 0.2 }}
          className="max-w-[570px] mx-auto text-center xl:text-right"
        >
          <div>
            <h2 className="mb-3">Favorite Menu</h2>
            <ScrollLink
              to="deals"
              smooth={true}
              offset={-80}
              className="text-green hover:text-orange flex justify-center items-center mb-16 xl:justify-end cursor-pointer font-medium"
            >
              view all deals & menu
              <IoIosArrowRoundForward className="text-3xl" />
            </ScrollLink>
          </div>
        </motion.div>

        {/* Signature 4-Card Featured Row (Exact original grid & hover card styling) */}
        <motion.div
          variants={fadeIn("up", 0.3)}
          initial="hidden"
          whileInView={"show"}
          viewport={{ once: false, amount: 0.2 }}
          className="grid grid-cols-1 gap-[30px] md:grid-cols-2 lg:grid-cols-4 md:gap-[20px] xl:grid-cols-4 mb-20"
        >
          {FEATURED_FAVORITES.map((item) => (
            <ScrollLink
              key={item.id}
              to="deals"
              smooth={true}
              offset={-80}
              onClick={() => selectCategory(item.category)}
              className="max-w-[270px] w-full bg-white shadow-2xl mx-auto xl:mx-0 group cursor-pointer block"
            >
              <div className="overflow-hidden aspect-square relative">
                <Image
                  className="group-hover:scale-110 transition-all duration-300 object-cover w-full h-full"
                  src={item.img}
                  width={270}
                  height={270}
                  alt={item.title}
                />
              </div>
              <div className="pt-[20px] pb-[28px] px-[26px]">
                <h3 className="font-poppins text-black text-[17px] leading-6 font-semibold mb-[12px] group-hover:text-orange transition-colors">
                  {item.title}
                </h3>
                <div className="text-xl font-poppins font-semibold text-orange">
                  {item.price}
                </div>
              </div>
            </ScrollLink>
          ))}
        </motion.div>

        {/* Full Interactive Visual Deals & Category Menu */}
        <div id="deals" className="pt-8 border-t border-black/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-orange font-semibold uppercase tracking-widest text-xs mb-2">
                Chef&apos;s Station &bull; Gujranwala
              </p>
              <h2 className="text-black">Special Deals & Full Menu</h2>
            </div>
            <p className="text-sm text-black/70 max-w-md">
              Fresh dough daily, loaded cheese & live pizza making. Takeaway and
              home delivery available across Gujranwala.
            </p>
          </div>

          {/* Primary Category Filter Tabs */}
          <div className="flex flex-wrap gap-2.5 mb-8">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-5 py-2.5 rounded text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-orange text-white shadow-md"
                      : "bg-white text-black hover:bg-black hover:text-white border border-black/10"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* DEALS VIEW */}
          {activeCategory === "deals" && (
            <div>
              {/* Sub-filter pills for Deals */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex flex-wrap gap-2">
                  {DEAL_SUBFILTERS.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setDealFilter(sub.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        dealFilter === sub.id
                          ? "bg-black text-white"
                          : "bg-white/90 text-black/75 hover:bg-green hover:text-white border border-black/10"
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-medium bg-green/15 text-black px-3 py-1.5 rounded-full">
                  Upgrade Offer: Upgrade to Loaded Fries with any deal!
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[24px]">
                {filteredDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-white shadow-xl group flex flex-col justify-between overflow-hidden border border-black/5"
                  >
                    <div>
                      <div className="overflow-hidden aspect-square relative">
                        <Image
                          src={deal.image}
                          width={400}
                          height={400}
                          alt={deal.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-300"
                        />
                        {deal.badge && (
                          <span className="absolute top-3 left-3 bg-orange text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded shadow">
                            {deal.badge}
                          </span>
                        )}
                      </div>

                      <div className="p-5 pb-3">
                        {deal.subtitle && (
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-green mb-1">
                            {deal.subtitle}
                          </p>
                        )}
                        <h3 className="font-poppins text-black text-[17px] leading-6 font-bold mb-3">
                          {deal.title}
                        </h3>
                        <ul className="space-y-1.5 text-sm text-black/75">
                          {deal.items.map((line, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-orange font-bold leading-5">
                                •
                              </span>
                              <span className="leading-5">{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="px-5 py-4 mt-2 border-t border-black/5 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wider text-black/50 font-medium">
                        Deal Price
                      </span>
                      <span className="text-xl font-poppins font-bold text-orange">
                        {deal.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LIVE PIZZA VIEW */}
          {activeCategory === "pizza" && (
            <div>
              <div className="bg-black text-white p-6 rounded mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <span className="text-orange text-xs font-bold uppercase tracking-widest">
                    Live Pizza — First Time in Town!
                  </span>
                  <h3 className="text-white text-xl mt-1">
                    Come Fast & Enjoy Freshly Made Pizza As You Want!
                  </h3>
                </div>
                <div className="flex items-center gap-2 bg-white/10 p-1 rounded self-start">
                  <button
                    type="button"
                    onClick={() => setPizzaRange("original")}
                    className={`px-4 py-2 rounded text-xs font-semibold transition-colors ${
                      pizzaRange === "original"
                        ? "bg-orange text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    Original Price
                  </button>
                  <button
                    type="button"
                    onClick={() => setPizzaRange("baba")}
                    className={`px-4 py-2 rounded text-xs font-semibold transition-colors ${
                      pizzaRange === "baba"
                        ? "bg-orange text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    Same Like Baba Pizza (NEW)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[24px] mb-12">
                {PIZZA_MENU.map((pizza) => {
                  const activePricing =
                    pizzaRange === "baba" && pizza.babaStyle
                      ? pizza.babaStyle
                      : pizza.original;
                  return (
                    <div
                      key={pizza.id}
                      className="bg-white shadow-xl group overflow-hidden border border-black/5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="overflow-hidden aspect-square relative">
                          <Image
                            src={pizza.image}
                            width={400}
                            height={400}
                            alt={pizza.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-all duration-300"
                          />
                          <span className="absolute top-3 left-3 bg-black/85 text-white text-xs font-bold px-2.5 py-1 rounded">
                            #{pizza.id}
                          </span>
                          {pizza.tag && (
                            <span className="absolute top-3 right-3 bg-orange text-white text-[11px] font-bold uppercase px-2.5 py-1 rounded">
                              {pizza.tag}
                            </span>
                          )}
                        </div>
                        <div className="p-5">
                          <h3 className="font-poppins text-black text-[17px] leading-6 font-bold mb-3">
                            {pizza.name}
                          </h3>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {activePricing.small && (
                              <div className="bg-body/60 px-2.5 py-1.5 rounded flex justify-between">
                                <span className="text-black/70 font-medium">
                                  Small
                                </span>
                                <span className="font-bold text-orange">
                                  Rs. {activePricing.small}
                                </span>
                              </div>
                            )}
                            {activePricing.medium && (
                              <div className="bg-body/60 px-2.5 py-1.5 rounded flex justify-between">
                                <span className="text-black/70 font-medium">
                                  Medium
                                </span>
                                <span className="font-bold text-orange">
                                  Rs. {activePricing.medium}
                                </span>
                              </div>
                            )}
                            {activePricing.large && (
                              <div className="bg-body/60 px-2.5 py-1.5 rounded flex justify-between">
                                <span className="text-black/70 font-medium">
                                  Large
                                </span>
                                <span className="font-bold text-orange">
                                  Rs. {activePricing.large}
                                </span>
                              </div>
                            )}
                            {activePricing.xl && (
                              <div className="bg-body/60 px-2.5 py-1.5 rounded flex justify-between">
                                <span className="text-black/70 font-medium">
                                  XL
                                </span>
                                <span className="font-bold text-orange">
                                  Rs. {activePricing.xl}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cheese Sticks Row */}
              <h3 className="font-lora text-2xl text-black mb-5">
                Cheese Sticks
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CHEESE_STICKS.map((stick) => (
                  <div
                    key={stick.id}
                    className="bg-white shadow-xl p-5 flex flex-col sm:flex-row items-center gap-5 border border-black/5"
                  >
                    <div className="w-28 h-28 shrink-0 overflow-hidden rounded">
                      <Image
                        src={stick.image}
                        width={112}
                        height={112}
                        alt={stick.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 w-full">
                      <h4 className="font-poppins font-bold text-lg text-black mb-3">
                        {stick.name}
                      </h4>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {stick.sizes.map((s) => (
                          <div
                            key={s.label}
                            className="bg-body/60 p-2 rounded text-center"
                          >
                            <div className="text-black/70 font-medium">
                              {s.label}
                            </div>
                            <div className="text-orange font-bold mt-0.5">
                              {s.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ALL OTHER À LA CARTE CATEGORIES */}
          {activeCategory !== "deals" && activeCategory !== "pizza" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[24px]">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white shadow-xl group overflow-hidden border border-black/5 flex flex-col justify-between"
                >
                  <div>
                    <div className="overflow-hidden aspect-square relative">
                      <Image
                        src={item.image}
                        width={320}
                        height={320}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-all duration-300"
                      />
                      {item.badge && (
                        <span className="absolute top-3 left-3 bg-orange text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded shadow">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-poppins text-black text-[17px] leading-6 font-semibold mb-2">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-green font-medium leading-5 mb-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <div className="text-lg font-poppins font-bold text-orange">
                      {item.price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MenuBar;
