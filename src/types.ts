export type ServiceCategoryId =
  | 'vehicle-wash'
  | 'special-packages'
  | 'additional-services';

export interface ServiceItem {
  id: string;
  categoryId: ServiceCategoryId;
  groupId: string;
  name: string;
  price: number;
  durationMins: number;
  description?: string;
  tier?: 'Basic Wash' | 'Full Wash';
  vehicleType?: string;
  badge?: string;
}

export interface VehicleWashRow {
  vehicleType: string;
  examples?: string;
  basicServiceId: string;
  fullServiceId: string;
}

export interface ServiceGroup {
  id: string;
  title: string;
  subtitle?: string;
  highlightYellow?: boolean;
  items: ServiceItem[];
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  shortLabel: string;
  title: string;
  subtitle: string;
  groups: ServiceGroup[];
}

export interface GpsCoords {
  lat: number;
  lng: number;
}

export type PaymentMethod = 'card-speedpoint' | 'cash' | 'eft';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface BookingLineItem {
  serviceId: string;
  name: string;
  categoryId: ServiceCategoryId;
  quantity: number;
  unitPrice: number;
  durationMins: number;
}

export interface Booking {
  id: string;
  ref: string;
  createdAt: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  totalDurationMins: number;
  items: BookingLineItem[];
  isHouseCall: boolean;
  houseCallFee: number;
  servicesSubtotal: number;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  streetAddress: string;
  complexName: string;
  suburb: string;
  fullAddress: string;
  gpsCoords?: GpsCoords;
  notes: string;
  paymentMethod: PaymentMethod;
  waterAndPowerConfirmed: boolean;
  status: BookingStatus;
}

export interface BlockedSlot {
  id: string;
  date: string; // YYYY-MM-DD
  allDay: boolean;
  startHour?: number; // 8..17
  endHour?: number; // 9..18
  reason: string;
  createdAt: string;
}

export type PriceOverrides = Record<string, number>;
