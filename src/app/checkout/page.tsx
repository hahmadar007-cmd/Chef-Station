"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoIosArrowRoundBack } from "react-icons/io";
import { FaMapMarkerAlt, FaMinus, FaPlus, FaTrashAlt } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { DELIVERY_ZONES, RESTAURANT_INFO } from "@/data/menuData";
import { apiFetch } from "@/lib/api";
import { LAST_ORDER_KEY, formatRs, type PlacedOrder } from "@/lib/order";
import {
  haversineDistanceKm,
  isWithinRadius,
  formatDistanceKm,
  outOfRangeMessage,
  type DeliveryAreaConfig,
} from "@/lib/geo";

type OrderType = "delivery" | "takeaway";

/** Shape returned by POST /api/orders (server is the source of truth). */
interface CreateOrderResponse {
  order: {
    orderNumber: string;
    orderType: OrderType;
    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;
    items: Array<{
      name: string;
      variantLabel: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    }>;
  };
  whatsappUrl: string;
}

const CheckoutPage = () => {
  const router = useRouter();
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [zone, setZone] = useState<(typeof DELIVERY_ZONES)[number]["id"]>(
    "near"
  );
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [instructions, setInstructions] = useState("");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Delivery-radius config (restaurant coordinates + radius) fetched from the
  // backend so the preview matches what the server enforces on submit.
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAreaConfig | null>(
    null
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<DeliveryAreaConfig>("/api/orders/delivery-zones")
      .then((data) => {
        if (active && data?.restaurant) {
          setDeliveryArea({
            restaurant: data.restaurant,
            maxRadiusKm: data.maxRadiusKm,
          });
        }
      })
      .catch(() => {
        // The server still enforces the radius on submit; preview is optional.
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDetectLocation = () => {
    setLocationError(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setLocationError(
        "Location sharing isn't supported by this browser, so we can't confirm home delivery to your area. Please allow location access and try again, or switch to Takeaway / Pickup."
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Home delivery requires your location — please allow location access and try again, or switch to Takeaway / Pickup."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError(
            "Location request timed out. Home delivery requires your location — please try again."
          );
        } else {
          setLocationError(
            "Could not detect your location. Home delivery requires your location — please try again or switch to Takeaway / Pickup."
          );
        }
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const selectedZone =
    DELIVERY_ZONES.find((z) => z.id === zone) ?? DELIVERY_ZONES[0];
  const deliveryCharge = orderType === "takeaway" ? 0 : selectedZone.fee;
  const total = subtotal + deliveryCharge;

  // Delivery-radius preview. Mirrors the server's Haversine check so the
  // customer gets instant feedback; the server re-validates on submit.
  const maxRadiusKm = deliveryArea?.maxRadiusKm ?? 6.5;
  const distanceKm =
    location && deliveryArea
      ? haversineDistanceKm(deliveryArea.restaurant, location)
      : null;
  const withinRadius =
    distanceKm != null && deliveryArea
      ? isWithinRadius(distanceKm, deliveryArea.maxRadiusKm)
      : null;
  const blockedByRadius = orderType === "delivery" && withinRadius === false;

  // Single, always-visible delivery-availability status. Recomputes on every
  // render, so it updates instantly when the customer shares, updates or
  // removes their location (or while a location request is in flight).
  const deliveryStatus = (() => {
    if (locating) {
      return {
        message: "Checking delivery availability...",
        className: "border-black/15 bg-body/60 text-black/70",
      };
    }
    if (location) {
      if (withinRadius === false) {
        return {
          message: `Sorry, your location is outside our ${maxRadiusKm} km delivery area. Please choose Takeaway.`,
          className: "border-orange/40 bg-orange/10 text-orange",
        };
      }
      return {
        message: "Delivery available! We deliver to your area.",
        className: "border-green/40 bg-green/10 text-green",
      };
    }
    if (locationError) {
      return {
        message: locationError,
        className: "border-orange/40 bg-orange/10 text-orange",
      };
    }
    return null;
  })();

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Please enter your full name.";
    if (phone.trim().length < 7)
      next.phone = "Please enter a valid phone number.";
    if (orderType === "delivery") {
      if (street.trim().length < 5)
        next.street = "Please enter your complete delivery address.";
      if (!location) {
        next.location =
          "Please share your location so we can confirm we deliver to you.";
      } else if (withinRadius === false) {
        next.location = outOfRangeMessage(maxRadiusKm);
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirm = async () => {
    if (items.length === 0 || submitting) return;
    setSubmitError(null);

    if (!validate()) {
      document
        .getElementById("checkout-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setSubmitting(true);

    try {
      // The backend validates the payload and calculates all prices from its
      // own MongoDB menu data — the browser only sends slugs/variants/quantities.
      const response = await apiFetch<CreateOrderResponse>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: { name: name.trim(), phone: phone.trim() },
          orderType,
          deliveryZone: orderType === "takeaway" ? "pickup" : selectedZone.id,
          deliveryAddress: {
            street: orderType === "takeaway" ? "" : street.trim(),
            landmark: landmark.trim(),
            instructions: instructions.trim(),
            location: orderType === "delivery" ? location : null,
          },
          items: items.map((item) => ({
            slug: item.slug,
            variantKey: item.variantKey,
            quantity: item.quantity,
          })),
        }),
      });

      // Persist the server-confirmed order (server order number + totals + URL).
      const placedOrder: PlacedOrder = {
        orderNumber: response.order.orderNumber,
        customer: { name: name.trim(), phone: phone.trim() },
        orderType: response.order.orderType,
        items: response.order.items.map((item) => ({
          name: item.name,
          variantLabel: item.variantLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
        subtotal: response.order.subtotal,
        deliveryCharge: response.order.deliveryCharge,
        totalAmount: response.order.totalAmount,
        whatsappUrl: response.whatsappUrl,
      };

      try {
        window.sessionStorage.setItem(
          LAST_ORDER_KEY,
          JSON.stringify(placedOrder)
        );
      } catch {
        // Session storage may be unavailable; the confirmation still works.
      }

      // Only now — after the order is safely saved — clear the cart.
      clearCart();
      router.push("/?order=confirmed");
    } catch (error) {
      // The order was NOT saved. Keep the cart, do not open WhatsApp, and let
      // the customer retry. Server validation messages (e.g. an unavailable
      // item) are shown as-is; opaque 5xx/network failures get a clear message.
      const message = error instanceof Error ? error.message : "";
      setSubmitError(
        message && !/^Request failed \(\d+\)$/.test(message)
          ? message
          : "We couldn't reach our order system. Please check your connection and try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-body">
      {/* Simple header */}
      <header className="bg-black">
        <div className="container mx-auto flex items-center justify-between py-4">
          <Link href="/">
            <Image src="/logo.svg" width={150} height={30} alt="Chef's Station" />
          </Link>
          <Link
            href="/#deals"
            className="flex items-center gap-1 text-sm font-semibold text-white hover:text-orange"
          >
            <IoIosArrowRoundBack className="text-2xl" />
            Back to menu
          </Link>
        </div>
      </header>

      <div className="container mx-auto py-10">
        <h1 className="text-black mb-2">Checkout</h1>
        <p className="text-sm text-black/60 mb-8">
          Review your order, add your details, and confirm. We&apos;ll prepare
          your order message for {RESTAURANT_INFO.name}.
        </p>

        {items.length === 0 ? (
          <div className="bg-white shadow-xl border border-black/5 p-10 text-center max-w-xl">
            <p className="font-semibold text-black mb-2">
              Your cart is empty
            </p>
            <p className="text-sm text-black/60 mb-6">
              Add some deals, pizza or burgers to place an order.
            </p>
            <Link href="/#deals">
              <span className="inline-block bg-orange hover:bg-orange-hover text-white font-semibold px-6 py-3 rounded">
                Browse Menu
              </span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
            {/* Form */}
            <div
              id="checkout-form"
              className="bg-white shadow-xl border border-black/5 p-6 md:p-8 scroll-mt-6"
            >
              <h2 className="text-black text-xl mb-6">
                Delivery &amp; Contact Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ahmed Khan"
                    className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
                  />
                  {errors.name && (
                    <p className="text-xs text-orange mt-1">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0300 1234567"
                    className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
                  />
                  {errors.phone && (
                    <p className="text-xs text-orange mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Order type */}
              <div className="mb-5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
                  Order Type
                </span>
                <div className="inline-flex bg-body/60 p-1 rounded">
                  {(["delivery", "takeaway"] as OrderType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`px-5 py-2.5 rounded text-sm font-semibold transition-colors ${
                        orderType === type
                          ? "bg-orange text-white"
                          : "text-black/70 hover:text-black"
                      }`}
                    >
                      {type === "delivery" ? "Home Delivery" : "Takeaway / Pickup"}
                    </button>
                  ))}
                </div>
              </div>

              {orderType === "delivery" && (
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="zone"
                      className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                    >
                      Delivery Area
                    </label>
                    <select
                      id="zone"
                      value={zone}
                      onChange={(e) =>
                        setZone(
                          e.target.value as (typeof DELIVERY_ZONES)[number]["id"]
                        )
                      }
                      className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
                    >
                      {DELIVERY_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} — {formatRs(z.fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="street"
                      className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                    >
                      Complete Address *
                    </label>
                    <input
                      id="street"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="House / Street / Area"
                      className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
                    />
                    {errors.street && (
                      <p className="text-xs text-orange mt-1">{errors.street}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="landmark"
                      className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                    >
                      Nearby Landmark (optional)
                    </label>
                    <input
                      id="landmark"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near Taj Masjid"
                      className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange"
                    />
                  </div>
                  <div className="border border-black/10 rounded p-4 bg-body/40">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-black/70">
                          Delivery Location (GPS) *
                        </span>
                        <p className="text-xs text-black/55 mt-0.5">
                          Share your location so we can confirm you&apos;re
                          within our {maxRadiusKm} km delivery area.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        disabled={locating}
                        className="inline-flex items-center gap-2 border border-orange text-orange hover:bg-orange hover:text-white disabled:opacity-60 font-semibold text-xs px-4 py-2.5 rounded transition-colors"
                      >
                        <FaMapMarkerAlt className="text-sm" />
                        {locating
                          ? "Getting Location…"
                          : location
                          ? "Update Location"
                          : "Share Current Location"}
                      </button>
                    </div>

                    {deliveryStatus && (
                      <div
                        role="status"
                        aria-live="polite"
                        className={`mt-3 rounded border px-3 py-2.5 text-xs font-semibold ${deliveryStatus.className}`}
                      >
                        {deliveryStatus.message}
                      </div>
                    )}

                    {location && (
                      <div className="mt-3 pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-black/60">
                          Using your detected location
                        </span>
                        <div className="flex items-center gap-3">
                          <a
                            href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-orange underline font-medium"
                          >
                            Preview on Maps
                          </a>
                          <button
                            type="button"
                            onClick={() => setLocation(null)}
                            className="text-black/50 hover:text-orange font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}

                    {location && distanceKm != null && (
                      <p className="text-xs font-semibold text-black mt-2">
                        Your location is about {formatDistanceKm(distanceKm)}{" "}
                        from Chef&apos;s Station.
                      </p>
                    )}
                    {errors.location && (
                      <p className="text-xs text-orange mt-2">{errors.location}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label
                  htmlFor="instructions"
                  className="block text-xs font-semibold uppercase tracking-wider text-black/60 mb-2"
                >
                  Additional Instructions (optional)
                </label>
                <textarea
                  id="instructions"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={3}
                  placeholder="e.g. Extra spicy, no onions"
                  className="w-full border border-black/15 rounded px-4 py-3 text-sm bg-white text-black focus:outline-none focus:border-orange resize-none"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white shadow-xl border border-black/5 p-6 lg:sticky lg:top-6">
              <h2 className="text-black text-xl mb-5">Order Summary</h2>

              <div className="space-y-4 mb-5 max-h-[320px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={`${item.slug}-${item.variantKey}`}
                    className="flex gap-3"
                  >
                    <div className="w-14 h-14 shrink-0 overflow-hidden rounded bg-black/5">
                      <Image
                        src={item.image}
                        width={56}
                        height={56}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-poppins font-semibold text-sm text-black leading-5">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeItem(item.slug, item.variantKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-black/40 hover:text-orange p-0.5"
                        >
                          <FaTrashAlt className="text-xs" />
                        </button>
                      </div>
                      <div className="text-[11px] text-black/50">
                        {item.variantLabel}
                      </div>
                      <div className="flex items-center justify-between mt-2">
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
                            className="w-6 h-6 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
                          >
                            <FaMinus className="text-[9px]" />
                          </button>
                          <span className="px-2.5 text-sm font-semibold">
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
                            className="w-6 h-6 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
                          >
                            <FaPlus className="text-[9px]" />
                          </button>
                        </div>
                        <span className="font-poppins font-bold text-orange text-sm">
                          {formatRs(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-black/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-black/70">
                  <span>Subtotal</span>
                  <span className="font-semibold text-black">
                    {formatRs(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-black/70">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-black">
                    {orderType === "takeaway"
                      ? "Rs. 0 (Pickup)"
                      : formatRs(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-black pt-3 border-t border-black/10">
                  <span>Total</span>
                  <span className="text-orange">{formatRs(total)}</span>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-6 bg-orange/10 border border-orange/40 text-orange text-xs font-medium rounded px-3 py-2.5 leading-5"
                >
                  {submitError} Your cart has been kept — please try again.
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirm}
                disabled={submitting || blockedByRadius}
                className="w-full mt-6 bg-orange hover:bg-orange-hover disabled:opacity-60 text-white font-bold py-3.5 rounded transition-colors"
              >
                {submitting ? "Placing Order…" : "Confirm Order"}
              </button>
              <p className="text-[11px] text-black/50 text-center mt-3">
                We&apos;ll save your order, then you send it to us on WhatsApp to
                confirm.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default CheckoutPage;
