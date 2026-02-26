import type { LineItem } from '../backend';

interface WhatsAppShareParams {
  customerName: string;
  customerWhatsApp: string;
  items: LineItem[];
  total: number;
  billId: bigint;
}

export function useWhatsAppShare() {
  const sendBillViaWhatsApp = ({
    customerName,
    customerWhatsApp,
    items,
    total,
    billId,
  }: WhatsAppShareParams) => {
    const billLink = `${window.location.origin}/?bill=${billId.toString()}`;

    const itemLines = items
      .map(
        (item) =>
          `  • ${item.product.name} × ${item.quantity} = $${(item.product.price * Number(item.quantity)).toFixed(2)}`
      )
      .join('\n');

    const message = [
      `Hello ${customerName}! 👋`,
      ``,
      `Here is your bill from QuickBill:`,
      ``,
      `📋 *Order Summary*`,
      itemLines,
      ``,
      `💰 *Total: $${total.toFixed(2)}*`,
      ``,
      `🔗 View your bill here:`,
      billLink,
      ``,
      `Thank you for your business! 🙏`,
    ].join('\n');

    // Clean the phone number: remove spaces, dashes, parentheses
    const cleanNumber = customerWhatsApp.replace(/[\s\-\(\)]/g, '');

    const waUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return { sendBillViaWhatsApp };
}
