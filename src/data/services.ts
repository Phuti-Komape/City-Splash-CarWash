import {
  PaymentMethod,
  PriceOverrides,
  ServiceCategory,
  ServiceItem,
  VehicleWashRow,
} from '../types';

export const MN_WASHOUSE_INFO = {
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
  openHour: 8,
  closeHour: 18,
  travelBufferMins: 30,
  bayTurnaroundMins: 15,
  houseCallFee: 30,
  houseCallHeadline: 'House Calls — We Come to You!',
  houseCallDescription:
    "We offer mobile car wash services at customers' homes, offices, or preferred locations anywhere in Polokwane.",
  email: 'mncarwash@gmail.com',
  phoneDisplay: '067 200 3883',
  phoneHref: 'tel:+27672003883',
  whatsappNumberE164: '27672003883',
  whatsappBaseUrl: 'https://wa.me/27672003883',
  paymentBanner: 'We Accept: Cash, Instant EFT & Card (Speedpoint)',
} as const;

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  shortLabel: string;
  sublabel: string;
}[] = [
  {
    id: 'card-speedpoint',
    label: 'Pay on Completion — Card (Visa / Mastercard)',
    shortLabel: 'Card',
    sublabel: 'Tap or swipe once your vehicle is spotless and shining.',
  },
  {
    id: 'cash',
    label: 'Pay on Completion — Cash',
    shortLabel: 'Cash',
    sublabel: 'Pay in South African Rand at the wash bay or upon House Call completion.',
  },
  {
    id: 'eft',
    label: 'Instant EFT',
    shortLabel: 'Instant EFT',
    sublabel: 'Receive MN WASHOUSE banking details via WhatsApp upon confirmation.',
  },
];

