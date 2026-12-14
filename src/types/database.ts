export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export const BOOKING_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export type WashTier = 'Basic Wash' | 'Full Wash';

export interface VehicleWashPrice {
  id: number;
  vehicle_type: string;
  examples: string | null;
  basic_wash_price: number;
  full_wash_price: number;
  is_active: boolean;
  created_at?: string;
}

export interface AdditionalService {
  id: number;
  service_name: string;
  description: string | null;
  price: number;
  is_active: boolean;
  created_at?: string;
}

export interface SpecialPackage {
  id: number;
  package_name: string;
  included_services: string | null;
  price: number;
  is_active: boolean;
  created_at?: string;
}

export interface BusinessSettings {
  id: number;
  business_name: string;
  slogan: string | null;
  sub_tagline: string | null;
  house_call_fee: number;
  location: string | null;
  phone_whatsapp: string | null;
  email: string | null;
}

export interface AdminUser {
  user_id: string;
  email: string | null;
  role: string | null;
  created_at?: string;
}

export interface BookingAddonJoin {
  service_id: number;
  price_at_booking: number;
  additional_services: {
    id: number;
    service_name: string;
  } | null;
}

export interface BookingRecord {
  id: number;
  booking_reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  vehicle_type_id: number | null;
  wash_tier: string | null;
  package_id: number | null;
  is_house_call: boolean;
  service_address: string | null;
  booking_date: string;
  booking_time: string;
  total_amount: number;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
  vehicle_wash_prices?: {
    id: number;
    vehicle_type: string;
    examples: string | null;
  } | null;
  special_packages?: {
    id: number;
    package_name: string;
    included_services: string | null;
  } | null;
  booking_additional_services?: BookingAddonJoin[] | null;
}

export interface PublicCatalogData {
  vehiclePrices: VehicleWashPrice[];
  additionalServices: AdditionalService[];
  specialPackages: SpecialPackage[];
  settings: BusinessSettings | null;
  vehiclesFromDb: boolean;
  packagesFromDb: boolean;
  addonsFromDb: boolean;
}

export interface BookingSubmissionInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  vehicle: VehicleWashPrice;
  vehiclesFromDb: boolean;
  selectionMode: 'wash-tier' | 'special-package';
  washTier: WashTier | null;
  selectedPackage: SpecialPackage | null;
  packagesFromDb: boolean;
  selectedAddons: AdditionalService[];
  isHouseCall: boolean;
  houseCallFee: number;
  serviceAddress: string;
  bookingDate: string;
  bookingTime: string;
  notes: string;
}

export interface BookingConfirmationSummary {
  bookingReference: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  vehicleTypeLabel: string;
  primarySelectionLabel: string;
  primarySelectionPrice: number;
  addons: { id: number; name: string; price: number }[];
  isHouseCall: boolean;
  houseCallFee: number;
  serviceAddress: string;
  bookingDate: string;
  bookingTime: string;
  totalAmount: number;
  notes: string;
}
