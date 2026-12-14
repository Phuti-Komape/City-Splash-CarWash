import {
  AdditionalService,
  AdminUser,
  BookingConfirmationSummary,
  BookingRecord,
  BookingStatus,
  BookingSubmissionInput,
  BusinessSettings,
  PublicCatalogData,
  SpecialPackage,
  VehicleWashPrice,
} from '../types/database';
import {
  BRAND_DEFAULTS,
  encodeNotesWithAddons,
  generateBookingReference,
} from '../utils/formatting';
import { isSupabaseConfigured, supabase } from './supabase';

function assertSupabaseReady(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Database connection is not configured. Please check environment settings.'
    );
  }
}

/**
 * PUBLIC CUSTOMER API
 * Only reads active services, wash prices, special packages, and public business settings.
 * NEVER reads `bookings` or `admin_users`.
 */
export async function fetchPublicCatalog(): Promise<PublicCatalogData> {
  assertSupabaseReady();

  const [vehiclesRes, addonsRes, packagesRes, settingsRes] = await Promise.all([
    supabase
      .from('vehicle_wash_prices')
      .select('id, vehicle_type, examples, basic_wash_price, full_wash_price, is_active')
      .eq('is_active', true)
      .order('id', { ascending: true }),
    supabase
      .from('additional_services')
      .select('id, service_name, description, price, is_active')
      .eq('is_active', true)
      .order('id', { ascending: true }),
    supabase
      .from('special_packages')
      .select('id, package_name, included_services, price, is_active')
      .eq('is_active', true)
      .order('id', { ascending: true }),
    supabase
      .from('business_settings')
      .select(
        'id, business_name, slogan, sub_tagline, house_call_fee, location, phone_whatsapp, email'
      )
      .limit(1)
      .maybeSingle(),
  ]);

  if (vehiclesRes.error) {
    throw new Error('Could not load vehicle wash prices. Please try again.');
  }
  if (addonsRes.error) {
    throw new Error('Could not load additional services. Please try again.');
  }
  if (packagesRes.error) {
    throw new Error('Could not load special packages. Please try again.');
  }
  if (settingsRes.error) {
    throw new Error('Could not load business settings. Please try again.');
  }

  return {
    vehiclePrices: (vehiclesRes.data ?? []).map((v) => ({
      ...v,
      basic_wash_price: Number(v.basic_wash_price),
      full_wash_price: Number(v.full_wash_price),
    })),
    additionalServices: (addonsRes.data ?? []).map((a) => ({
      ...a,
      price: Number(a.price),
    })),
    specialPackages: (packagesRes.data ?? []).map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    settings: settingsRes.data
      ? {
          ...settingsRes.data,
          house_call_fee: Number(
            settingsRes.data.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee
          ),
        }
      : null,
  };
}

/**
 * PUBLIC BOOKING INSERT ONLY
 * Inserts into `bookings` with minimal return (NO `.select()`), so the client NEVER
 * queries or exposes the `bookings` table after insert.
 */
