/* eslint-disable react/no-unescaped-entities */
"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { fadeIn } from "../../variants";
import Link from "next/link";
import { Link as ScrollLink } from "react-scroll";
import { FaPhoneAlt, FaWhatsapp, FaMapMarkerAlt } from "react-icons/fa";
import { RESTAURANT_INFO } from "@/data/menuData";

const Footer = () => {
  return (
    <motion.footer
      id="more"
      variants={fadeIn("up", 0.3)}
      initial="hidden"
      whileInView={"show"}
      viewport={{ once: false, amount: 0.2 }}
      className="bg-footer bg-cover bg-no-repeat pt-16 text-white mt-20"
    >
      <div className="container mx-auto">
        <div className="flex flex-col justify-between xl:flex-row gap-10">
          {/* Logo & Tagline */}
          <div className="w-full xl:w-[300px] mb-4 xl:mb-0">
            <Link href="/">
              <Image
                src="/logo.svg"
                width={190}
                height={36}
                alt="Chef's Station Food Court & Cafe"
              />
            </Link>
            <p className="text-white/75 text-sm leading-6 mt-4">
              {RESTAURANT_INFO.tagline} Fresh Dough Daily • Loaded Cheese •
              Live Pizza Making • Take Away & Home Delivery Available.
            </p>
          </div>

          {/* 3-Column Footer Grid */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-[40px] mb-10 xl:mb-16">
            {/* Branches */}
            <div>
              <h4 className="font-semibold text-orange mb-5">Our Branches</h4>
              <ul className="flex flex-col gap-y-4 text-sm text-white/85">
                {RESTAURANT_INFO.branches.map((branch) => (
                  <li key={branch.label} className="flex items-start gap-2.5">
                    <FaMapMarkerAlt className="text-orange mt-1 shrink-0" />
                    <span>
                      <strong className="text-white">{branch.label}:</strong>{" "}
                      {branch.address}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Menu Shortcuts */}
            <div>
              <h4 className="font-semibold text-orange mb-5">Menu & Deals</h4>
              <ul className="flex flex-col gap-y-3 text-sm">
                <li>
                  <ScrollLink to="deals" smooth={true} offset={-80}>
                    Special Deals (Deals 1–9 & Combos)
                  </ScrollLink>
                </li>
                <li>
                  <ScrollLink to="menu" smooth={true} offset={-50}>
                    Live Pizza — 11 Signature Flavors
                  </ScrollLink>
                </li>
                <li>
                  <ScrollLink to="deals" smooth={true} offset={-80}>
                    Zinger Burgers, Wraps & Shapata Roll
                  </ScrollLink>
                </li>
                <li>
                  <ScrollLink to="deals" smooth={true} offset={-80}>
                    Loaded Cheese Matka Fries & Wings
                  </ScrollLink>
                </li>
                <li>
                  <Link href="/reviews">Customer Reviews</Link>
                </li>
              </ul>
            </div>

            {/* Order & Contact */}
            <div>
              <h4 className="font-semibold text-orange mb-5">
                Order & Delivery
              </h4>
              <div className="flex flex-col gap-y-4 text-sm">
                <a
                  href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3 text-white hover:text-orange"
                >
                  <FaPhoneAlt className="text-orange" />
                  <span>{RESTAURANT_INFO.phone}</span>
                </a>
                <a
                  href={RESTAURANT_INFO.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-green hover:bg-orange text-white font-semibold px-4 py-3 rounded transition-colors w-fit"
                >
                  <FaWhatsapp className="text-lg" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="py-5 border-t border-white/10">
          <p className="text-white/60 text-center text-sm">
            Copyright &copy; Chef's Station 2026 • Food Court & Cafe, Gujranwala
          </p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
