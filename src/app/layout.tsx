import type { Metadata } from "next";
import { Lora, Poppins } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: {
    default: "Chef's Station — Food Court & Cafe | Online Ordering",
    template: "%s | Chef's Station",
  },
  description:
    "Order online from Chef's Station Food Court & Cafe in Gujranwala (Near Taj Masjid, G Magnolia Park & Railway Road). Live Pizza, Crispy Zinger Burgers, Loaded Cheese Matka Fries, Wraps, Shawarmas & Special Deals.",
  keywords: [
    "Chef's Station",
    "Chef Station Gujranwala",
    "Order Food Online Gujranwala",
    "Live Pizza Gujranwala",
    "Zinger Burger",
    "Matka Cheese Fries",
    "Shapata Roll",
    "Food Court & Cafe",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: ["/logo.svg"],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Chef's Station",
    title: "Chef's Station — Food Court & Cafe | Tasty Food, Happy Mood!",
    description:
      "Order Live Pizza, Crispy Zinger Burgers, Loaded Cheese Matka Fries & Special Deals online for takeaway or home delivery in Gujranwala.",
    images: [
      {
        url: "/hero/platter.jpg",
        width: 1024,
        height: 1024,
        alt: "Chef's Station signature burger, pizza & fries platter",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${lora.variable} ${poppins.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