export async function submitCustomerBooking(
  input: BookingSubmissionInput
): Promise<BookingConfirmationSummary> {
  assertSupabaseReady();

  const bookingReference = generateBookingReference();

  let primarySelectionLabel = '';
  let primarySelectionPrice = 0;
  let washTierValue: string | null = null;
  let packageIdValue: number | null = null;

  if (input.selectionMode === 'special-package' && input.selectedPackage) {
    primarySelectionLabel = input.selectedPackage.package_name;
    primarySelectionPrice = Number(input.selectedPackage.price);
    packageIdValue = input.selectedPackage.id;
    washTierValue = null;
  } else if (input.washTier === 'Full Wash') {
    primarySelectionLabel = 'Full Wash';
    primarySelectionPrice = Number(input.vehicle.full_wash_price);
    washTierValue = 'Full Wash';
  } else {
    primarySelectionLabel = 'Basic Wash';
    primarySelectionPrice = Number(input.vehicle.basic_wash_price);
    washTierValue = 'Basic Wash';
  }

  const addonsTotal = input.selectedAddons.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );
  const effectiveHouseCallFee = input.isHouseCall ? Number(input.houseCallFee) : 0;
  const totalAmount = primarySelectionPrice + addonsTotal + effectiveHouseCallFee;

  const encodedNotes = encodeNotesWithAddons(input.notes, input.selectedAddons);
  const effectiveAddress = input.isHouseCall
    ? input.serviceAddress.trim()
    : BRAND_DEFAULTS.washBayAddress;

  const { error } = await supabase.from('bookings').insert({
    booking_reference: bookingReference,
    customer_name: input.customerName.trim(),
    customer_phone: input.customerPhone.trim(),
    customer_email: input.customerEmail?.trim() || null,
    vehicle_type_id: input.vehicle.id,
    wash_tier: washTierValue,
    package_id: packageIdValue,
    is_house_call: input.isHouseCall,
    service_address: input.isHouseCall ? effectiveAddress : null,
    booking_date: input.bookingDate,
    booking_time: input.bookingTime,
    total_amount: totalAmount,
    notes: encodedNotes,
    status: 'Pending',
  });

  if (error) {
    throw new Error(
      'Unable to submit your booking right now. Please check your connection or WhatsApp 067 200 3883.'
    );
  }

  const vehicleTypeLabel = input.vehicle.examples
    ? `${input.vehicle.vehicle_type} (${input.vehicle.examples})`
    : input.vehicle.vehicle_type;

  return {
    bookingReference,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerEmail: input.customerEmail?.trim() || undefined,
    vehicleTypeLabel,
    primarySelectionLabel,
    primarySelectionPrice,
    addons: input.selectedAddons.map((a) => ({
      id: a.id,
      name: a.service_name,
      price: Number(a.price),
    })),
    isHouseCall: input.isHouseCall,
    houseCallFee: effectiveHouseCallFee,
    serviceAddress: effectiveAddress,
    bookingDate: input.bookingDate,
    bookingTime: input.bookingTime,
    totalAmount,
    notes: input.notes.trim(),
  };
}

/**
 * ADMIN AUTH & ROLE VERIFICATION
 * Checks that the active session user exists in `admin_users` (`user_id = session.user.id`).
 */
export async function verifyAdminUser(userId: string): Promise<AdminUser | null> {
  assertSupabaseReady();

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id, email, role, created_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as AdminUser;
}

/**
 * ADMIN API — Requires authenticated session verified against `admin_users`.
 */
