function getConfiguredWhatsAppNumber() {
  const raw = process.env.WHATSAPP_BUSINESS_NUMBER || "";
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) {
    const err = new Error(
      "WHATSAPP_BUSINESS_NUMBER is not configured in server environment."
    );
    err.category = "missing_env";
    err.code = "ENV_WHATSAPP_NUMBER_MISSING";
    throw err;
  }
  return digits;
}

function formatItemLabel(item) {
  const showVariant =
    item.variantLabel &&
    item.variantLabel.toLowerCase() !== "standard" &&
    item.variantLabel.toLowerCase() !== "regular" &&
    item.variantLabel.toLowerCase() !== "single";
  return showVariant ? `${item.name} (${item.variantLabel})` : item.name;
}

function buildOrderWhatsAppMessage(order) {
  const orderLines = order.items
    .map(
      (item, index) =>
        `${index + 1}. ${formatItemLabel(item)} x ${item.quantity} = Rs. ${item.lineTotal.toLocaleString("en-PK")}`
    )
    .join("\n");

  const deliveryLine =
    order.orderType === "takeaway"
      ? "Rs. 0 (Takeaway / Pickup)"
      : `Rs. ${order.deliveryCharge.toLocaleString("en-PK")}`;

  const location = order.deliveryAddress?.location;
  const hasCoordinates =
    order.orderType !== "takeaway" &&
    location &&
    typeof location.latitude === "number" &&
    typeof location.longitude === "number";

  const addressLines =
    order.orderType === "takeaway"
      ? `Takeaway / Pickup at ${order.branch}`
      : [
          order.deliveryAddress.street,
          order.deliveryAddress.landmark
            ? `Landmark: ${order.deliveryAddress.landmark}`
            : null,
          hasCoordinates
            ? `Location Pin: https://www.google.com/maps?q=${location.latitude},${location.longitude}`
            : null,
        ]
          .filter(Boolean)
          .join("\n");

  const instructionsText =
    order.deliveryAddress.instructions &&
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
    `Subtotal: Rs. ${order.subtotal.toLocaleString("en-PK")}`,
    `Delivery Charges: ${deliveryLine}`,
    `Total: Rs. ${order.totalAmount.toLocaleString("en-PK")}`,
    "",
    order.orderType === "takeaway" ? "Pickup Branch:" : "Delivery Address:",
    addressLines,
    "",
    "Additional Instructions:",
    instructionsText,
    "",
    "Please confirm this order.",
  ].join("\n");
}

function buildClickToChatUrl(message) {
  const number = getConfiguredWhatsAppNumber();
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Future WhatsApp Business Cloud API integration point.
 * When WHATSAPP_CLOUD_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID are provided,
 * automated server-side template/status notifications can be dispatched here.
 */
async function sendCloudNotificationIfConfigured(_order) {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    return { sent: false, mode: "click_to_chat" };
  }
  // Reserved for Meta Graph API POST https://graph.facebook.com/v20.0/${phoneId}/messages
  return { sent: false, mode: "cloud_api_reserved" };
}

module.exports = {
  getConfiguredWhatsAppNumber,
  buildOrderWhatsAppMessage,
  buildClickToChatUrl,
  sendCloudNotificationIfConfigured,
};
