import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import ReviewsSection from "@/components/ReviewsSection";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description:
    "Read customer reviews and ratings for Chef's Station Food Court & Cafe in Gujranwala, and share your own experience.",
};

/**
 * Public reviews page. Uses the same simple header treatment as the checkout
 * page so it stays visually consistent without touching the homepage.
 */
export default function ReviewsPage() {
  return (
    <main className="min-h-screen bg-body">
      <header className="bg-black">
        <div className="container mx-auto flex items-center justify-between py-4">
          <Link href="/">
            <Image
              src="/logo.svg"
              width={150}
              height={30}
              alt="Chef's Station"
            />
          </Link>
          <Link
            href="/#deals"
            className="flex items-center gap-1 text-sm font-semibold text-white hover:text-orange"
          >
            <span aria-hidden className="text-xl leading-none">
              ←
            </span>
            Back to menu
          </Link>
        </div>
      </header>

      <div className="container mx-auto py-10">
        <h1 className="text-black mb-2">Customer Reviews</h1>
        <p className="text-sm text-black/60 mb-8">
          See what our customers say about Chef&apos;s Station — and share your
          own experience after your order.
        </p>

        <ReviewsSection />
      </div>
    </main>
  );
}
