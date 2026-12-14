import {
  AdditionalService,
  BusinessSettings,
  SpecialPackage,
  VehicleWashPrice,
} from '../types/database';
import { BRAND_DEFAULTS } from '../utils/formatting';

/**
 * Official MN WASHOUSE Polokwane price list.
 * Used seamlessly as fallback whenever the corresponding Supabase table has not
 * been seeded yet, and automatically overridden as soon as rows exist in Supabase.
 */
export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  id: 0,
  business_name: BRAND_DEFAULTS.businessName,
  slogan: BRAND_DEFAULTS.tagline,
  sub_tagline: BRAND_DEFAULTS.subTagline,
  house_call_fee: BRAND_DEFAULTS.defaultHouseCallFee,
  location: BRAND_DEFAULTS.locationDetail,
  phone_whatsapp: BRAND_DEFAULTS.phoneDisplay,
  email: BRAND_DEFAULTS.email,
};

export const DEFAULT_VEHICLE_WASH_PRICES: VehicleWashPrice[] = [
  {
    id: 1,
    vehicle_type: 'Small cars',
    examples: 'Polo, Picanto',
    basic_wash_price: 50,
    full_wash_price: 80,
    is_active: true,
  },
  {
    id: 2,
    vehicle_type: 'Sedans',
    examples: 'BMW 3 Series, Corolla',
    basic_wash_price: 60,
    full_wash_price: 90,
    is_active: true,
  },
  {
    id: 3,
    vehicle_type: 'SUVs',
    examples: 'X3, Tiguan, Fortuner',
    basic_wash_price: 100,
    full_wash_price: 130,
    is_active: true,
  },
  {
    id: 4,
    vehicle_type: 'Double Cab Bakkies',
    examples: null,
    basic_wash_price: 100,
    full_wash_price: 150,
    is_active: true,
  },
  {
    id: 5,
    vehicle_type: 'Minibuses',
    examples: null,
    basic_wash_price: 140,
    full_wash_price: 180,
    is_active: true,
  },
  {
    id: 6,
    vehicle_type: 'Small Buses',
    examples: null,
    basic_wash_price: 250,
    full_wash_price: 300,
    is_active: true,
  },
  {
    id: 7,
    vehicle_type: 'Small Trucks',
    examples: null,
    basic_wash_price: 250,
    full_wash_price: 300,
    is_active: true,
  },
  {
    id: 8,
    vehicle_type: 'Large Buses',
    examples: null,
    basic_wash_price: 800,
    full_wash_price: 900,
    is_active: true,
  },
  {
    id: 9,
    vehicle_type: 'Large Trucks',
    examples: null,
    basic_wash_price: 900,
    full_wash_price: 1200,
    is_active: true,
  },
];

export const DEFAULT_ADDITIONAL_SERVICES: AdditionalService[] = [
  {
    id: 1,
    service_name: 'Interior Vacuuming',
    description: 'Thorough vacuum of seats, mats, boot & crevices',
    price: 30,
    is_active: true,
  },
  {
    id: 2,
    service_name: 'Dashboard Polishing',
    description: 'Dust removal & protective satin UV dash finish',
    price: 25,
    is_active: true,
  },
  {
    id: 3,
    service_name: 'Tyre Shining',
    description: 'Deep wet-look gloss tyre dressing',
    price: 20,
    is_active: true,
  },
  {
    id: 4,
    service_name: 'Engine Bay Cleaning',
    description: 'Safe degreaser wash & engine bay dressing',
    price: 100,
    is_active: true,
  },
  {
    id: 5,
    service_name: 'Seat Cleaning',
    description: 'Deep stain removal & fabric/leather seat refresh',
    price: 120,
    is_active: true,
  },
  {
    id: 6,
    service_name: 'Carpet Cleaning',
    description: 'Deep extraction cleaning for vehicle carpets & floor mats',
    price: 50,
    is_active: true,
  },
  {
    id: 7,
    service_name: 'Full Interior Detailing',
    description: 'Complete deep cabin sanitizing, seats, carpets, trim & glass',
    price: 250,
    is_active: true,
  },
];

export const DEFAULT_SPECIAL_PACKAGES: SpecialPackage[] = [
  {
    id: 1,
    package_name: 'The Fresh Start',
    included_services: 'Basic exterior wash + Tyre shine',
    price: 100,
    is_active: true,
  },
  {
    id: 2,
    package_name: 'The Executive',
    included_services:
      'Exterior wash + Vacuuming + Dashboard polish + Tyre shine',
    price: 160,
    is_active: true,
  },
  {
    id: 3,
    package_name: 'The Ultimate Shine',
    included_services:
      'Full wash + Interior cleaning + Dashboard polish + Tyre shine',
    price: 270,
    is_active: true,
  },
];
