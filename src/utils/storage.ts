import { BlockedSlot, Booking, PriceOverrides } from '../types';
import { addDays, toDateKey } from './scheduling';

const STORAGE_KEYS = {
  bookings: 'city_splash_bookings_v1',
  blockedSlots: 'city_splash_blocked_slots_v1',
  priceOverrides: 'city_splash_price_overrides_v1',
  refCounter: 'city_splash_ref_counter_v1',
} as const;

export function createSeedBookings(): Booking[] {
  const today = new Date();
  const todayKey = toDateKey(today);
  const tomorrowKey = toDateKey(addDays(today, 1));
  const yesterdayKey = toDateKey(addDays(today, -1));

  return [
    {
      id: 'seed-cs-1039',
      ref: 'CS-1039',
      createdAt: new Date(today.getTime() - 1000 * 60 * 180).toISOString(),
      date: todayKey,
      startTime: '09:00',
      endTime: '12:30',
      totalDurationMins: 210,
      items: [
        {
          serviceId: 'car-valet-suv',
          name: 'SUV / Bakkie (Full Valet)',
          categoryId: 'car-wash',
          quantity: 1,
          unitPrice: 750,
          durationMins: 210,
        },
      ],
      totalPrice: 750,
      hasQuoteItems: false,
      customerName: 'Thabo Mokoena',
      customerPhone: '082 419 6620',
      streetAddress: '14 Jacaranda Drive',
      complexName: 'Riverside Estate',
      suburb: 'Riverside',
      fullAddress: '14 Jacaranda Drive, Riverside Estate, Riverside',
      gpsCoords: { lat: -25.4472, lng: 30.9694 },
      notes: 'Silver Ford Ranger Double Cab. Gate code #4412.',
      paymentMethod: 'card-speedpoint',
      waterAndPowerConfirmed: true,
      status: 'Confirmed',
    },
    {
      id: 'seed-cs-1040',
      ref: 'CS-1040',
      createdAt: new Date(today.getTime() - 1000 * 60 * 95).toISOString(),
      date: todayKey,
      startTime: '13:00',
      endTime: '15:05',
      totalDurationMins: 125,
      items: [
        {
          serviceId: 'couch-3-seater',
          name: '3 Seater Couch',
          categoryId: 'couch-cleaning',
          quantity: 1,
          unitPrice: 500,
          durationMins: 75,
        },
        {
          serviceId: 'mattress-queen',
          name: 'Queen Bed',
          categoryId: 'mattress-cleaning',
          quantity: 1,
          unitPrice: 450,
          durationMins: 50,
        },
      ],
      totalPrice: 950,
      hasQuoteItems: false,
      customerName: 'Naledi Khumalo',
      customerPhone: '073 884 2109',
      streetAddress: '8 Figtree Street',
      complexName: 'Palm View Complex',
      suburb: 'West Acres',
      fullAddress: '8 Figtree Street, Palm View Complex, West Acres',
      notes: 'Unit 8 — please call at main security gate.',
      paymentMethod: 'eft',
      waterAndPowerConfirmed: true,
      status: 'Pending',
    },
    {
      id: 'seed-cs-1041',
      ref: 'CS-1041',
      createdAt: new Date(today.getTime() - 1000 * 60 * 35).toISOString(),
      date: todayKey,
      startTime: '16:00',
      endTime: '17:55',
      totalDurationMins: 115,
      items: [
        {
          serviceId: 'car-std-suv',
          name: 'SUV / Bakkie',
          categoryId: 'car-wash',
          quantity: 1,
          unitPrice: 150,
          durationMins: 60,
        },
        {
          serviceId: 'car-polish-suv',
          name: 'Car Body Polish (SUV / Bakkie)',
          categoryId: 'car-wash',
          quantity: 1,
          unitPrice: 60,
          durationMins: 25,
        },
        {
          serviceId: 'car-addon-engine',
          name: 'Engine Wash',
          categoryId: 'car-wash',
          quantity: 1,
          unitPrice: 80,
          durationMins: 30,
        },
      ],
      totalPrice: 290,
      hasQuoteItems: false,
      customerName: 'Pieter van der Merwe',
      customerPhone: '083 551 0942',
      streetAddress: '27 Acacia Avenue',
      complexName: '',
      suburb: 'Steiltes',
      fullAddress: '27 Acacia Avenue, Steiltes',
      notes: 'White Toyota Fortuner parked in double carport.',
      paymentMethod: 'cash',
      waterAndPowerConfirmed: true,
      status: 'Pending',
    },
    {
      id: 'seed-cs-1042',
      ref: 'CS-1042',
      createdAt: new Date(today.getTime() - 1000 * 60 * 50).toISOString(),
      date: tomorrowKey,
      startTime: '10:00',
      endTime: '11:40',
      totalDurationMins: 100,
      items: [
        {
          serviceId: 'window-large',
          name: 'Large Window',
          categoryId: 'window-cleaning',
          quantity: 2,
          unitPrice: 80,
          durationMins: 20,
        },
        {
          serviceId: 'window-sliding-door',
          name: 'Sliding Door',
          categoryId: 'window-cleaning',
          quantity: 2,
          unitPrice: 100,
          durationMins: 25,
        },
        {
          serviceId: 'window-small',
          name: 'Small Window',
          categoryId: 'window-cleaning',
          quantity: 1,
          unitPrice: 30,
          durationMins: 10,
        },
      ],
      totalPrice: 390,
      hasQuoteItems: false,
      customerName: 'Lerato Sithole',
      customerPhone: '072 612 9044',
      streetAddress: '52 Kiaat Crescent',
      complexName: 'Matumi Golf Estate',
      suburb: 'Nelspruit',
      fullAddress: '52 Kiaat Crescent, Matumi Golf Estate, Nelspruit',
      notes: 'Inside and outside ground-floor patio glass.',
      paymentMethod: 'card-speedpoint',
      waterAndPowerConfirmed: true,
      status: 'Confirmed',
    },
    {
      id: 'seed-cs-1038',
      ref: 'CS-1038',
      createdAt: new Date(today.getTime() - 1000 * 60 * 60 * 26).toISOString(),
      date: yesterdayKey,
      startTime: '10:00',
      endTime: '11:30',
      totalDurationMins: 90,
      items: [
        {
          serviceId: 'couch-4-seater',
          name: '4 Seater Couch',
          categoryId: 'couch-cleaning',
          quantity: 1,
          unitPrice: 600,
          durationMins: 90,
        },
      ],
      totalPrice: 600,
      hasQuoteItems: false,
      customerName: 'Zanele Ndlovu',
      customerPhone: '079 304 1185',
      streetAddress: '19 Maroela Road',
      complexName: 'Sonheuwel Ridge',
      suburb: 'Sonheuwel',
      fullAddress: '19 Maroela Road, Sonheuwel Ridge, Sonheuwel',
      notes: 'Grey L-shape fabric couch.',
      paymentMethod: 'card-speedpoint',
      waterAndPowerConfirmed: true,
      status: 'Completed',
    },
  ];
}

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bookings);
    if (!raw) {
      const seeded = createSeedBookings();
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Booking[];
    return Array.isArray(parsed) ? parsed : createSeedBookings();
  } catch {
    return createSeedBookings();
  }
}

export function saveBookings(bookings: Booking[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function loadBlockedSlots(): BlockedSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.blockedSlots);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BlockedSlot[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBlockedSlots(slots: BlockedSlot[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.blockedSlots, JSON.stringify(slots));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPriceOverrides(): PriceOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.priceOverrides);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PriceOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePriceOverrides(overrides: PriceOverrides): void {
  try {
    localStorage.setItem(STORAGE_KEYS.priceOverrides, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateNextBookingRef(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.refCounter);
    const current = raw ? parseInt(raw, 10) : 1042;
    const next = Number.isFinite(current) ? current + 1 : 1043;
    localStorage.setItem(STORAGE_KEYS.refCounter, String(next));
    return `CS-${next}`;
  } catch {
    return `CS-${Math.floor(1043 + Math.random() * 8900)}`;
  }
}

export function resetAllDemoData(): {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  priceOverrides: PriceOverrides;
} {
  const seeded = createSeedBookings();
  saveBookings(seeded);
  saveBlockedSlots([]);
  savePriceOverrides({});
  try {
    localStorage.setItem(STORAGE_KEYS.refCounter, '1042');
  } catch {
    // ignore
  }
  return {
    bookings: seeded,
    blockedSlots: [],
    priceOverrides: {},
  };
}