export async function fetchAdminBookings(): Promise<BookingRecord[]> {
  assertSupabaseReady();

  const { data, error } = await supabase
    .from('bookings')
    .select(
      `
      id,
      booking_reference,
      customer_name,
      customer_phone,
      customer_email,
      vehicle_type_id,
      wash_tier,
      package_id,
      is_house_call,
      service_address,
      booking_date,
      booking_time,
      total_amount,
      notes,
      status,
      created_at,
      vehicle_wash_prices ( id, vehicle_type, examples ),
      special_packages ( id, package_name, included_services ),
      booking_additional_services (
        service_id,
        price_at_booking,
        additional_services ( id, service_name )
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Failed to load bookings. Please refresh and try again.');
  }

  return ((data ?? []) as unknown as BookingRecord[]).map((row) => ({
    ...row,
    total_amount: Number(row.total_amount),
  }));
}

export async function updateAdminBookingStatus(
  bookingId: number,
  status: BookingStatus
): Promise<void> {
  assertSupabaseReady();

  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId);

  if (error) {
    throw new Error('Could not update booking status. Please try again.');
  }
}

export async function fetchAdminCatalog(): Promise<PublicCatalogData> {
  assertSupabaseReady();

  const [vehiclesRes, addonsRes, packagesRes, settingsRes] = await Promise.all([
    supabase
      .from('vehicle_wash_prices')
      .select('id, vehicle_type, examples, basic_wash_price, full_wash_price, is_active')
      .order('id', { ascending: true }),
    supabase
      .from('additional_services')
      .select('id, service_name, description, price, is_active')
      .order('id', { ascending: true }),
    supabase
      .from('special_packages')
      .select('id, package_name, included_services, price, is_active')
      .order('id', { ascending: true }),
    supabase
      .from('business_settings')
      .select(
        'id, business_name, slogan, sub_tagline, house_call_fee, location, phone_whatsapp, email'
      )
      .limit(1)
      .maybeSingle(),
  ]);

  if (vehiclesRes.error || addonsRes.error || packagesRes.error || settingsRes.error) {
    throw new Error('Could not load pricing catalog from Supabase.');
  }

  return {
    vehiclePrices: (vehiclesRes.data ?? []).map((v) => ({
      ...v,
      basic_wash_price: Number(v.basic_wash_price),
      full_wash_price: Number(v.full_wash_price),
    })),
    additionalServices: (addonsRes.data ?? []).map((a) => ({
      ...a,
      price: Number(a.price),
    })),
    specialPackages: (packagesRes.data ?? []).map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    settings: settingsRes.data
      ? {
          ...settingsRes.data,
          house_call_fee: Number(
            settingsRes.data.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee
          ),
        }
      : null,
  };
}

export async function updateVehicleWashPrice(
  id: number,
  updates: Pick<
    VehicleWashPrice,
    'basic_wash_price' | 'full_wash_price' | 'is_active'
  >
): Promise<void> {
  assertSupabaseReady();

  const { error } = await supabase
    .from('vehicle_wash_prices')
    .update({
      basic_wash_price: updates.basic_wash_price,
      full_wash_price: updates.full_wash_price,
      is_active: updates.is_active,
    })
    .eq('id', id);

  if (error) {
    throw new Error('Failed to update vehicle wash price.');
  }
}

export async function updateAdditionalService(
  id: number,
  updates: Pick<AdditionalService, 'price' | 'description' | 'is_active'>
): Promise<void> {
  assertSupabaseReady();

  const { error } = await supabase
    .from('additional_services')
    .update({
      price: updates.price,
      description: updates.description,
      is_active: updates.is_active,
    })
    .eq('id', id);

  if (error) {
    throw new Error('Failed to update additional service.');
  }
}

export async function updateSpecialPackage(
  id: number,
  updates: Pick<SpecialPackage, 'price' | 'included_services' | 'is_active'>
): Promise<void> {
  assertSupabaseReady();

  const { error } = await supabase
    .from('special_packages')
    .update({
      price: updates.price,
      included_services: updates.included_services,
      is_active: updates.is_active,
    })
    .eq('id', id);

  if (error) {
    throw new Error('Failed to update special package.');
  }
}

export async function updateHouseCallFee(
  settingsId: number | null,
  houseCallFee: number
): Promise<BusinessSettings | null> {
  assertSupabaseReady();

  if (settingsId !== null) {
    const { data, error } = await supabase
      .from('business_settings')
      .update({ house_call_fee: houseCallFee })
      .eq('id', settingsId)
      .select(
        'id, business_name, slogan, sub_tagline, house_call_fee, location, phone_whatsapp, email'
      )
      .single();

    if (error) {
      throw new Error('Failed to update house call fee.');
    }
    return {
      ...data,
      house_call_fee: Number(data.house_call_fee),
    };
  }

  const { data, error } = await supabase
    .from('business_settings')
    .insert({
      business_name: BRAND_DEFAULTS.businessName,
      slogan: BRAND_DEFAULTS.tagline,
      sub_tagline: BRAND_DEFAULTS.subTagline,
      house_call_fee: houseCallFee,
      location: BRAND_DEFAULTS.locationDetail,
      phone_whatsapp: BRAND_DEFAULTS.phoneDisplay,
      email: BRAND_DEFAULTS.email,
    })
    .select(
      'id, business_name, slogan, sub_tagline, house_call_fee, location, phone_whatsapp, email'
    )
    .single();

  if (error) {
    throw new Error('Failed to save house call fee.');
  }
  return {
    ...data,
    house_call_fee: Number(data.house_call_fee),
  };
}
