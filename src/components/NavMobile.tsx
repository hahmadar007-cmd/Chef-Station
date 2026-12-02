"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { RiMenu2Line, RiHomeFill } from "react-icons/ri";
import { IoCloseOutline } from "react-icons/io5";
import { BiSolidFoodMenu, BiSolidOffer } from "react-icons/bi";
import { FaUsers, FaEnvelope, FaShoppingBag, FaStar } from "react-icons/fa";
import { Link as ScrollLink } from "react-scroll";
import Image from "next/image";
import Link from "next/link";
import { Button } from "./ui/button";
import { useCart } from "@/context/CartContext";

const links = [
  { icon: <RiHomeFill />, path: "home", name: "home", offset: 0 },
  { icon: <BiSolidFoodMenu />, path: "menu", name: "view menu", offset: -50 },
  { icon: <BiSolidOffer />, path: "deals", name: "deals", offset: -80 },
  { icon: <FaUsers />, path: "about", name: "about", offset: -50 },
  { icon: <FaEnvelope />, path: "more", name: "contact", offset: 0 },
];

const NavMobile = ({
  containerStyles,
  iconStyles,
  linkStyles,
}: {
  containerStyles: string;
  iconStyles: string;
  linkStyles: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div className={`${containerStyles}`}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer outline-none"
        aria-label="Open navigation menu"
      >
        <RiMenu2Line className="text-3xl text-white transition-all" />
      </div>

      <aside
        className={`${
          isOpen ? "right-0" : "-right-full"
        } bg-black fixed z-50 w-full p-10 bottom-0 top-0 transition-all duration-500`}
      >
        <div className="flex flex-col items-center justify-between h-full">
          <div
            onClick={() => setIsOpen(false)}
            className="cursor-pointer text-4xl text-white absolute flex w-10 h-10 left-8 top-8 items-center bg-green justify-center rounded-lg"
            aria-label="Close navigation menu"
          >
            <IoCloseOutline />
          </div>

          <Link href="/" onClick={() => setIsOpen(false)}>
            <Image
              className="mt-1"
              src="/logo.svg"
              width={185}
              height={36}
              alt="Chef's Station"
            />
          </Link>

          <div className="flex flex-col gap-y-7">
            {links.map((link, index) =>
              isHome ? (
                <ScrollLink
                  className="flex items-center text-white"
                  key={index}
                  to={link.path}
                  offset={link.offset}
                  smooth={true}
                  onClick={() => setIsOpen(false)}
                >
                  <div className={`${iconStyles}`}>{link.icon}</div>
                  <div className={`${linkStyles}`}>{link.name}</div>
                </ScrollLink>
              ) : (
                <Link
                  className="flex items-center text-white"
                  key={index}
                  href={`/#${link.path}`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className={`${iconStyles}`}>{link.icon}</div>
                  <div className={`${linkStyles}`}>{link.name}</div>
                </Link>
              )
            )}

            <Link
              className="flex items-center text-white"
              href="/reviews"
              onClick={() => setIsOpen(false)}
            >
              <div className={`${iconStyles}`}>
                <FaStar />
              </div>
              <div className={`${linkStyles}`}>reviews</div>
            </Link>
          </div>

          <div className="flex flex-col gap-3 w-full max-w-[260px]">
            <Button
              type="button"
              variant="default"
              className="rounded w-full"
              onClick={() => {
                setIsOpen(false);
                openDrawer();
              }}
            >
              <FaShoppingBag className="mr-2" />
              Cart ({totalItems})
            </Button>

            {isHome ? (
              <ScrollLink
                to="deals"
                smooth
                offset={-80}
                onClick={() => setIsOpen(false)}
              >
                <Button className="rounded w-full" variant="orange">
                  Order Now
                </Button>
              </ScrollLink>
            ) : (
              <Link href="/checkout" onClick={() => setIsOpen(false)}>
                <Button className="rounded w-full" variant="orange">
                  Checkout
                </Button>
              </Link>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default NavMobile;
