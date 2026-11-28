/* eslint-disable react/no-unescaped-entities */
"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import { fadeIn } from "../../variants";
import { Button } from "./ui/button";
import { RESTAURANT_INFO } from "@/data/menuData";

const About = () => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section
      className="grid grid-cols-1 xl:grid-cols-2 gap-x-[74px] p-8 md:p-12 xl:p-0 items-center my-12"
      id="about"
    >
      <motion.div
        variants={fadeIn("up", 0.3)}
        initial="hidden"
        whileInView={"show"}
        viewport={{ once: false, amount: 0.3 }}
        className="xl:pl-[135px]"
      >
        <h1 className="mb-8">
          Let's Talk about <span className="text-orange">Chef's Station</span>
        </h1>
        <p className="mb-6">
          Chef's Station Food Court & Cafe brings bold, freshly prepared fast
          food to Gujranwala with our signature{" "}
          <strong>Live Pizza — First Time in Town!</strong> Every pizza is made
          with fresh daily dough, generous melted cheese, and authentic Pakistani
          and continental flavors right before your eyes.
        </p>

        <p className="mb-8">
          From crispy Zinger & Thai Zinger burgers to steaming clay-pot Loaded
          Cheese Matka Fries, flaky Shapata Paratha Rolls, Shawarmas, Wings, and
          freshly brewed Tea & Coffee, we serve big portions and unbeatable value
          deals for friends and families.
        </p>

        {showDetails && (
          <div className="mb-8 p-5 bg-white shadow-lg border-l-4 border-orange text-sm space-y-2">
            <p className="font-semibold text-black leading-6">
              Our Gujranwala Locations:
            </p>
            {RESTAURANT_INFO.branches.map((b) => (
              <p key={b.label} className="leading-6 text-black/80">
                • <strong>{b.label}:</strong> {b.address}
              </p>
            ))}
            <p className="leading-6 text-green font-medium pt-1">
              {RESTAURANT_INFO.highlights.join(" • ")}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-4">
          <Button type="button" onClick={() => setShowDetails((prev) => !prev)}>
            {showDetails ? "Show less" : "Read more"}
          </Button>
          <ScrollLink to="deals" smooth={true} offset={-80}>
            <Button variant="orange" type="button">
              Explore Deals
            </Button>
          </ScrollLink>
        </div>
      </motion.div>

      <motion.div
        variants={fadeIn("center", 0.2)}
        initial="hidden"
        whileInView={"show"}
        viewport={{ once: false, amount: 0.2 }}
        className="mt-10 xl:mt-0 xl:pr-12"
      >
        <div className="overflow-hidden shadow-2xl">
          <Image
            src="/menu/deal-pizza-combo.jpg"
            width={705}
            height={705}
            alt="Chef's Station freshly baked pizza, crispy zinger burger and golden fries"
            className="w-full h-auto object-cover"
          />
        </div>
      </motion.div>
    </section>
  );
};

export default About;
