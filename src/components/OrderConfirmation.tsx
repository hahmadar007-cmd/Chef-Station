"use client";

import { useEffect, useState } from "react";
import { FaCheckCircle, FaWhatsapp } from "react-icons/fa";
import { IoCloseOutline } from "react-icons/io5";
import { LAST_ORDER_KEY, formatRs, type PlacedOrder } from "@/lib/order";

const OrderConfirmation = () => {
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("order") !== "confirmed") return;

    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
      if (raw) {
        setOrder(JSON.parse(raw));
        setVisible(true);
      }
    } catch {
      // Ignore malformed storage; nothing to confirm.
    }

    // Clean the URL so a refresh doesn't re-trigger the banner.
    window.history.replaceState({}, "", `${window.location.pathname}#menu`);
  }, []);

  if (!visible || !order) return null;

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const firstName = order.customer.name.split(" ")[0] || "there";

  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex justify-center px-4 pt-4">
      <div className="w-full max-w-3xl bg-white shadow-2xl border-l-4 border-green rounded-lg p-5 relative">
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          className="absolute top-3 right-3 text-black/40 hover:text-orange"
        >
          <IoCloseOutline className="text-2xl" />
        </button>

        <div className="flex items-start gap-3">
          <FaCheckCircle className="text-green text-2xl mt-0.5 shrink-0" />
          <div className="flex-1">
            <h3 className="text-black text-lg mb-1">Order Saved!</h3>
            <p className="text-sm text-black/70 leading-6 mb-3">
              Thank you {firstName}! Your order{" "}
              <span className="font-semibold text-orange">
                #{order.orderNumber}
              </span>{" "}
              ({totalItems} {totalItems === 1 ? "item" : "items"} ·{" "}
              {formatRs(order.totalAmount)}) has been saved. To confirm it, tap{" "}
              <span className="font-semibold">&ldquo;Send Order on WhatsApp&rdquo;</span>{" "}
              below and press send in WhatsApp. Our team will reply on WhatsApp
              to confirm your{" "}
              {order.orderType === "delivery" ? "delivery" : "pickup"} separately.
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href={order.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green hover:bg-green-hover text-white font-semibold px-5 py-2.5 rounded text-sm"
              >
                <FaWhatsapp className="text-lg" />
                Send Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="inline-flex items-center text-black hover:text-orange font-semibold px-4 py-2.5 rounded text-sm border border-black/10"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
