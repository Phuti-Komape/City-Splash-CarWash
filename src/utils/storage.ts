import { MN_WASHOUSE_INFO } from '../data/services';
import { BlockedSlot, Booking, PriceOverrides } from '../types';
import { addDays, toDateKey } from './scheduling';

const STORAGE_KEYS = {
  bookings: 'mn_washouse_bookings_v1',
  blockedSlots: 'mn_washouse_blocked_slots_v1',
  priceOverrides: 'mn_washouse_price_overrides_v1',
  refCounter: 'mn_washouse_ref_counter_v1',
} as const;

export function createSeedBookings(): Booking[] {
  const today = new Date();
  const todayKey = toDateKey(today);
  const tomorrowKey = toDateKey(addDays(today, 1));
  const yesterdayKey = toDateKey(addDays(today, -1));

  return [
    {
      id: 'seed-mn-1039',
      ref: 'MN-1039',
      createdAt: new Date(today.getTime() - 1000 * 60 * 180).toISOString(),
      date: todayKey,
      startTime: '09:00',
      endTime: '10:30',
      totalDurationMins: 90,
      items: [
        {
          serviceId: 'pkg-ultimate-shine',
          name: 'The Ultimate Shine',
          categoryId: 'special-packages',
          quantity: 1,
          unitPrice: 270,
          durationMins: 90,
        },
      ],
      isHouseCall: true,
      houseCallFee: MN_WASHOUSE_INFO.houseCallFee,
      servicesSubtotal: 270,
      totalPrice: 300,
      customerName: 'Kagiso Molepo',
      customerPhone: '082 419 6620',
      streetAddress: '14 Marshall Street',
      complexName: 'Bendor Ridge Estate',
      suburb: 'Bendor Park, Polokwane',
      fullAddress: '14 Marshall Street, Bendor Ridge Estate, Bendor Park, Polokwane',
      gpsCoords: { lat: -23.8962, lng: 29.4868 },
      notes: 'Blue BMW 3 Series parked in driveway. Gate code #4412.',
      paymentMethod: 'card-speedpoint',
      waterAndPowerConfirmed: true,
      status: 'Confirmed',
    },
    {
      id: 'seed-mn-1040',
      ref: 'MN-1040',
      createdAt: new Date(today.getTime() - 1000 * 60 * 95).toISOString(),
      date: todayKey,
      startTime: '11:00',
      endTime: '12:45',
      totalDurationMins: 105,
      items: [
        {
          serviceId: 'vw-suv-full',
          name: 'SUVs (X3, Tiguan, Fortuner) — Full Wash',
          categoryId: 'vehicle-wash',
          quantity: 1,
          unitPrice: 130,
          durationMins: 70,
        },
        {
          serviceId: 'add-engine-bay',
          name: 'Engine Bay Cleaning',
          categoryId: 'additional-services',
          quantity: 1,
          unitPrice: 100,
          durationMins: 35,
        },
      ],
      isHouseCall: false,
      houseCallFee: 0,
      servicesSubtotal: 230,
      totalPrice: 230,
      customerName: 'Thandi Mabasa',
      customerPhone: '073 884 2109',
      streetAddress: 'MN WASHOUSE Wash Bay',
      complexName: '',
      suburb: 'Polokwane Central',
      fullAddress: MN_WASHOUSE_INFO.washBayAddress,
      notes: 'Black Toyota Fortuner — dropping off while running errands in Town.',
      paymentMethod: 'eft',
      waterAndPowerConfirmed: true,
      status: 'Pending',
    },
    {
      id: 'seed-mn-1041',
      ref: 'MN-1041',
      createdAt: new Date(today.getTime() - 1000 * 60 * 35).toISOString(),
      date: todayKey,
      startTime: '14:00',
      endTime: '15:25',
      totalDurationMins: 85,
      items: [
        {
          serviceId: 'vw-bakkie-full',
          name: 'Double Cab Bakkies — Full Wash',
          categoryId: 'vehicle-wash',
          quantity: 1,
          unitPrice: 150,
          durationMins: 75,
        },
        {
          serviceId: 'add-tyre-shine',
          name: 'Tyre Shining',
          categoryId: 'additional-services',
          quantity: 1,
          unitPrice: 20,
          durationMins: 10,
        },
      ],
      isHouseCall: true,
      houseCallFee: MN_WASHOUSE_INFO.houseCallFee,
      servicesSubtotal: 170,
      totalPrice: 200,
      customerName: 'Jaco Pretorius',
      customerPhone: '083 551 0942',
      streetAddress: '27 Biccard Street',
      complexName: '',
      suburb: 'Flora Park, Polokwane',
      fullAddress: '27 Biccard Street, Flora Park, Polokwane',
      notes: 'White Ford Ranger Double Cab — House Call at office parking.',
      paymentMethod: 'cash',
      waterAndPowerConfirmed: true,
      status: 'Pending',
    },
    {
      id: 'seed-mn-1042',
      ref: 'MN-1042',
      createdAt: new Date(today.getTime() - 1000 * 60 * 50).toISOString(),
      date: tomorrowKey,
      startTime: '10:00',
      endTime: '11:00',
      totalDurationMins: 60,
      items: [
        {
          serviceId: 'pkg-executive',
          name: 'The Executive',
          categoryId: 'special-packages',
          quantity: 1,
          unitPrice: 160,
          durationMins: 60,
        },
      ],
      isHouseCall: true,
      houseCallFee: MN_WASHOUSE_INFO.houseCallFee,
      servicesSubtotal: 160,
      totalPrice: 190,
      customerName: 'Lesedi Chauke',
      customerPhone: '072 612 9044',
      streetAddress: '8 Grobler Street',
      complexName: 'Polokwane Office Park',
      suburb: 'Polokwane Central',
      fullAddress: '8 Grobler Street, Polokwane Office Park, Polokwane Central',
      notes: 'VW Polo TSI — call on arrival at reception.',
      paymentMethod: 'card-speedpoint',
      waterAndPowerConfirmed: true,
      status: 'Confirmed',
    },
    {
      id: 'seed-mn-1038',
      ref: 'MN-1038',
      createdAt: new Date(today.getTime() - 1000 * 60 * 60 * 26).toISOString(),
      date: yesterdayKey,
      startTime: '10:00',
      endTime: '12:55',
      totalDurationMins: 175,
      items: [
        {
          serviceId: 'vw-sedan-full',
          name: 'Sedans (BMW 3 Series, Corolla) — Full Wash',
          categoryId: 'vehicle-wash',
          quantity: 1,
          unitPrice: 90,
          durationMins: 55,
        },
        {
          serviceId: 'add-full-interior',
          name: 'Full Interior Detailing',
          categoryId: 'additional-services',
          quantity: 1,
          unitPrice: 250,
          durationMins: 120,
        },
      ],
      isHouseCall: false,
      houseCallFee: 0,
      servicesSubtotal: 340,
      totalPrice: 340,
      customerName: 'Mpho Ramokgopa',
      customerPhone: '079 304 1185',
      streetAddress: 'MN WASHOUSE Wash Bay',
      complexName: '',
      suburb: 'Polokwane Central',
      fullAddress: MN_WASHOUSE_INFO.washBayAddress,
      notes: 'Silver Toyota Corolla — interior coffee stain treated.',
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
    return `MN-${next}`;
  } catch {
    return `MN-${Math.floor(1043 + Math.random() * 8900)}`;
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
