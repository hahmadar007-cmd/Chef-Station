/* eslint-disable react/no-unescaped-entities */
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import { fadeIn } from "../../variants";
import { Button } from "./ui/button";

const Hero = () => {
  return (
    <section
      className="bg-hero bg-no-repeat bg-cover relative xl:h-[1098px] py-36 pb-28 xl:py-0"
      id="home"
    >
      <div className="container mx-auto">
        <div className="flex flex-col xl:flex-row items-center xl:h-[960px] gap-12">
          {/* Hero text */}
          <div className="w-full xl:max-w-[480px] text-center xl:text-left z-10">
            <motion.h1
              variants={fadeIn("down", 0.4)}
              initial="hidden"
              whileInView={"show"}
              viewport={{ once: false, amount: 0.4 }}
              className="text-white mb-6"
            >
              Tasty Food, <br /> Happy Mood
            </motion.h1>

            <motion.p
              variants={fadeIn("down", 0.2)}
              initial="hidden"
              whileInView={"show"}
              viewport={{ once: false, amount: 0.4 }}
              className="text-white font-semibold mb-6"
            >
              by: <span className="text-orange">Chef's Station</span>{" "}
              <span className="text-white/60 text-sm font-normal">
                • Food Court & Cafe, Gujranwala
              </span>
            </motion.p>

            <motion.p
              variants={fadeIn("down", 0.6)}
              initial="hidden"
              whileInView={"show"}
              viewport={{ once: false, amount: 0.4 }}
              className="text-white/80 mb-10 max-w-lg mx-auto xl:max-w-none xl:mx-0"
            >
              Freshly baked live pizza right before your eyes, crispy golden
              Zinger burgers, loaded cheese matka fries, shawarmas, and sizzling
              paratha rolls — crafted fresh daily at G Magnolia Park & Railway
              Road.
            </motion.p>

            <motion.div
              variants={fadeIn("down", 0.8)}
              initial="hidden"
              whileInView={"show"}
              viewport={{ once: false, amount: 0.4 }}
              className="flex flex-wrap items-center justify-center xl:justify-start gap-4"
            >
              <ScrollLink to="deals" smooth={true} offset={-80}>
                <Button className="transition hover:ease-in-out duration-500 rounded">
                  View Deals
                </Button>
              </ScrollLink>
              <ScrollLink to="menu" smooth={true} offset={-50}>
                <Button
                  variant="orange"
                  className="transition hover:ease-in-out duration-500 rounded"
                >
                  Let's eat
                </Button>
              </ScrollLink>
            </motion.div>
          </div>

          {/* Main Signature Fast-Food Platter Image */}
          <motion.div
            variants={fadeIn("up", 0.8)}
            initial="hidden"
            whileInView={"show"}
            viewport={{ once: false, amount: 0.3 }}
            className="flex xl:absolute xl:top-[175px] xl:right-6 justify-center"
          >
            <div className="relative w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] xl:w-[640px] xl:h-[640px] rounded-full overflow-hidden shadow-2xl border-4 border-orange/25">
              <Image
                src="/hero/platter.jpg"
                fill
                sizes="(max-width: 640px) 300px, (max-width: 1200px) 420px, 640px"
                alt="Chef's Station signature crispy zinger burger, chicken tikka pizza slices, and seasoned fries platter"
                className="object-cover"
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Secondary decorative fast-food accent (desktop, matching original staggered silhouette) */}
      <motion.div
        variants={fadeIn("up", 1.2)}
        initial="hidden"
        whileInView={"show"}
        viewport={{ once: false, amount: 0.1 }}
        className="hidden xl:flex xl:relative xl:-top-32 xl:left-10 w-[300px] h-[300px] rounded-full overflow-hidden shadow-2xl border-4 border-white/15"
      >
        <Image
          src="/menu/fries-matka.jpg"
          fill
          sizes="300px"
          alt="Chef's Station Loaded Cheese Matka Fries"
          className="object-cover"
        />
      </motion.div>
    </section>
  );
};

export default Hero;