export const VEHICLE_WASH_ROWS: VehicleWashRow[] = [
  {
    vehicleType: 'Small cars',
    examples: 'Polo, Picanto',
    basicServiceId: 'vw-small-basic',
    fullServiceId: 'vw-small-full',
  },
  {
    vehicleType: 'Sedans',
    examples: 'BMW 3 Series, Corolla',
    basicServiceId: 'vw-sedan-basic',
    fullServiceId: 'vw-sedan-full',
  },
  {
    vehicleType: 'SUVs',
    examples: 'X3, Tiguan, Fortuner',
    basicServiceId: 'vw-suv-basic',
    fullServiceId: 'vw-suv-full',
  },
  {
    vehicleType: 'Double Cab Bakkies',
    basicServiceId: 'vw-bakkie-basic',
    fullServiceId: 'vw-bakkie-full',
  },
  {
    vehicleType: 'Minibuses',
    basicServiceId: 'vw-minibus-basic',
    fullServiceId: 'vw-minibus-full',
  },
  {
    vehicleType: 'Small Buses',
    basicServiceId: 'vw-small-bus-basic',
    fullServiceId: 'vw-small-bus-full',
  },
  {
    vehicleType: 'Small Trucks',
    basicServiceId: 'vw-small-truck-basic',
    fullServiceId: 'vw-small-truck-full',
  },
  {
    vehicleType: 'Large Buses',
    basicServiceId: 'vw-large-bus-basic',
    fullServiceId: 'vw-large-bus-full',
  },
  {
    vehicleType: 'Large Trucks',
    basicServiceId: 'vw-large-truck-basic',
    fullServiceId: 'vw-large-truck-full',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'vehicle-wash',
    shortLabel: 'Vehicle Wash',
    title: 'Vehicle Wash Prices',
    subtitle: 'Choose Basic Wash or Full Wash by vehicle size — transparent Polokwane pricing.',
    groups: [
      {
        id: 'vehicle-basic-wash',
        title: 'Basic Wash (Exterior Wash & Dry)',
        subtitle: 'Quick exterior foam wash, rinse & chamois dry',
        items: [
          {
            id: 'vw-small-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Small cars (Polo, Picanto)',
            tier: 'Basic Wash',
            name: 'Small cars (Polo, Picanto) — Basic Wash',
            price: 50,
            durationMins: 30,
          },
          {
            id: 'vw-sedan-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Sedans (BMW 3 Series, Corolla)',
            tier: 'Basic Wash',
            name: 'Sedans (BMW 3 Series, Corolla) — Basic Wash',
            price: 60,
            durationMins: 35,
          },
          {
            id: 'vw-suv-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'SUVs (X3, Tiguan, Fortuner)',
            tier: 'Basic Wash',
            name: 'SUVs (X3, Tiguan, Fortuner) — Basic Wash',
            price: 100,
            durationMins: 45,
          },
          {
            id: 'vw-bakkie-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Double Cab Bakkies',
            tier: 'Basic Wash',
            name: 'Double Cab Bakkies — Basic Wash',
            price: 100,
            durationMins: 45,
          },
          {
            id: 'vw-minibus-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Minibuses',
            tier: 'Basic Wash',
            name: 'Minibuses — Basic Wash',
            price: 140,
            durationMins: 60,
          },
          {
            id: 'vw-small-bus-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Small Buses',
            tier: 'Basic Wash',
            name: 'Small Buses — Basic Wash',
            price: 250,
            durationMins: 90,
          },
          {
            id: 'vw-small-truck-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Small Trucks',
            tier: 'Basic Wash',
            name: 'Small Trucks — Basic Wash',
            price: 250,
            durationMins: 90,
          },
          {
            id: 'vw-large-bus-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Large Buses',
            tier: 'Basic Wash',
            name: 'Large Buses — Basic Wash',
            price: 800,
            durationMins: 180,
          },
          {
            id: 'vw-large-truck-basic',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-basic-wash',
            vehicleType: 'Large Trucks',
            tier: 'Basic Wash',
            name: 'Large Trucks — Basic Wash',
            price: 900,
            durationMins: 210,
          },
        ],
      },
      {
        id: 'vehicle-full-wash',
        title: 'Full Wash (Inside & Outside)',
        subtitle: 'Complete exterior wash, interior vacuum, windows & tyres',
        highlightYellow: true,
        items: [
          {
            id: 'vw-small-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Small cars (Polo, Picanto)',
            tier: 'Full Wash',
            name: 'Small cars (Polo, Picanto) — Full Wash',
            price: 80,
            durationMins: 50,
          },
          {
            id: 'vw-sedan-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Sedans (BMW 3 Series, Corolla)',
            tier: 'Full Wash',
            name: 'Sedans (BMW 3 Series, Corolla) — Full Wash',
            price: 90,
            durationMins: 55,
          },
          {
            id: 'vw-suv-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'SUVs (X3, Tiguan, Fortuner)',
            tier: 'Full Wash',
            name: 'SUVs (X3, Tiguan, Fortuner) — Full Wash',
            price: 130,
            durationMins: 70,
          },
          {
            id: 'vw-bakkie-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Double Cab Bakkies',
            tier: 'Full Wash',
            name: 'Double Cab Bakkies — Full Wash',
            price: 150,
            durationMins: 75,
          },
          {
            id: 'vw-minibus-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Minibuses',
            tier: 'Full Wash',
            name: 'Minibuses — Full Wash',
            price: 180,
            durationMins: 90,
          },
          {
            id: 'vw-small-bus-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Small Buses',
            tier: 'Full Wash',
            name: 'Small Buses — Full Wash',
            price: 300,
            durationMins: 120,
          },
          {
            id: 'vw-small-truck-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Small Trucks',
            tier: 'Full Wash',
            name: 'Small Trucks — Full Wash',
            price: 300,
            durationMins: 120,
          },
          {
            id: 'vw-large-bus-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Large Buses',
            tier: 'Full Wash',
            name: 'Large Buses — Full Wash',
            price: 900,
            durationMins: 240,
          },
          {
            id: 'vw-large-truck-full',
            categoryId: 'vehicle-wash',
            groupId: 'vehicle-full-wash',
            vehicleType: 'Large Trucks',
            tier: 'Full Wash',
            name: 'Large Trucks — Full Wash',
            price: 1200,
            durationMins: 270,
          },
        ],
      },
    ],
  },
  {
    id: 'special-packages',
    shortLabel: 'Special Packages',
    title: 'Special Affordable Wash Packages',
    subtitle: 'Value-packed bundles designed to keep your ride shining for less.',
    groups: [
      {
        id: 'packages-main',
        title: 'Special Packages',
        highlightYellow: true,
        subtitle: 'Popular all-in-one MN WASHOUSE bundles',
        items: [
          {
            id: 'pkg-fresh-start',
            categoryId: 'special-packages',
            groupId: 'packages-main',
            name: 'The Fresh Start',
            description: 'Basic exterior wash + Tyre shine',
            price: 100,
            durationMins: 35,
            badge: 'ESSENTIAL',
          },
          {
            id: 'pkg-executive',
            categoryId: 'special-packages',
            groupId: 'packages-main',
            name: 'The Executive',
            description: 'Exterior wash + Vacuuming + Dashboard polish + Tyre shine',
            price: 160,
            durationMins: 60,
            badge: 'POPULAR',
          },
          {
            id: 'pkg-ultimate-shine',
            categoryId: 'special-packages',
            groupId: 'packages-main',
            name: 'The Ultimate Shine',
            description: 'Full wash + Interior cleaning + Dashboard polish + Tyre shine',
            price: 270,
            durationMins: 90,
            badge: 'BEST VALUE',
          },
        ],
      },
    ],
  },
  {
    id: 'additional-services',
    shortLabel: 'Additional Services',
    title: 'Additional Services & Detailing',
    subtitle: 'Add interior care, engine cleaning, or full detailing to any wash.',
    groups: [
      {
        id: 'extras-main',
        title: 'Additional Services',
        subtitle: 'Mix & match with any vehicle wash or book standalone',
        items: [
          {
            id: 'add-vacuum',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Interior Vacuuming',
            description: 'Thorough vacuum of seats, mats, boot & crevices',
            price: 30,
            durationMins: 20,
          },
          {
            id: 'add-dashboard',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Dashboard Polishing',
            description: 'Dust removal & protective satin UV dash finish',
            price: 25,
            durationMins: 15,
          },
          {
            id: 'add-tyre-shine',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Tyre Shining',
            description: 'Deep wet-look gloss tyre dressing',
            price: 20,
            durationMins: 10,
          },
          {
            id: 'add-engine-bay',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Engine Bay Cleaning',
            description: 'Safe degreaser wash & engine bay dressing',
            price: 100,
            durationMins: 35,
          },
          {
            id: 'add-seat-cleaning',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Seat Cleaning',
            description: 'Deep stain removal & fabric/leather seat refresh',
            price: 120,
            durationMins: 60,
          },
          {
            id: 'add-carpet-cleaning',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Carpet Cleaning',
            description: 'Deep extraction cleaning for vehicle carpets & floor mats',
            price: 50,
            durationMins: 30,
          },
          {
            id: 'add-full-interior',
            categoryId: 'additional-services',
            groupId: 'extras-main',
            name: 'Full Interior Detailing',
            description: 'Complete deep cabin sanitizing, seats, carpets, trim & glass',
            price: 250,
            durationMins: 120,
            badge: 'PREMIUM',
          },
        ],
      },
    ],
  },
];

export function getAllServices(priceOverrides: PriceOverrides = {}): ServiceItem[] {
  const items: ServiceItem[] = [];
  for (const category of SERVICE_CATEGORIES) {
    for (const group of category.groups) {
      for (const item of group.items) {
        const overridden = priceOverrides[item.id];
        items.push({
          ...item,
          price: typeof overridden === 'number' ? overridden : item.price,
        });
      }
    }
  }
  return items;
}

export function getServiceById(
  id: string,
  priceOverrides: PriceOverrides = {}
): ServiceItem | undefined {
  return getAllServices(priceOverrides).find((item) => item.id === id);
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  return PAYMENT_METHODS.find((m) => m.id === method)?.label ?? method;
}

export function getPaymentMethodShortLabel(method: PaymentMethod): string {
  return PAYMENT_METHODS.find((m) => m.id === method)?.shortLabel ?? method;
}
