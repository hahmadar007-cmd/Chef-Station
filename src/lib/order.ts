export const LAST_ORDER_KEY = "chef_station_last_order";

export interface PlacedOrderItem {
  name: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/**
 * An order as confirmed and persisted by the backend.
 *
 * Every value here comes from the server response: the order number, all
 * prices/totals and the WhatsApp deep link. The client never generates order
 * numbers, prices or WhatsApp URLs.
 */
export interface PlacedOrder {
  orderNumber: string;
  customer: { name: string; phone: string };
  orderType: "delivery" | "takeaway";
  items: PlacedOrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  whatsappUrl: string;
}

export function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}
