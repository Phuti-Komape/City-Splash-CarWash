import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  PlusCircle,
  RefreshCw,
  Star,
  User,
  Wrench,
} from 'lucide-react';
import { TableSkeleton } from '../components/LoadingSkeletons';
import { useToast } from '../context/toastStore';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { submitCustomerBooking } from '../lib/api';
import { BookingConfirmationSummary, WashTier } from '../types/database';
import {
  BOOKING_TIME_SLOTS,
  BRAND_DEFAULTS,
  buildBookingWhatsAppUrl,
  formatDisplayDate,
  formatRand,
  formatSouthAfricanPhone,
  getTodayDateString,
  isPastDate,
  isValidOptionalEmail,
  isValidSouthAfricanPhone,
} from '../utils/formatting';

interface FormErrors {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  vehicleId?: string;
  selection?: string;
  bookingDate?: string;
  bookingTime?: string;
  serviceAddress?: string;
}

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { data, loading, error, refetch } = usePublicCatalog();
  const { showToast } = useToast();

  const today = getTodayDateString();
  const houseCallFee =
    data.settings?.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee;

  // Booking Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [vehicleId, setVehicleId] = useState<string>('');
  const [selectionMode, setSelectionMode] = useState<
    'wash-tier' | 'special-package'
  >('wash-tier');
  const [washTier, setWashTier] = useState<WashTier>('Full Wash');
  const [packageId, setPackageId] = useState<string>('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [isHouseCall, setIsHouseCall] = useState(
    searchParams.get('houseCall') === 'true'
  );
  const [serviceAddress, setServiceAddress] = useState('');
  const [bookingDate, setBookingDate] = useState(today);
  const [bookingTime, setBookingTime] = useState('09:00');
  const [notes, setNotes] = useState('');
  const [locating, setLocating] = useState(false);

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<BookingConfirmationSummary | null>(null);

  // Apply URL query pre-selections cleanly once catalog loads
  useEffect(() => {
    const qVehicleId = searchParams.get('vehicleId');
    const qTier = searchParams.get('tier');
    const qPackageId = searchParams.get('packageId');
    const qAddonId = searchParams.get('addonId');

    if (qVehicleId && data.vehiclePrices.some((v) => String(v.id) === qVehicleId)) {
      setVehicleId(qVehicleId);
    } else if (!vehicleId && data.vehiclePrices.length > 0) {
      setVehicleId(String(data.vehiclePrices[0].id));
    }

    if (qTier === 'Basic Wash' || qTier === 'Full Wash') {
      setSelectionMode('wash-tier');
      setWashTier(qTier);
    }

    if (
      qPackageId &&
      data.specialPackages.some((p) => String(p.id) === qPackageId)
    ) {
      setSelectionMode('special-package');
      setPackageId(qPackageId);
    } else if (!packageId && data.specialPackages.length > 0) {
      setPackageId(String(data.specialPackages[0].id));
    }

    if (qAddonId) {
      const parsedAddonId = Number(qAddonId);
      if (
        Number.isFinite(parsedAddonId) &&
        data.additionalServices.some((a) => a.id === parsedAddonId)
      ) {
        setSelectedAddonIds((prev) =>
          prev.includes(parsedAddonId) ? prev : [...prev, parsedAddonId]
        );
      }
    }
  }, [
    data.vehiclePrices,
    data.specialPackages,
    data.additionalServices,
    searchParams,
    vehicleId,
    packageId,
  ]);

  const selectedVehicle = useMemo(
    () => data.vehiclePrices.find((v) => String(v.id) === vehicleId) ?? null,
    [data.vehiclePrices, vehicleId]
  );

  const selectedPackage = useMemo(
    () => data.specialPackages.find((p) => String(p.id) === packageId) ?? null,
    [data.specialPackages, packageId]
  );

  const selectedAddons = useMemo(
    () => data.additionalServices.filter((a) => selectedAddonIds.includes(a.id)),
    [data.additionalServices, selectedAddonIds]
  );

  // Live ZAR Total Calculation strictly from database prices
  const pricingBreakdown = useMemo(() => {
    let basePrice = 0;
    let baseLabel = '';

    if (selectionMode === 'special-package' && selectedPackage) {
      basePrice = Number(selectedPackage.price);
      baseLabel = selectedPackage.package_name;
    } else if (selectedVehicle) {
      basePrice =
        washTier === 'Full Wash'
          ? Number(selectedVehicle.full_wash_price)
          : Number(selectedVehicle.basic_wash_price);
      baseLabel = `${selectedVehicle.vehicle_type} — ${washTier}`;
    }

    const addonsTotal = selectedAddons.reduce(
      (sum, item) => sum + Number(item.price),
      0
    );
    const mobileFee = isHouseCall ? Number(houseCallFee) : 0;

    return {
      basePrice,
      baseLabel,
      addonsTotal,
      mobileFee,
      total: basePrice + addonsTotal + mobileFee,
    };
  }, [
    selectionMode,
    selectedPackage,
    selectedVehicle,
    washTier,
    selectedAddons,
    isHouseCall,
    houseCallFee,
  ]);

  const toggleAddon = (id: number) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      showToast(
        'GPS is not supported on this device. Please type your Polokwane address.',
        'error'
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const coordsText = `GPS: ${pos.coords.latitude.toFixed(
          5
        )}, ${pos.coords.longitude.toFixed(5)}`;
        setServiceAddress((prev) =>
          prev.trim() ? `${prev.trim()} (${coordsText})` : `${coordsText}, Polokwane`
        );
        setFormErrors((prev) => ({ ...prev, serviceAddress: undefined }));
        showToast('GPS coordinates added to your House Call address.', 'success');
      },
      () => {
        setLocating(false);
        showToast(
          'Could not read GPS location. Please type your Polokwane street & suburb.',
          'error'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validateForm = (): FormErrors => {
    const errs: FormErrors = {};

    if (customerName.trim().length < 2) {
      errs.customerName = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidSouthAfricanPhone(customerPhone)) {
      errs.customerPhone =
        'Enter a valid South African phone number (e.g. 067 200 3883 or +27 67 200 3883).';
    }
    if (!isValidOptionalEmail(customerEmail)) {
      errs.customerEmail = 'Please enter a valid email address or leave it blank.';
    }
    if (!selectedVehicle) {
      errs.vehicleId = 'Please select your vehicle type.';
    }
    if (selectionMode === 'special-package' && !selectedPackage) {
      errs.selection = 'Please select a special package or switch to Vehicle Wash Tier.';
    }
    if (!bookingDate || isPastDate(bookingDate)) {
      errs.bookingDate = 'Please select today or a future date (past dates are not allowed).';
    }
    if (!bookingTime) {
      errs.bookingTime = 'Please select a preferred time slot.';
    }
    if (isHouseCall && serviceAddress.trim().length < 5) {
      errs.serviceAddress =
        'Please enter your Polokwane street address and suburb for a House Call.';
    }

    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const errs = validateForm();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Please fix the highlighted fields before submitting.', 'error');
      return;
    }

    if (!selectedVehicle) return;

    setSubmitting(true);
    try {
      const summary = await submitCustomerBooking({
        customerName,
        customerPhone,
        customerEmail,
        vehicle: selectedVehicle,
        vehiclesFromDb: data.vehiclesFromDb,
        selectionMode,
        washTier: selectionMode === 'wash-tier' ? washTier : null,
        selectedPackage: selectionMode === 'special-package' ? selectedPackage : null,
        packagesFromDb: data.packagesFromDb,
        selectedAddons,
        isHouseCall,
        houseCallFee,
        serviceAddress,
        bookingDate,
        bookingTime,
        notes,
      });

      setConfirmation(summary);
      showToast('Booking received! Send it to WhatsApp to confirm.', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Could not submit your booking. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForNewBooking = () => {
    setConfirmation(null);
    setSelectedAddonIds([]);
    setNotes('');
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confirmation View (Zero queries to `bookings` table!)
  if (confirmation) {
    const whatsappUrl = buildBookingWhatsAppUrl({
      bookingReference: confirmation.bookingReference,
      customerName: confirmation.customerName,
      customerPhone: confirmation.customerPhone,
      vehicleTypeLabel: confirmation.vehicleTypeLabel,
      primarySelectionLabel: confirmation.primarySelectionLabel,
      primarySelectionPrice: confirmation.primarySelectionPrice,
      addons: confirmation.addons,
      isHouseCall: confirmation.isHouseCall,
      houseCallFee: confirmation.houseCallFee,
      serviceAddress: confirmation.serviceAddress,
      bookingDate: confirmation.bookingDate,
      bookingTime: confirmation.bookingTime,
      totalAmount: confirmation.totalAmount,
      notes: confirmation.notes,
      businessPhone: data.settings?.phone_whatsapp,
    });

    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">
        <div className="rounded-3xl bg-gradient-to-br from-[#0052A3] via-[#0066CC] to-[#0B2350] border border-[#00A8E8]/50 p-6 text-center space-y-3 shadow-xl">
          <div className="w-14 h-14 rounded-full bg-[#FFD100] text-[#06142E] mx-auto flex items-center justify-center shadow-md">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white">
            BOOKING CONFIRMED!
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-md mx-auto">
            Thank you, <strong>{confirmation.customerName}</strong>! Tap below to send
            your booking reference straight to MN WASHOUSE on WhatsApp.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#06142E]/75 border border-[#FFD100]/60 px-5 py-2 text-sm sm:text-base font-black tracking-wider tabular-nums">
            <span className="text-slate-200">Reference:</span>
            <span className="text-[#FFD100]">{confirmation.bookingReference}</span>
          </div>
        </div>

        {/* 1-Click Pre-filled WhatsApp Button */}
        <div className="rounded-2xl bg-emerald-500/15 border-2 border-[#25D366] p-5 text-center space-y-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm sm:text-base font-black shadow-md transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Send Booking to WhatsApp ({BRAND_DEFAULTS.phoneDisplay})</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <p className="text-xs text-emerald-100">
            Pre-filled with your reference, vehicle, services, date/time, and total in
            ZAR.
          </p>
        </div>

        {/* Booking Summary Card */}
        <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-lg">
          <div className="px-5 py-3.5 bg-[#06142E] border-b border-white/10 flex items-center justify-between">
            <span className="text-sm font-extrabold text-white">
              Booking Summary
            </span>
            <span className="text-xs font-extrabold text-[#FFD100] tabular-nums">
              {confirmation.bookingReference}
            </span>
          </div>
          <div className="p-5 space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#06142E]/75 border border-white/10 p-3 space-y-1">
                <p className="text-xs font-bold text-[#93C5FD]">Date &amp; Time</p>
                <p className="font-extrabold text-white">
                  {formatDisplayDate(confirmation.bookingDate)} at{' '}
                  {confirmation.bookingTime}
                </p>
              </div>
              <div className="rounded-xl bg-[#06142E]/75 border border-white/10 p-3 space-y-1">
                <p className="text-xs font-bold text-[#93C5FD]">
                  {confirmation.isHouseCall ? 'House Call Address' : 'Wash Bay Location'}
                </p>
                <p className="font-bold text-white text-xs sm:text-sm">
                  {confirmation.serviceAddress}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#06142E]/75 border border-white/10 divide-y divide-white/10">
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-extrabold text-white">
                    {confirmation.primarySelectionLabel}
                  </p>
                  <p className="text-xs text-[#93C5FD]">
                    Vehicle: {confirmation.vehicleTypeLabel}
                  </p>
                </div>
                <span className="font-extrabold text-[#FFD100] tabular-nums">
                  {formatRand(confirmation.primarySelectionPrice)}
                </span>
              </div>

              {confirmation.addons.map((addon) => (
                <div
                  key={addon.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <span className="text-slate-200 font-semibold">{addon.name}</span>
                  <span className="font-bold text-[#FFD100] tabular-nums">
                    {formatRand(addon.price)}
                  </span>
                </div>
              ))}

              {confirmation.isHouseCall && (
                <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm bg-[#0066CC]/20">
                  <span className="font-bold text-white inline-flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-[#FFD100]" />
                    House Call (Mobile Service — Polokwane)
                  </span>
                  <span className="font-extrabold text-[#FFD100] tabular-nums">
                    +{formatRand(confirmation.houseCallFee)}
                  </span>
                </div>
              )}

              <div className="px-4 py-3.5 bg-[#0066CC]/30 flex items-center justify-between gap-2">
                <span className="font-extrabold text-white">Total Payable</span>
                <span className="text-xl font-black text-[#FFD100] tabular-nums">
                  {formatRand(confirmation.totalAmount)}
                </span>
              </div>
            </div>

            {confirmation.notes && (
              <p className="text-xs text-slate-300 bg-[#06142E]/60 border border-white/10 rounded-xl px-3.5 py-2.5">
                <strong className="text-[#FFD100]">Notes: </strong>
                {confirmation.notes}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleResetForNewBooking}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-[#0B1F42] hover:bg-white/10 text-sm font-bold text-white cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#00A8E8]" />
            <span>Book Another Wash</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD100]">
          INSTANT ONLINE BOOKING • POLOKWANE
        </p>
        <h1 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white mt-0.5">
          Book Your MN WASHOUSE Clean
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          Choose your vehicle, wash tier or special package, optional add-ons, and
          whether you&apos;d like to visit our Polokwane bay or add a{' '}
          <strong className="text-[#FFD100]">
            +{formatRand(houseCallFee)} House Call
          </strong>
          .
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-red-500/15 border border-red-400/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-red-100">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Could not load booking options</p>
              <p className="text-red-200/90 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : data.vehiclePrices.length === 0 ? (
        <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-6 text-center space-y-3">
          <p className="text-base font-extrabold text-white">
            Online booking catalog is being updated
          </p>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            No active services are loaded yet. You can still book immediately via
            WhatsApp or phone call!
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-1 flex-wrap">
            <a
              href={BRAND_DEFAULTS.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-xs sm:text-sm font-extrabold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp {BRAND_DEFAULTS.phoneDisplay}</span>
            </a>
            <a
              href={BRAND_DEFAULTS.phoneHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFD100] text-[#06142E] text-xs sm:text-sm font-black"
            >
              <Phone className="w-4 h-4" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Step 1: Vehicle Type & Wash Selection */}
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              1. Vehicle &amp; Wash Selection
            </h2>

            <div>
              <label
                htmlFor="vehicle-type"
                className="block text-xs sm:text-sm font-bold text-slate-200 mb-1.5"
              >
                Vehicle Type <span className="text-[#FFD100]">*</span>
              </label>
              <select
                id="vehicle-type"
                value={vehicleId}
                onChange={(e) => {
                  setVehicleId(e.target.value);
                  setFormErrors((prev) => ({ ...prev, vehicleId: undefined }));
                }}
                className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-3 text-sm font-bold text-white focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
              >
                {data.vehiclePrices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vehicle_type}
                    {v.examples ? ` (${v.examples})` : ''} — Basic{' '}
                    {formatRand(v.basic_wash_price)} / Full{' '}
                    {formatRand(v.full_wash_price)}
                  </option>
                ))}
              </select>
              {formErrors.vehicleId && (
                <p className="text-xs font-semibold text-red-300 mt-1">
                  {formErrors.vehicleId}
                </p>
              )}
            </div>

            {/* Mode Switcher: Wash Tier vs Special Package */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectionMode('wash-tier');
                    setFormErrors((prev) => ({ ...prev, selection: undefined }));
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    selectionMode === 'wash-tier'
                      ? 'bg-[#00A8E8] border-[#38BDF8] text-[#06142E]'
                      : 'bg-[#06142E] border-white/15 text-slate-200 hover:border-white/30'
                  }`}
                >
                  Basic / Full Wash
                </button>
                <button
                  type="button"
                  disabled={data.specialPackages.length === 0}
                  onClick={() => {
                    setSelectionMode('special-package');
                    setFormErrors((prev) => ({ ...prev, selection: undefined }));
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all inline-flex items-center justify-center gap-1.5 ${
                    selectionMode === 'special-package'
                      ? 'bg-[#FFD100] border-[#FFD100] text-[#06142E] cursor-pointer'
                      : data.specialPackages.length === 0
                      ? 'bg-[#06142E]/40 border-white/10 text-slate-500 cursor-not-allowed'
                      : 'bg-[#06142E] border-white/15 text-slate-200 hover:border-[#FFD100]/50 cursor-pointer'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>Special Packages</span>
                </button>
              </div>

              {selectionMode === 'wash-tier' && selectedVehicle ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['Basic Wash', 'Full Wash'] as WashTier[]).map((tier) => {
                    const price =
                      tier === 'Full Wash'
                        ? selectedVehicle.full_wash_price
                        : selectedVehicle.basic_wash_price;
                    const active = washTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setWashTier(tier)}
                        className={`text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0066CC]/30 border-[#FFD100]'
                            : 'bg-[#06142E]/75 border-white/15 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-sm text-white">
                            {tier}
                          </span>
                          <span className="text-lg font-black text-[#FFD100] tabular-nums">
                            {formatRand(price)}
                          </span>
                        </div>
                        <p className="text-xs text-[#93C5FD] mt-1">
                          {tier === 'Full Wash'
                            ? 'Complete exterior wash, interior clean & shine'
                            : 'Exterior foam wash, rinse & chamois dry'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.specialPackages.map((pkg) => {
                    const active = String(pkg.id) === packageId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setPackageId(String(pkg.id))}
                        className={`w-full text-left rounded-xl border-2 p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0066CC]/35 border-[#FFD100]'
                            : 'bg-[#06142E]/75 border-white/15 hover:border-white/30'
                        }`}
                      >
                        <div>
                          <p className="font-black italic text-sm sm:text-base text-white">
                            {pkg.package_name}
                          </p>
                          <p className="text-xs text-[#93C5FD] mt-0.5">
                            {pkg.included_services}
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#FFD100] text-[#06142E] px-3 py-1 text-base font-black tabular-nums shrink-0">
                          {formatRand(pkg.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {formErrors.selection && (
                <p className="text-xs font-semibold text-red-300">
                  {formErrors.selection}
                </p>
              )}
            </div>
          </div>

          {/* Step 2: Optional Additional Services */}
          {data.additionalServices.length > 0 && (
            <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#00A8E8]" />
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  2. Optional Add-Ons
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {data.additionalServices.map((svc) => {
                  const checked = selectedAddonIds.includes(svc.id);
                  return (
                    <label
                      key={svc.id}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-2.5 cursor-pointer transition-all select-none ${
                        checked
                          ? 'bg-[#0066CC]/30 border-[#FFD100]'
                          : 'bg-[#06142E]/70 border-white/15 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(svc.id)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-[#FFD100] border-[#FFD100] text-[#06142E]'
                              : 'border-white/30 bg-transparent'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          {svc.service_name}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm font-black text-[#FFD100] tabular-nums shrink-0">
                        +{formatRand(svc.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Location (In-Bay vs +R30 House Call) & Date/Time */}
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#FFD100]" />
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                3. Location, Date &amp; Time
              </h2>
            </div>

            {/* +R30 House Call Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsHouseCall(false);
                  setFormErrors((prev) => ({ ...prev, serviceAddress: undefined }));
                }}
                className={`text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
                  !isHouseCall
                    ? 'bg-[#0066CC]/30 border-[#00A8E8]'
                    : 'bg-[#06142E]/75 border-white/15 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-white">
                    <Building2 className="w-4 h-4 text-[#00A8E8]" />
                    In-Bay Wash
                  </span>
                  <span className="text-[11px] font-extrabold text-emerald-300">
                    R0 Extra
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {BRAND_DEFAULTS.locationDetail}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsHouseCall(true)}
                className={`text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
                  isHouseCall
                    ? 'bg-[#0066CC]/35 border-[#FFD100]'
                    : 'bg-[#06142E]/75 border-white/15 hover:border-[#FFD100]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-white">
                    <Home className="w-4 h-4 text-[#FFD100]" />
                    House Call (Mobile)
                  </span>
                  <span className="rounded-full bg-[#FFD100] px-2 py-0.5 text-[10px] font-black text-[#06142E]">
                    +{formatRand(houseCallFee)}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  We come to your home, office or location anywhere in Polokwane.
                </p>
              </button>
            </div>

            {isHouseCall && (
              <div className="rounded-xl bg-[#06142E]/80 border border-[#FFD100]/45 p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <label
                    htmlFor="house-call-address"
                    className="text-xs sm:text-sm font-bold text-white"
                  >
                    Polokwane Street &amp; Suburb Address{' '}
                    <span className="text-[#FFD100]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs font-black cursor-pointer shrink-0 disabled:opacity-70"
                  >
                    {locating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>{locating ? 'Locating...' : 'Add GPS Pin'}</span>
                  </button>
                </div>
                <input
                  id="house-call-address"
                  type="text"
                  value={serviceAddress}
                  onChange={(e) => {
                    setServiceAddress(e.target.value);
                    setFormErrors((prev) => ({
                      ...prev,
                      serviceAddress: undefined,
                    }));
                  }}
                  placeholder="e.g., 14 Marshall Street, Bendor Park, Polokwane"
                  className="w-full rounded-xl border border-white/20 bg-[#0B1F42] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#00A8E8] focus:outline-none"
                />
                {formErrors.serviceAddress && (
                  <p className="text-xs font-semibold text-red-300">
                    {formErrors.serviceAddress}
                  </p>
                )}
              </div>
            )}

            {/* Date & Time Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-date"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  <Calendar className="w-4 h-4 text-[#00A8E8]" />
                  <span>
                    Preferred Date <span className="text-[#FFD100]">*</span>
                  </span>
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={today}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setFormErrors((prev) => ({ ...prev, bookingDate: undefined }));
                  }}
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm font-bold text-white focus:border-[#00A8E8] focus:outline-none"
                />
                {formErrors.bookingDate && (
                  <p className="text-xs font-semibold text-red-300 mt-1">
                    {formErrors.bookingDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-time"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  <Clock className="w-4 h-4 text-[#00A8E8]" />
                  <span>
                    Preferred Time <span className="text-[#FFD100]">*</span>
                  </span>
                </label>
                <select
                  id="booking-time"
                  value={bookingTime}
                  onChange={(e) => {
                    setBookingTime(e.target.value);
                    setFormErrors((prev) => ({ ...prev, bookingTime: undefined }));
                  }}
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:border-[#00A8E8] focus:outline-none"
                >
                  {BOOKING_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {formErrors.bookingTime && (
                  <p className="text-xs font-semibold text-red-300 mt-1">
                    {formErrors.bookingTime}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step 4: Customer Details */}
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#00A8E8]" />
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                4. Your Contact Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  Full Name <span className="text-[#FFD100]">*</span>
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFormErrors((prev) => ({ ...prev, customerName: undefined }));
                  }}
                  placeholder="e.g., Kagiso Molepo"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none"
                />
                {formErrors.customerName && (
                  <p className="text-xs font-semibold text-red-300 mt-1">
                    {formErrors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  South African Phone / WhatsApp{' '}
                  <span className="text-[#FFD100]">*</span>
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(formatSouthAfricanPhone(e.target.value));
                    setFormErrors((prev) => ({
                      ...prev,
                      customerPhone: undefined,
                    }));
                  }}
                  placeholder="067 200 3883"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 tabular-nums focus:border-[#00A8E8] focus:outline-none"
                />
                {formErrors.customerPhone && (
                  <p className="text-xs font-semibold text-red-300 mt-1">
                    {formErrors.customerPhone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="customer-email"
                  className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  Email Address (Optional)
                </label>
                <input
                  id="customer-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    setFormErrors((prev) => ({
                      ...prev,
                      customerEmail: undefined,
                    }));
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none"
                />
                {formErrors.customerEmail && (
                  <p className="text-xs font-semibold text-red-300 mt-1">
                    {formErrors.customerEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
                >
                  Vehicle Model / Notes (Optional)
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Blue BMW 3 Series, Gate code #4412"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live Total Summary & Submit Button */}
          <div className="rounded-2xl bg-gradient-to-r from-[#0B2350] to-[#0052A3] border-2 border-[#FFD100] p-5 space-y-4 shadow-xl">
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-blue-100">
                <span>{pricingBreakdown.baseLabel || 'Selected Wash'}</span>
                <span className="font-bold text-white tabular-nums">
                  {formatRand(pricingBreakdown.basePrice)}
                </span>
              </div>
              {pricingBreakdown.addonsTotal > 0 && (
                <div className="flex items-center justify-between text-blue-100">
                  <span>Additional Services ({selectedAddons.length})</span>
                  <span className="font-bold text-white tabular-nums">
                    +{formatRand(pricingBreakdown.addonsTotal)}
                  </span>
                </div>
              )}
              {isHouseCall && (
                <div className="flex items-center justify-between text-[#FFD100]">
                  <span>House Call (Mobile Service — Polokwane)</span>
                  <span className="font-bold tabular-nums">
                    +{formatRand(pricingBreakdown.mobileFee)}
                  </span>
                </div>
              )}
              <div className="pt-2.5 mt-2 border-t border-white/20 flex items-center justify-between">
                <span className="text-base font-extrabold text-white">
                  Estimated Total
                </span>
                <span className="text-2xl font-black text-[#FFD100] tabular-nums">
                  {formatRand(pricingBreakdown.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] active:scale-[0.99] text-[#06142E] text-sm sm:text-base font-black shadow-lg transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Submitting Booking...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Confirm Booking ({formatRand(pricingBreakdown.total)})</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
