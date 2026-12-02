"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Link as ScrollLink } from "react-scroll";
import { FaShoppingBag } from "react-icons/fa";

import Nav from "./Nav";
import { Button } from "./ui/button";
import NavMobile from "./NavMobile";
import { useCart } from "@/context/CartContext";

const Header = () => {
  const [active, setActive] = useState(false);
  const { totalItems, openDrawer } = useCart();
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setActive(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`${
        active || !isHome ? "bg-black py-4 shadow-lg" : "bg-none py-8"
      } fixed top-0 w-full z-40 left-0 transition-all duration-200`}
    >
      <div className="container mx-auto">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <Image
              src="/logo.svg"
              width={185}
              height={36}
              alt="Chef's Station Food Court & Cafe"
              priority
            />
          </Link>

          {isHome ? (
            <Nav
              containerStyles="hidden xl:flex gap-x-10 text-white"
              linkStyles="capitalize"
            />
          ) : (
            <nav className="hidden xl:flex gap-x-10 text-white">
              <Link href="/" className="capitalize">
                Home
              </Link>
              <Link href="/#menu" className="capitalize">
                View Menu
              </Link>
              <Link href="/#deals" className="capitalize">
                Deals
              </Link>
              <Link href="/checkout" className="capitalize">
                Checkout
              </Link>
              <Link href="/reviews" className="capitalize">
                Reviews
              </Link>
            </nav>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 h-[46px] rounded transition-colors text-sm font-semibold"
            >
              <FaShoppingBag className="text-orange" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-orange text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            </button>

            {isHome ? (
              <ScrollLink to="deals" smooth={true} offset={-80}>
                <Button
                  className="rounded hidden sm:inline-flex"
                  variant="orange"
                  size="sm"
                >
                  Order Now
                </Button>
              </ScrollLink>
            ) : (
              <Link href="/#deals">
                <Button
                  className="rounded hidden sm:inline-flex"
                  variant="orange"
                  size="sm"
                >
                  View Menu
                </Button>
              </Link>
            )}

            <NavMobile
              containerStyles="xl:hidden"
              iconStyles="text-2xl mr-3 text-orange"
              linkStyles="uppercase text-lg font-medium"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
