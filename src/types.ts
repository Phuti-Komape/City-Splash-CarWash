export type ServiceCategoryId =
  | 'car-wash'
  | 'couch-cleaning'
  | 'mattress-cleaning'
  | 'window-cleaning'
  | 'carpet-cleaning'
  | 'custom-quote';

export type WindowVisualType =
  | 'small-window'
  | 'medium-window'
  | 'large-window'
  | 'sliding-door';

export type PromoBadgeType = 'FULL VALET' | 'EXTRAS' | 'ADD ONS' | 'CUSTOM QUOTE';

export interface ServiceItem {
  id: string;
  categoryId: Exclude<ServiceCategoryId, 'custom-quote'>;
  groupId: string;
  name: string;
  price: number;
  durationMins: number;
  description?: string;
  badge?: PromoBadgeType;
  isQuote?: boolean;
  pricePrefix?: string;
  windowVisual?: WindowVisualType;
}

export interface ServiceGroup {
  id: string;
  title: string;
  promoPill?: PromoBadgeType;
  highlightYellow?: boolean;
  subtitle?: string;
  items: ServiceItem[];
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  shortLabel: string;
  title: string;
  subtitle: string;
  indemnityNotice?: string;
  groups: ServiceGroup[];
}

export type CustomPropertyType =
  | 'Carpet Cleaning'
  | 'Residential Deep Cleaning'
  | 'Commercial Cleaning'
  | 'Industrial Deep Cleaning';

export interface CustomQuoteRequest {
  propertyType: CustomPropertyType;
  sizeOrRooms: string;
  details: string;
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
  isQuote?: boolean;
  pricePrefix?: string;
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
  customQuote?: CustomQuoteRequest;
  totalPrice: number;
  hasQuoteItems: boolean;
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
