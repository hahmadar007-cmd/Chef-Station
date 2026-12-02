import { Link } from "react-scroll";
import NextLink from "next/link";

const links = [
  { path: "home", name: "Home", offset: -50 },
  { path: "menu", name: "Menu", offset: -50 },
  { path: "deals", name: "Deals", offset: -80 },
  { path: "order-cta", name: "Order Online", offset: -80 },
  { path: "about", name: "About", offset: -120 },
  { path: "more", name: "Contact", offset: 0 },
];

const Nav = ({
  containerStyles,
  linkStyles,
}: {
  containerStyles: string;
  linkStyles: string;
}) => {
  return (
    <nav className={`${containerStyles}`}>
      {links.map((link, index) => (
        <Link
          key={index}
          to={link.path}
          spy={true}
          smooth={true}
          offset={link.offset}
          duration={500}
          className={`${linkStyles}`}
        >
          {link.name}
        </Link>
      ))}
      <NextLink href="/reviews" className={`${linkStyles}`}>
        Reviews
      </NextLink>
    </nav>
  );
};

export default Nav;
