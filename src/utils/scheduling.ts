import { MN_WASHOUSE_INFO, getPaymentMethodLabel } from '../data/services';
import { BlockedSlot, Booking } from '../types';

export function formatRand(amount: number): string {
  return `R${amount.toLocaleString('en-ZA')}`;
}

export function formatDuration(mins: number): string {
  if (mins <= 0) return '0 mins';
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem} mins`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function getTodayDateKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDisplayDate(dateKey: string): string {
  const today = getTodayDateKey();
  const tomorrow = toDateKey(addDays(new Date(), 1));
  const date = parseDateKey(dateKey);
  const formatted = date.toLocaleDateString('en-ZA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  if (dateKey === today) return `Today, ${formatted}`;
  if (dateKey === tomorrow) return `Tomorrow, ${formatted}`;
  return formatted;
}

export function timeStringToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTimeString(totalMins: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, totalMins));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface TimeSlotAvailability {
  hour: number;
  startTime: string;
  endTime: string;
  available: boolean;
  reason?: string;
}

export function computeDayTimeSlots(
  dateKey: string,
  requiredDurationMins: number,
  bookings: Booking[],
  blockedSlots: BlockedSlot[],
  isHouseCall = false
): TimeSlotAvailability[] {
  const effectiveDuration = Math.max(30, requiredDurationMins);
  const closeMins = MN_WASHOUSE_INFO.closeHour * 60;

  const activeBookings = bookings.filter(
    (b) => b.date === dateKey && b.status !== 'Cancelled'
  );
  const dayBlocks = blockedSlots.filter((b) => b.date === dateKey);
  const allDayBlock = dayBlocks.find((b) => b.allDay);

  const slots: TimeSlotAvailability[] = [];

  for (
    let hour = MN_WASHOUSE_INFO.openHour;
    hour < MN_WASHOUSE_INFO.closeHour;
    hour++
  ) {
    const startMins = hour * 60;
    const endMins = startMins + effectiveDuration;
    const startTime = minutesToTimeString(startMins);
    const endTime = minutesToTimeString(Math.min(endMins, closeMins));

    if (allDayBlock) {
      slots.push({
        hour,
        startTime,
        endTime,
        available: false,
        reason: allDayBlock.reason || 'Day unavailable',
      });
      continue;
    }

    if (endMins > closeMins) {
      slots.push({
        hour,
        startTime,
        endTime: minutesToTimeString(endMins),
        available: false,
        reason: 'Passes 18:00 close',
      });
      continue;
    }

    const overlappingBlock = dayBlocks.find((blk) => {
      if (blk.allDay) return true;
      const bStart = (blk.startHour ?? 8) * 60;
      const bEnd = (blk.endHour ?? 18) * 60;
      return startMins < bEnd && endMins > bStart;
    });

    if (overlappingBlock) {
      slots.push({
        hour,
        startTime,
        endTime,
        available: false,
        reason: overlappingBlock.reason || 'Blocked',
      });
      continue;
    }

    const overlappingBooking = activeBookings.find((bk) => {
      const bStart = timeStringToMinutes(bk.startTime);
      const bEnd = timeStringToMinutes(bk.endTime);
      // 30-minute travel buffer when either job is a mobile House Call; 15-minute turnaround at bay
      const buffer =
        isHouseCall || bk.isHouseCall
          ? MN_WASHOUSE_INFO.travelBufferMins
          : MN_WASHOUSE_INFO.bayTurnaroundMins;
      return startMins < bEnd + buffer && endMins + buffer > bStart;
    });

    if (overlappingBooking) {
      slots.push({
        hour,
        startTime,
        endTime,
        available: false,
        reason:
          isHouseCall || overlappingBooking.isHouseCall
            ? 'Booked / travel buffer'
            : 'Bay booked',
      });
      continue;
    }

    slots.push({
      hour,
      startTime,
      endTime,
      available: true,
    });
  }

  return slots;
}

export interface CalendarDaySummary {
  dateKey: string;
  weekdayShort: string;
  dayNumber: number;
  monthShort: string;
  isToday: boolean;
  availableCount: number;
  totalCount: number;
  status: 'open' | 'limited' | 'full';
}

export function getNext14DaysAvailability(
  requiredDurationMins: number,
  bookings: Booking[],
  blockedSlots: BlockedSlot[],
  isHouseCall = false
): CalendarDaySummary[] {
  const today = new Date();
  const days: CalendarDaySummary[] = [];

  for (let i = 0; i < 14; i++) {
    const d = addDays(today, i);
    const dateKey = toDateKey(d);
    const slots = computeDayTimeSlots(
      dateKey,
      requiredDurationMins,
      bookings,
      blockedSlots,
      isHouseCall
    );
    const availableCount = slots.filter((s) => s.available).length;
    const totalCount = slots.length;

    let status: 'open' | 'limited' | 'full' = 'open';
    if (availableCount === 0) status = 'full';
    else if (availableCount <= 3) status = 'limited';

    days.push({
      dateKey,
      weekdayShort: d.toLocaleDateString('en-ZA', { weekday: 'short' }),
      dayNumber: d.getDate(),
      monthShort: d.toLocaleDateString('en-ZA', { month: 'short' }),
      isToday: i === 0,
      availableCount,
      totalCount,
      status,
    });
  }

  return days;
}

export function normalizeSouthAfricanPhoneForWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return MN_WASHOUSE_INFO.whatsappNumberE164;
  if (digits.startsWith('27') && digits.length >= 11) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length >= 10) {
    return `27${digits.slice(1)}`;
  }
  return `27${digits}`;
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
  return (
    (digits.startsWith('0') && digits.length === 10) ||
    (digits.startsWith('27') && digits.length === 11)
  );
}

export function buildGoogleMapsLink(
  address: string,
  coords?: { lat: number; lng: number }
): string {
  const query = coords ? `${coords.lat},${coords.lng}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildCustomerWhatsAppUrl(booking: Booking): string {
  const mapsUrl = buildGoogleMapsLink(
    booking.isHouseCall ? booking.fullAddress : 'Polokwane Town Centre, Limpopo',
    booking.gpsCoords
  );

  const itemsLines = booking.items.map((item) => {
    const subtotal = item.unitPrice * item.quantity;
    return `• ${item.quantity}x ${item.name} — ${formatRand(subtotal)}`;
  });

  if (booking.isHouseCall) {
    itemsLines.push(
      `• House Call (Mobile Service — Polokwane) — +${formatRand(booking.houseCallFee)}`
    );
  }

  const lines = [
    `*NEW BOOKING — MN WASHOUSE* 🚗✨`,
    `*Ref:* #${booking.ref}`,
    `*Service Type:* ${
      booking.isHouseCall
        ? 'House Call — Mobile Service (+R30)'
        : 'Wash Bay Visit (Polokwane, close to Town)'
    }`,
    ``,
    `*Customer:* ${booking.customerName}`,
    `*WhatsApp:* ${booking.customerPhone}`,
    `*Date:* ${formatDisplayDate(booking.date)}`,
    `*Time Window:* ${booking.startTime} – ${booking.endTime} (~${formatDuration(
      booking.totalDurationMins
    )})`,
    ``,
    booking.isHouseCall ? `*House Call Address (Polokwane):*` : `*Wash Bay Location:*`,
    `${booking.fullAddress}`,
    `*Google Maps Pin:* ${mapsUrl}`,
    ``,
    `*Selected Services:*`,
    ...itemsLines,
    ``,
    `*Total:* ${formatRand(booking.totalPrice)}`,
    `*Payment Method:* ${getPaymentMethodLabel(booking.paymentMethod)}`,
  ];

  if (booking.isHouseCall) {
    lines.push(`*Water Tap & Power Point:* Confirmed accessible`);
  }

  if (booking.notes.trim()) {
    lines.push(`*Vehicle / Special Notes:* ${booking.notes.trim()}`);
  }

  return `${MN_WASHOUSE_INFO.whatsappBaseUrl}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

export function buildOwnerWhatsAppClientUrl(booking: Booking): string {
  const phone = normalizeSouthAfricanPhoneForWhatsApp(booking.customerPhone);
  const message = booking.isHouseCall
    ? `Hi ${booking.customerName}, this is MN WASHOUSE! Our mobile team is on the way to ${booking.fullAddress} for your ${booking.startTime} House Call booking (#${booking.ref}).`
    : `Hi ${booking.customerName}, this is MN WASHOUSE Polokwane! Your wash bay slot for ${booking.startTime} (#${booking.ref}) is confirmed. We look forward to seeing you!`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
