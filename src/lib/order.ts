import { RESTAURANT_INFO } from "@/data/menuData";

export interface OrderLine {
  slug: string;
  name: string;
  variantKey: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface PlacedOrder {
  orderNumber: string;
  customer: { name: string; phone: string };
  orderType: "delivery" | "takeaway";
  deliveryZone: string;
  zoneLabel: string;
  deliveryAddress: { street: string; landmark: string; instructions: string };
  items: OrderLine[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  createdAt: string;
}

export const LAST_ORDER_KEY = "chef_station_last_order";

const HIDDEN_VARIANTS = ["standard", "regular", "single"];

export function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CS-${stamp}-${rand}`;
}

function itemLabel(item: OrderLine): string {
  const showVariant =
    item.variantLabel &&
    !HIDDEN_VARIANTS.includes(item.variantLabel.toLowerCase());
  return showVariant ? `${item.name} (${item.variantLabel})` : item.name;
}

/** Builds the WhatsApp order message (mirrors the server's format). */
export function buildOrderMessage(order: PlacedOrder): string {
  const orderLines = order.items
    .map(
      (item, index) =>
        `${index + 1}. ${itemLabel(item)} x ${item.quantity} = ${formatRs(
          item.lineTotal
        )}`
    )
    .join("\n");

  const deliveryLine =
    order.orderType === "takeaway"
      ? "Rs. 0 (Takeaway / Pickup)"
      : formatRs(order.deliveryCharge);

  const addressLines =
    order.orderType === "takeaway"
      ? `Takeaway / Pickup at ${RESTAURANT_INFO.name}`
      : [
          order.deliveryAddress.street,
          order.deliveryAddress.landmark
            ? `Landmark: ${order.deliveryAddress.landmark}`
            : null,
        ]
          .filter(Boolean)
          .join("\n");

  const instructions =
    order.deliveryAddress.instructions.trim().length > 0
      ? order.deliveryAddress.instructions.trim()
      : "None";

  return [
    "Assalam-o-Alaikum!",
    "",
    `New Order (Ordered From Site) - #${order.orderNumber}`,
    "",
    "Customer Details:",
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    "",
    "Order Details:",
    orderLines,
    "",
    `Subtotal: ${formatRs(order.subtotal)}`,
    `Delivery Charges: ${deliveryLine}`,
    `Total: ${formatRs(order.totalAmount)}`,
    "",
    order.orderType === "takeaway" ? "Pickup Branch:" : "Delivery Address:",
    addressLines,
    "",
    "Additional Instructions:",
    instructions,
    "",
    "Please confirm this order.",
  ].join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `${RESTAURANT_INFO.whatsapp}?text=${encodeURIComponent(message)}`;
}
