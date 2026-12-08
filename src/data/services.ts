import {
  CustomPropertyType,
  PaymentMethod,
  PriceOverrides,
  ServiceCategory,
  ServiceItem,
} from '../types';

export const CITY_SPLASH_INFO = {
  businessName: 'City Splash Mobile Cleaning Services',
  shortName: 'City Splash',
  tagline: 'We Come To You — Mobile Car Wash & Deep Cleaning',
  hoursLabel: 'MON – SUN: 08:00 AM – 18:00 PM',
  openHour: 8,
  closeHour: 18,
  travelBufferMins: 30,
  email: 'citysplashcleaningservices@gmail.com',
  primaryPhoneDisplay: '072 467 8475',
  secondaryPhoneDisplay: '072 535 3383',
  whatsappNumberE164: '27724678475',
  paymentBanner: 'We Accept: Cash, EFT, Visa & Mastercard (Mobile Speedpoint)',
} as const;

export const CUSTOM_PROPERTY_TYPES: {
  value: CustomPropertyType;
  description: string;
}[] = [
  {
    value: 'Carpet Cleaning',
    description: 'Large homes, multi-room fitted carpets, or stained rugs requiring assessment.',
  },
  {
    value: 'Residential Deep Cleaning',
    description: 'Full house spring cleans, move-in / move-out deep sanitizing.',
  },
  {
    value: 'Commercial Cleaning',
    description: 'Offices, retail shops, boardrooms, upholstery & fleet servicing.',
  },
  {
    value: 'Industrial Deep Cleaning',
    description: 'Warehouses, workshops, heavy-duty degreasing & floor extraction.',
  },
];

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  shortLabel: string;
  sublabel: string;
}[] = [
  {
    id: 'card-speedpoint',
    label: 'Pay on Completion — Card (Visa/Mastercard Speedpoint)',
    shortLabel: 'Card (Speedpoint)',
    sublabel: 'Our mobile team brings a wireless Visa & Mastercard machine.',
  },
  {
    id: 'cash',
    label: 'Pay on Completion — Cash',
    shortLabel: 'Cash',
    sublabel: 'Pay in South African Rand once your service is completed.',
  },
  {
    id: 'eft',
    label: 'Instant EFT',
    shortLabel: 'Instant EFT',
    sublabel: 'Receive City Splash banking details via WhatsApp upon confirmation.',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'car-wash',
    shortLabel: 'Car Wash',
    title: 'Mobile Car Wash',
    subtitle: 'Includes: Outside Wash / Interior Vacuuming / Tyre Polish',
    indemnityNotice:
      'City Splash Mobile Car Wash cannot be held liable for any loss or damages. Please ensure that all valuables are removed from your vehicle before wash.',
    groups: [
      {
        id: 'car-standard',
        title: 'Standard Mobile Wash',
        subtitle: 'Outside wash, full interior vacuuming & tyre polish',
        items: [
          {
            id: 'car-std-small',
            categoryId: 'car-wash',
            groupId: 'car-standard',
            name: 'Small Cars',
            description: 'Hatchbacks & compact sedans (e.g. Polo, Swift, Corolla)',
            price: 130,
            durationMins: 45,
          },
          {
            id: 'car-std-suv',
            categoryId: 'car-wash',
            groupId: 'car-standard',
            name: 'SUV / Bakkie',
            description: 'Double cabs, Fortuner, Ranger, RAV4 & crossovers',
            price: 150,
            durationMins: 60,
          },
          {
            id: 'car-std-minibus',
            categoryId: 'car-wash',
            groupId: 'car-standard',
            name: 'Minibus / Combi',
            description: 'Quantum, H1, Caravelle & 7+ seater vans',
            price: 160,
            durationMins: 75,
          },
        ],
      },
      {
        id: 'car-valet',
        title: 'Full Valet Packages',
        promoPill: 'FULL VALET',
        subtitle: 'Complete interior & exterior deep restoration at your premises',
        items: [
          {
            id: 'car-valet-small',
            categoryId: 'car-wash',
            groupId: 'car-valet',
            name: 'Small Cars (Full Valet)',
            description: 'Deep seat & carpet extraction, dash detailing & full exterior',
            price: 650,
            durationMins: 180,
            badge: 'FULL VALET',
          },
          {
            id: 'car-valet-suv',
            categoryId: 'car-wash',
            groupId: 'car-valet',
            name: 'SUV / Bakkie (Full Valet)',
            description: 'Full cabin deep extraction, trim care & exterior detailing',
            price: 750,
            durationMins: 210,
            badge: 'FULL VALET',
          },
          {
            id: 'car-valet-minibus',
            categoryId: 'car-wash',
            groupId: 'car-valet',
            name: 'Minibus / Combi (Full Valet)',
            description: 'Multi-row deep upholstery wash, roof lining & exterior finish',
            price: 850,
            durationMins: 240,
            badge: 'FULL VALET',
          },
        ],
      },
      {
        id: 'car-extras',
        title: 'Car Body Polish',
        promoPill: 'EXTRAS',
        subtitle: 'Protective hand wax & gloss shine treatment',
        items: [
          {
            id: 'car-polish-small',
            categoryId: 'car-wash',
            groupId: 'car-extras',
            name: 'Car Body Polish (Small Car)',
            price: 40,
            durationMins: 20,
            badge: 'EXTRAS',
          },
          {
            id: 'car-polish-suv',
            categoryId: 'car-wash',
            groupId: 'car-extras',
            name: 'Car Body Polish (SUV / Bakkie)',
            price: 60,
            durationMins: 25,
            badge: 'EXTRAS',
          },
          {
            id: 'car-polish-minibus',
            categoryId: 'car-wash',
            groupId: 'car-extras',
            name: 'Car Body Polish (Minibus / Combi)',
            price: 80,
            durationMins: 30,
            badge: 'EXTRAS',
          },
        ],
      },
      {
        id: 'car-addons',
        title: 'Specialist Add-Ons',
        promoPill: 'ADD ONS',
        subtitle: 'Combine with any wash or book standalone',
        items: [
          {
            id: 'car-addon-seats',
            categoryId: 'car-wash',
            groupId: 'car-addons',
            name: 'Seat Cleaning (From)',
            description: 'Deep wet extraction stain removal — final price depends on condition',
            price: 350,
            pricePrefix: 'From ',
            durationMins: 90,
            badge: 'ADD ONS',
          },
          {
            id: 'car-addon-leather',
            categoryId: 'car-wash',
            groupId: 'car-addons',
            name: 'Leather Care',
            description: 'Gentle clean & UV conditioning balm for leather seats',
            price: 80,
            durationMins: 30,
            badge: 'ADD ONS',
          },
          {
            id: 'car-addon-engine',
            categoryId: 'car-wash',
            groupId: 'car-addons',
            name: 'Engine Wash',
            description: 'Safe degreaser rinse & engine bay dressing',
            price: 80,
            durationMins: 30,
            badge: 'ADD ONS',
          },
          {
            id: 'car-addon-valet-quote',
            categoryId: 'car-wash',
            groupId: 'car-addons',
            name: 'Valet by Quote',
            description: 'Custom Quote — Price confirmed on inspection',
            price: 0,
            durationMins: 60,
            isQuote: true,
            badge: 'ADD ONS',
          },
        ],
      },
    ],
  },
  {
    id: 'couch-cleaning',
    shortLabel: 'Couch Cleaning',
    title: 'Couch Deep Cleaning',
    subtitle: 'Professional deep stain & extraction cleaning at your home',
    groups: [
      {
        id: 'couches-main',
        title: 'Couches & Lounge Suites',
        subtitle: 'Hot-water extraction & fabric-safe stain treatment',
        items: [
          {
            id: 'couch-1-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '1 Seater Couch',
            price: 250,
            durationMins: 45,
          },
          {
            id: 'couch-2-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '2 Seater Couch',
            price: 350,
            durationMins: 60,
          },
          {
            id: 'couch-3-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '3 Seater Couch',
            price: 500,
            durationMins: 75,
          },
          {
            id: 'couch-4-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '4 Seater Couch',
            price: 600,
            durationMins: 90,
          },
          {
            id: 'couch-5-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '5 Seater Couch',
            price: 750,
            durationMins: 120,
          },
          {
            id: 'couch-6-seater',
            categoryId: 'couch-cleaning',
            groupId: 'couches-main',
            name: '6 Seater Couch',
            price: 850,
            durationMins: 150,
          },
        ],
      },
      {
        id: 'chairs-ottomans',
        title: 'Chairs / Ottomans / Wingback',
        highlightYellow: true,
        subtitle: 'Individual upholstered seating & home office chairs',
        items: [
          {
            id: 'chair-dining',
            categoryId: 'couch-cleaning',
            groupId: 'chairs-ottomans',
            name: 'Dining Room Chair',
            price: 70,
            durationMins: 15,
          },
          {
            id: 'chair-office',
            categoryId: 'couch-cleaning',
            groupId: 'chairs-ottomans',
            name: 'Office Chair',
            price: 70,
            durationMins: 15,
          },
          {
            id: 'chair-ottoman',
            categoryId: 'couch-cleaning',
            groupId: 'chairs-ottomans',
            name: 'Ottoman',
            price: 80,
            durationMins: 20,
          },
          {
            id: 'chair-wingback',
            categoryId: 'couch-cleaning',
            groupId: 'chairs-ottomans',
            name: 'Wingback Chair',
            price: 100,
            durationMins: 30,
          },
        ],
      },
    ],
  },
  {
    id: 'mattress-cleaning',
    shortLabel: 'Mattress',
    title: 'Mattress Deep Cleaning',
    subtitle: 'Sanitizing, steam & deep extraction for a fresh mattress',
    groups: [
      {
        id: 'mattresses',
        title: 'Mattresses, Bases & Headboards',
        subtitle: 'Removes dust mites, odours & deep stains',
        items: [
          {
            id: 'mattress-single',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'Single Bed',
            price: 250,
            durationMins: 30,
          },
          {
            id: 'mattress-double',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'Double Bed',
            price: 400,
            durationMins: 45,
          },
          {
            id: 'mattress-queen',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'Queen Bed',
            price: 450,
            durationMins: 50,
          },
          {
            id: 'mattress-king',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'King Bed',
            price: 500,
            durationMins: 60,
          },
          {
            id: 'mattress-base',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'Base Only',
            price: 250,
            durationMins: 30,
          },
          {
            id: 'mattress-headboard',
            categoryId: 'mattress-cleaning',
            groupId: 'mattresses',
            name: 'Headboard',
            price: 250,
            durationMins: 30,
          },
        ],
      },
    ],
  },
  {
    id: 'window-cleaning',
    shortLabel: 'Windows',
    title: 'Window Cleaning',
    subtitle: 'Inside & Outside streak-free window cleaning',
    groups: [
      {
        id: 'windows-main',
        title: 'Inside & Outside Glass Panels',
        subtitle: 'Select quantities by window size',
        items: [
          {
            id: 'window-small',
            categoryId: 'window-cleaning',
            groupId: 'windows-main',
            name: 'Small Window',
            description: 'Single-pane bathroom, passage or compact window',
            price: 30,
            durationMins: 10,
            windowVisual: 'small-window',
          },
          {
            id: 'window-medium',
            categoryId: 'window-cleaning',
            groupId: 'windows-main',
            name: 'Medium Window',
            description: 'Standard bedroom or kitchen multi-pane window',
            price: 60,
            durationMins: 15,
            windowVisual: 'medium-window',
          },
          {
            id: 'window-large',
            categoryId: 'window-cleaning',
            groupId: 'windows-main',
            name: 'Large Window',
            description: 'Wide lounge or dining room multi-section window',
            price: 80,
            durationMins: 20,
            windowVisual: 'large-window',
          },
          {
            id: 'window-sliding-door',
            categoryId: 'window-cleaning',
            groupId: 'windows-main',
            name: 'Sliding Door',
            description: 'Full-height glass patio / veranda sliding door (inside & out)',
            price: 100,
            durationMins: 25,
            windowVisual: 'sliding-door',
          },
        ],
      },
    ],
  },
  {
    id: 'carpet-cleaning',
    shortLabel: 'Carpets & Rugs',
    title: 'Carpet & Rugs Deep Cleaning',
    subtitle: 'Deep hot-water extraction for fitted carpets, area rugs & mats',
    groups: [
      {
        id: 'carpets-rooms',
        title: 'Deep Cleaning Carpets',
        highlightYellow: true,
        subtitle: 'Fitted room carpet packages',
        items: [
          {
            id: 'carpet-1-bed',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '1 Bedroom',
            price: 450,
            durationMins: 45,
          },
          {
            id: 'carpet-2-bed',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '2 Bedroom',
            price: 850,
            durationMins: 75,
          },
          {
            id: 'carpet-3-bed',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '3 Bedroom',
            price: 1150,
            durationMins: 105,
          },
          {
            id: 'carpet-3-bed-lounge',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '3 Bedroom & Lounge',
            price: 1450,
            durationMins: 135,
          },
          {
            id: 'carpet-3-bed-lounge-dining',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '3 Bedroom, Lounge & Dining Room',
            price: 1750,
            durationMins: 165,
          },
          {
            id: 'carpet-3-bed-full',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rooms',
            name: '3 Bedroom, Lounge, Dining Room & Passage',
            price: 2100,
            durationMins: 195,
          },
        ],
      },
      {
        id: 'carpets-rugs',
        title: 'Deep Cleaning Rugs / Mats',
        subtitle: 'Loose rugs, runners & living room mats',
        items: [
          {
            id: 'rug-small',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rugs',
            name: 'Small Rug / Mat',
            price: 200,
            durationMins: 25,
          },
          {
            id: 'rug-medium',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rugs',
            name: 'Medium Rug / Mat',
            price: 300,
            durationMins: 35,
          },
          {
            id: 'rug-large',
            categoryId: 'carpet-cleaning',
            groupId: 'carpets-rugs',
            name: 'Large Rug / Mat',
            price: 400,
            durationMins: 45,
          },
        ],
      },
    ],
  },
  {
    id: 'custom-quote',
    shortLabel: 'Commercial / Custom',
    title: 'Commercial, Residential & Industrial Cleaning',
    subtitle:
      'Carpet Cleaning, Residential Deep Cleaning, Commercial Cleaning & Industrial Deep Cleaning',
    groups: [],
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
          price: typeof overridden === 'number' && !item.isQuote ? overridden : item.price,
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
