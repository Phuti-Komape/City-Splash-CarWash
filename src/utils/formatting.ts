export const BRAND_DEFAULTS = {
  businessName: 'MN WASHOUSE',
  tagline: 'CLEANER CARS. HAPPIER DRIVERS.',
  subTagline: 'Shine • Protect • Drive Happy',
  overview:
    'MN WASHOUSE is a car care business dedicated to keeping vehicles clean, fresh, shiny, and well-maintained.',
  mission:
    'Our mission is to deliver convenient, reliable, and affordable vehicle cleaning services while giving every customer a quality experience.',
  locationShort: 'Polokwane',
  locationDetail: 'In the heart of Polokwane, close to Town',
  washBayAddress: 'MN WASHOUSE Bay — In the heart of Polokwane, close to Town',
  hoursLabel: 'MON – SUN: 08:00 AM – 18:00 PM',
  phoneDisplay: '067 200 3883',
  phoneHref: 'tel:+27672003883',
  whatsappE164: '27672003883',
  whatsappBaseUrl: 'https://wa.me/27672003883',
  email: 'mncarwash@gmail.com',
  defaultHouseCallFee: 30,
} as const;

export const BOOKING_TIME_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
] as const;

export function formatRand(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `R${safe.toLocaleString('en-ZA')}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isPastDate(dateStr: string): boolean {
  if (!dateStr) return true;
  return dateStr < getTodayDateString();
}

export function formatDisplayDate(dateKey: string): string {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  const formatted = date.toLocaleDateString('en-ZA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const today = getTodayDateString();
  if (dateKey === today) return `Today (${formatted})`;
  return formatted;
}

export function formatSouthAfricanPhone(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+27')) {
    const rest = cleaned.slice(3).replace(/\D/g, '').slice(0, 9);
    if (rest.length <= 2) return `+27 ${rest}`.trim();
    if (rest.length <= 5) return `+27 ${rest.slice(0, 2)} ${rest.slice(2)}`;
    return `+27 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`;
  }
  const digits = cleaned.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function isValidSouthAfricanPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  // 0XX XXX XXXX (10 digits, 2nd digit 1-9) or 27 XX XXX XXXX (11 digits)
  if (digits.length === 10 && /^0[1-9]\d{8}$/.test(digits)) return true;
  if (digits.length === 11 && /^27[1-9]\d{8}$/.test(digits)) return true;
  return false;
}

export function isValidOptionalEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function normalizePhoneForWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return BRAND_DEFAULTS.whatsappE164;
  if (digits.startsWith('27') && digits.length >= 11) return digits;
  if (digits.startsWith('0') && digits.length >= 10) return `27${digits.slice(1)}`;
  return `27${digits}`;
}

export function normalizePhoneForTel(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('27') && digits.length >= 11) return `+${digits}`;
  if (digits.startsWith('0') && digits.length >= 10) return `+27${digits.slice(1)}`;
  return raw;
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomBytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
    for (let i = 0; i < 6; i++) {
      suffix += chars[randomBytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `MNW-${suffix}`;
}

export function buildGoogleMapsLink(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address
  )}`;
}

const ADDONS_MARKER = '[Add-ons: ';

export function encodeNotesWithAddons(
  customerNotes: string,
  addons: { service_name: string; price: number }[]
): string | null {
  const cleanNotes = customerNotes.trim();
  if (addons.length === 0) return cleanNotes || null;
  const addonSummary = `${ADDONS_MARKER}${addons
    .map((a) => `${a.service_name} (${formatRand(a.price)})`)
    .join(', ')}]`;
  return cleanNotes ? `${cleanNotes}\n${addonSummary}` : addonSummary;
}

export function extractNotesAndAddons(notes: string | null): {
  cleanNotes: string;
  parsedAddons: string[];
} {
  if (!notes) return { cleanNotes: '', parsedAddons: [] };
  const idx = notes.indexOf(ADDONS_MARKER);
  if (idx === -1) return { cleanNotes: notes.trim(), parsedAddons: [] };

  const endIdx = notes.indexOf(']', idx);
  if (endIdx === -1) return { cleanNotes: notes.trim(), parsedAddons: [] };

  const inside = notes.slice(idx + ADDONS_MARKER.length, endIdx);
  const parsedAddons = inside
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const before = notes.slice(0, idx).trim();
  const after = notes.slice(endIdx + 1).trim();
  const cleanNotes = [before, after].filter(Boolean).join('\n').trim();

  return { cleanNotes, parsedAddons };
}

export function buildBookingWhatsAppUrl(params: {
  bookingReference: string;
  customerName: string;
  customerPhone: string;
  vehicleTypeLabel: string;
  primarySelectionLabel: string;
  primarySelectionPrice: number;
  addons: { name: string; price: number }[];
  isHouseCall: boolean;
  houseCallFee: number;
  serviceAddress: string;
  bookingDate: string;
  bookingTime: string;
  totalAmount: number;
  notes?: string;
  businessPhone?: string | null;
}): string {
  const targetNumber = params.businessPhone
    ? normalizePhoneForWhatsApp(params.businessPhone)
    : BRAND_DEFAULTS.whatsappE164;

  const lines = [
    `*NEW BOOKING — MN WASHOUSE*`,
    `*Ref:* ${params.bookingReference}`,
    `*Service Mode:* ${
      params.isHouseCall
        ? `House Call (+${formatRand(params.houseCallFee)} Mobile Service)`
        : 'In-Bay Wash (Polokwane, close to Town)'
    }`,
    ``,
    `*Customer:* ${params.customerName}`,
    `*Phone:* ${params.customerPhone}`,
    `*Vehicle:* ${params.vehicleTypeLabel}`,
    `*Date:* ${formatDisplayDate(params.bookingDate)}`,
    `*Time:* ${params.bookingTime}`,
    params.isHouseCall
      ? `*Polokwane Address:* ${params.serviceAddress}`
      : `*Location:* ${BRAND_DEFAULTS.locationDetail}`,
    ``,
    `*Selected Wash:*`,
    `• ${params.primarySelectionLabel} — ${formatRand(params.primarySelectionPrice)}`,
  ];

  if (params.addons.length > 0) {
    lines.push(`*Additional Services:*`);
    for (const addon of params.addons) {
      lines.push(`• ${addon.name} — ${formatRand(addon.price)}`);
    }
  }

  if (params.isHouseCall) {
    lines.push(`• House Call Fee — +${formatRand(params.houseCallFee)}`);
  }

  lines.push(``, `*Total Payable:* ${formatRand(params.totalAmount)}`);

  if (params.notes?.trim()) {
    lines.push(`*Notes:* ${params.notes.trim()}`);
  }

  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

export function buildAdminWhatsAppClientUrl(params: {
  customerName: string;
  customerPhone: string;
  bookingReference: string;
  bookingDate: string;
  bookingTime: string;
  isHouseCall: boolean;
  serviceAddress: string | null;
}): string {
  const targetPhone = normalizePhoneForWhatsApp(params.customerPhone);
  const message = params.isHouseCall
    ? `Hi ${params.customerName}, this is MN WASHOUSE Polokwane! Regarding your House Call booking (${params.bookingReference}) on ${formatDisplayDate(
        params.bookingDate
      )} at ${params.bookingTime} (${params.serviceAddress || 'Polokwane'}).`
    : `Hi ${params.customerName}, this is MN WASHOUSE Polokwane! Your in-bay car wash booking (${params.bookingReference}) for ${formatDisplayDate(
        params.bookingDate
      )} at ${params.bookingTime} is noted. See you soon!`;

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}
