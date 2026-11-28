"use client";

import Image from "next/image";
import Link from "next/link";
import { IoCloseOutline } from "react-icons/io5";
import { FaMinus, FaPlus, FaShoppingBag, FaTrashAlt } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { Button } from "./ui/button";

const CartDrawer = () => {
  const {
    items,
    isDrawerOpen,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    closeDrawer,
  } = useCart();

  return (
    <>
      {/* Backdrop */}
      {isDrawerOpen && (
        <div
          onClick={closeDrawer}
          className="fixed inset-0 bg-black/70 z-50 transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Slide-over panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-[420px] bg-white text-black z-50 shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping Cart"
      >
        {/* Drawer Header */}
        <div className="bg-black text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaShoppingBag className="text-orange text-xl" />
            <div>
              <h3 className="font-lora text-xl text-white leading-6">
                Your Order
              </h3>
              <p className="text-xs text-white/70 leading-4">
                {totalItems} {totalItems === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-orange text-white flex items-center justify-center transition-colors"
          >
            <IoCloseOutline className="text-2xl" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-body/40">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <FaShoppingBag className="text-4xl text-black/25 mx-auto mb-4" />
              <p className="font-semibold text-black mb-2">
                Your cart is empty
              </p>
              <p className="text-sm text-black/60 mb-6 leading-6">
                Add deals, live pizzas, crispy Zinger burgers, or loaded matka
                fries to start your order.
              </p>
              <Button
                type="button"
                variant="orange"
                className="rounded"
                onClick={closeDrawer}
              >
                Browse Menu
              </Button>
            </div>
          ) : (
            items.map((item) => {
              const showVariant =
                item.variantLabel &&
                !["standard", "regular", "single"].includes(
                  item.variantLabel.toLowerCase()
                );

              return (
                <div
                  key={`${item.slug}-${item.variantKey}`}
                  className="bg-white p-4 shadow-sm border border-black/5 flex gap-4 items-start"
                >
                  <div className="w-20 h-20 shrink-0 overflow-hidden rounded bg-black/5">
                    <Image
                      src={item.image}
                      width={80}
                      height={80}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-poppins font-semibold text-sm text-black leading-5">
                          {item.name}
                        </h4>
                        {showVariant && (
                          <span className="inline-block text-[11px] font-medium text-green mt-0.5">
                            {item.variantLabel}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.slug, item.variantKey)}
                        aria-label={`Remove ${item.name}`}
                        className="text-black/40 hover:text-orange transition-colors p-1"
                      >
                        <FaTrashAlt className="text-xs" />
                      </button>
                    </div>

                    <div className="text-xs text-black/60 mt-1">
                      Rs. {item.unitPrice.toLocaleString("en-PK")} each
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-black/15 rounded">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.slug,
                              item.variantKey,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
                        >
                          <FaMinus className="text-[10px]" />
                        </button>
                        <span className="px-3 text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.slug,
                              item.variantKey,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
                        >
                          <FaPlus className="text-[10px]" />
                        </button>
                      </div>

                      <div className="font-poppins font-bold text-orange text-sm">
                        Rs.{" "}
                        {(item.unitPrice * item.quantity).toLocaleString(
                          "en-PK"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="bg-white border-t border-black/10 p-6 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-black/70">
                <span>Subtotal</span>
                <span className="font-semibold text-black">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>
              <div className="flex justify-between text-xs text-black/60">
                <span>Delivery Charges</span>
                <span>Rs. 50–150 (based on location) or Rs. 0 Pickup</span>
              </div>
              <div className="flex justify-between text-base font-bold text-black pt-2 border-t border-black/10">
                <span>Estimated Subtotal</span>
                <span className="text-orange">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="w-full"
              >
                <Button
                  type="button"
                  variant="orange"
                  className="w-full rounded h-12"
                >
                  Proceed to Checkout
                </Button>
              </Link>
              <Button
                type="button"
                variant="default"
                onClick={closeDrawer}
                className="w-full rounded h-11"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
