"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import { FaMotorcycle, FaShoppingBag, FaStore } from "react-icons/fa";
import { fadeIn } from "../../variants";
import { Button } from "./ui/button";
import { useCart } from "@/context/CartContext";
import { RESTAURANT_INFO } from "@/data/menuData";

const OrderBanner = () => {
  const { totalItems, openDrawer } = useCart();

  return (
    <motion.section
      variants={fadeIn("up", 0.3)}
      initial="hidden"
      whileInView={"show"}
      viewport={{ once: false, amount: 0.2 }}
      id="order-cta"
      style={{
        backgroundImage:
          "linear-gradient(rgba(27, 33, 28, 0.72), rgba(27, 33, 28, 0.85)), url('/menu/deal-wings-feast.jpg')",
      }}
      className="xl:my-24 py-20 px-6 bg-cover bg-center text-white"
    >
      <div className="container mx-auto">
        <div className="bg-black/95 border border-white/10 p-8 md:p-14 max-w-[920px] mx-auto shadow-2xl">
          <p className="text-orange text-xs font-semibold uppercase tracking-widest mb-3">
            Takeaway &amp; Home Delivery Only
          </p>
          <h2 className="text-white mb-4">
            Craving Fresh Live Pizza or a Crispy Zinger? Order Online Now!
          </h2>
          <p className="text-white/75 mb-8 max-w-2xl">
            Add your favorite deals, pizzas, burgers, and loaded matka fries to
            your cart, choose Home Delivery or Takeaway Pickup, and send your
            order directly to Chef&apos;s Station via WhatsApp.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-sm">
            <div className="bg-white/5 border border-white/10 p-4 rounded flex items-start gap-3">
              <FaMotorcycle className="text-orange text-xl mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-white">Home Delivery</div>
                <div className="text-white/70 text-xs mt-1">
                  Rs. 50 – Rs. 150 based on your Gujranwala location
                </div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded flex items-start gap-3">
              <FaStore className="text-green text-xl mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-white">Takeaway / Pickup</div>
                <div className="text-white/70 text-xs mt-1">
                  {RESTAURANT_INFO.branches.map((b) => b.address).join(" • ")}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ScrollLink to="deals" smooth={true} offset={-80}>
              <Button variant="orange" className="rounded">
                View Menu &amp; Order
              </Button>
            </ScrollLink>
            <Button
              type="button"
              variant="default"
              className="rounded"
              onClick={openDrawer}
            >
              <FaShoppingBag className="mr-2" />
              Open Cart ({totalItems})
            </Button>
            {totalItems > 0 && (
              <Link href="/checkout">
                <Button
                  type="button"
                  variant="input"
                  className="rounded border-orange text-orange hover:bg-orange hover:text-white"
                >
                  Proceed to Checkout
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default OrderBanner;
