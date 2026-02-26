/**
 * Masks a WhatsApp/phone number showing first 4 and last 4 digits.
 * e.g. +12345678901 → +123*****901 (shows first 4 and last 4)
 */
export function maskWhatsAppNumber(phone: string): string {
  if (!phone) return '****';
  const clean = phone.trim();
  if (clean.length <= 8) {
    // Too short to mask meaningfully — show last 4 only
    return '****' + clean.slice(-4);
  }
  const first4 = clean.slice(0, 4);
  const last4 = clean.slice(-4);
  const middleLen = clean.length - 8;
  return first4 + '*'.repeat(middleLen) + last4;
}

/**
 * Formats a nanosecond timestamp (bigint) to a human-readable date string.
 */
export function formatTimestamp(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
