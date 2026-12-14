import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Car,
  Clock,
  ExternalLink,
  Home,
  ListChecks,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Star,
  Wrench,
} from 'lucide-react';
import { MNWashouseLogo } from '../components/BrandAssets';
import {
  AdminBookingsSkeleton,
  TableSkeleton,
} from '../components/LoadingSkeletons';
import { useToast } from '../context/toastStore';
import {
  fetchAdminBookings,
  fetchAdminCatalog,
  seedOfficialCatalogInSupabase,
  updateAdditionalService,
  updateAdminBookingStatus,
  updateHouseCallFee,
  updateSpecialPackage,
  updateVehicleWashPrice,
} from '../lib/api';
import { supabase } from '../lib/supabase';
import {
  AdditionalService,
  AdminUser,
  BOOKING_STATUSES,
  BookingRecord,
  BookingStatus,
  BusinessSettings,
  SpecialPackage,
  VehicleWashPrice,
} from '../types/database';
import {
  BRAND_DEFAULTS,
  buildAdminWhatsAppClientUrl,
  buildGoogleMapsLink,
  extractNotesAndAddons,
  formatDisplayDate,
  formatRand,
  normalizePhoneForTel,
} from '../utils/formatting';

interface AdminDashboardPageProps {
  admin: AdminUser;
}

type AdminTab = 'bookings' | 'pricing';
type StatusFilter = 'All' | BookingStatus;
type ServiceModeFilter = 'All' | 'In-Bay' | 'House Call';
type SortMode = 'newest' | 'upcoming';

const STATUS_STYLES: Record<BookingStatus, string> = {
  Pending: 'bg-[#FFD100]/20 text-[#FFD100] border-[#FFD100]/50',
  Confirmed: 'bg-[#00A8E8]/20 text-[#38BDF8] border-[#00A8E8]/50',
  'In Progress': 'bg-indigo-500/25 text-indigo-200 border-indigo-400/50',
  Completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
  Cancelled: 'bg-white/10 text-slate-400 border-white/15',
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  admin,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [loggingOut, setLoggingOut] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [serviceFilter, setServiceFilter] = useState<ServiceModeFilter>('All');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [updatingBookingId, setUpdatingBookingId] = useState<number | null>(
    null
  );

  // Pricing & Package Manager state
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<VehicleWashPrice[]>([]);
  const [addons, setAddons] = useState<AdditionalService[]>([]);
  const [packages, setPackages] = useState<SpecialPackage[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [houseCallFeeDraft, setHouseCallFeeDraft] = useState<string>(
    String(BRAND_DEFAULTS.defaultHouseCallFee)
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const rows = await fetchAdminBookings();
      setBookings(rows);
    } catch (err) {
      setBookingsError(
        err instanceof Error ? err.message : 'Failed to load bookings.'
      );
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const catalog = await fetchAdminCatalog();
      setVehicles(catalog.vehiclePrices);
      setAddons(catalog.additionalServices);
      setPackages(catalog.specialPackages);
      setSettings(catalog.settings);
      setHouseCallFeeDraft(
        String(
          catalog.settings?.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee
        )
      );
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : 'Failed to load pricing catalog.'
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
    void loadCatalog();

    // Realtime subscription for incoming bookings
    const channel = supabase
      .channel('admin-bookings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          void loadBookings();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadBookings, loadCatalog]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    showToast('Signed out securely.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const handleStatusChange = async (
    bookingId: number,
    nextStatus: BookingStatus
  ) => {
    setUpdatingBookingId(bookingId);
    try {
      await updateAdminBookingStatus(bookingId, nextStatus);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b))
      );
      showToast(`Booking status updated to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update booking status.',
        'error'
      );
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleSeedOfficialCatalog = async () => {
    setSavingKey('seed-catalog');
    try {
      await seedOfficialCatalogInSupabase();
      await loadCatalog();
      showToast(
        'Official MN WASHOUSE price list seeded into Supabase!',
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Could not seed prices. Check Supabase RLS policies.',
        'error'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveHouseCallFee = async () => {
    const parsed = Number(houseCallFeeDraft);
    if (!Number.isFinite(parsed) || parsed < 0) {
      showToast('House call fee must be a valid non-negative number.', 'error');
      return;
    }
    setSavingKey('house-call-fee');
    try {
      const updated = await updateHouseCallFee(settings?.id ?? null, parsed);
      setSettings(updated);
      showToast(`House call fee updated to ${formatRand(parsed)}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save house call fee.',
        'error'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveVehicle = async (item: VehicleWashPrice) => {
    if (item.basic_wash_price < 0 || item.full_wash_price < 0) {
      showToast('Prices cannot be negative.', 'error');
      return;
    }
    setSavingKey(`vehicle-${item.id}`);
    try {
      await updateVehicleWashPrice(item.id, {
        basic_wash_price: item.basic_wash_price,
        full_wash_price: item.full_wash_price,
        is_active: item.is_active,
      });
      showToast(`Saved ${item.vehicle_type}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save vehicle price.',
        'error'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAddon = async (item: AdditionalService) => {
    if (item.price < 0) {
      showToast('Price cannot be negative.', 'error');
      return;
    }
    setSavingKey(`addon-${item.id}`);
    try {
      await updateAdditionalService(item.id, {
        price: item.price,
        description: item.description,
        is_active: item.is_active,
      });
      showToast(`Saved ${item.service_name}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save additional service.',
        'error'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSavePackage = async (item: SpecialPackage) => {
    if (item.price < 0) {
      showToast('Price cannot be negative.', 'error');
      return;
    }
    setSavingKey(`pkg-${item.id}`);
    try {
      await updateSpecialPackage(item.id, {
        price: item.price,
        included_services: item.included_services,
        is_active: item.is_active,
      });
      showToast(`Saved ${item.package_name}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save special package.',
        'error'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const filteredBookings = useMemo(() => {
    const list = bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (serviceFilter === 'House Call' && !b.is_house_call) return false;
      if (serviceFilter === 'In-Bay' && b.is_house_call) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'upcoming') {
        const cmpDate = a.booking_date.localeCompare(b.booking_date);
        if (cmpDate !== 0) return cmpDate;
        return a.booking_time.localeCompare(b.booking_time);
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [bookings, statusFilter, serviceFilter, sortMode]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'Pending').length,
    [bookings]
  );

  return (
    <div className="min-h-screen bg-[#06142E] text-white flex flex-col">
      {/* Dedicated Admin Header */}
      <header className="sticky top-0 z-40 bg-[#040D20]/95 backdrop-blur-md border-b border-[#00A8E8]/30 shadow-lg">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MNWashouseLogo compact />
            <span className="hidden md:inline-flex items-center rounded-full bg-[#FFD100] text-[#06142E] px-2.5 py-0.5 text-[11px] font-black">
              ADMIN PORTAL
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs font-bold text-white truncate max-w-[200px]">
                {admin.email || 'Authorized Admin'}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#00A8E8]">
                {admin.role || 'Admin'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/40 text-xs font-extrabold text-red-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogOut className="w-3.5 h-3.5" />
              )}
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-5 py-6 space-y-6">
        {/* Main Admin Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-[#00A8E8] text-[#06142E]'
                  : 'bg-[#0B1F42] text-slate-200 border border-white/15 hover:bg-white/10'
              }`}
            >
              <ListChecks className="w-4 h-4" />
              <span>Bookings Management</span>
              {pendingCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black tabular-nums ${
                    activeTab === 'bookings'
                      ? 'bg-[#06142E] text-[#FFD100]'
                      : 'bg-[#FFD100] text-[#06142E]'
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pricing')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                activeTab === 'pricing'
                  ? 'bg-[#00A8E8] text-[#06142E]'
                  : 'bg-[#0B1F42] text-slate-200 border border-white/15 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Price &amp; Package Manager</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === 'bookings') void loadBookings();
              else void loadCatalog();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F42] hover:bg-white/10 border border-white/15 text-xs font-bold text-[#93C5FD] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* TAB 1: BOOKINGS MANAGEMENT */}
        {activeTab === 'bookings' ? (
          <section className="space-y-4">
            {/* Filters & Sort Controls */}
            <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* Status filter pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(['All', ...BOOKING_STATUSES] as StatusFilter[]).map((st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#FFD100] text-[#06142E] border-[#FFD100]'
                          : 'bg-[#06142E] text-slate-300 border-white/15 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>

              {/* Service Type Filter & Sort */}
              <div className="flex items-center flex-wrap gap-2">
                <div className="inline-flex rounded-xl bg-[#06142E] p-0.5 border border-white/15">
                  {(['All', 'In-Bay', 'House Call'] as ServiceModeFilter[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setServiceFilter(mode)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          serviceFilter === mode
                            ? 'bg-[#00A8E8] text-[#06142E]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    )
                  )}
                </div>

                <select
                  aria-label="Sort bookings"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="rounded-xl border border-white/15 bg-[#06142E] px-3 py-1.5 text-xs font-bold text-white focus:border-[#00A8E8] focus:outline-none"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="upcoming">Sort: Upcoming Date</option>
                </select>
              </div>
            </div>

            {bookingsError && (
              <div
                role="alert"
                className="rounded-2xl bg-red-500/15 border border-red-400/50 p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-100"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>{bookingsError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadBookings()}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {bookingsLoading ? (
              <AdminBookingsSkeleton count={4} />
            ) : filteredBookings.length === 0 ? (
              <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-10 text-center space-y-2">
                <Calendar className="w-10 h-10 text-slate-500 mx-auto" />
                <p className="text-sm font-extrabold text-white">
                  No bookings match these filters
                </p>
                <p className="text-xs text-slate-400">
                  Customer bookings submitted on /book will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredBookings.map((booking) => {
                  const vehicleLabel = booking.vehicle_wash_prices
                    ? booking.vehicle_wash_prices.examples
                      ? `${booking.vehicle_wash_prices.vehicle_type} (${booking.vehicle_wash_prices.examples})`
                      : booking.vehicle_wash_prices.vehicle_type
                    : 'Vehicle specified in booking';

                  const primaryService = booking.special_packages
                    ? `Package: ${booking.special_packages.package_name}`
                    : booking.wash_tier || 'Standard Wash';

                  const joinedAddons = (
                    booking.booking_additional_services ?? []
                  ).map((item) => {
                    const name =
                      item.additional_services?.service_name ??
                      `Service #${item.service_id}`;
                    return `${name} (${formatRand(Number(item.price_at_booking))})`;
                  });

                  const { cleanNotes, parsedAddons } = extractNotesAndAddons(
                    booking.notes
                  );
                  const allAddonLabels =
                    joinedAddons.length > 0 ? joinedAddons : parsedAddons;

                  const whatsappUrl = buildAdminWhatsAppClientUrl({
                    customerName: booking.customer_name,
                    customerPhone: booking.customer_phone,
                    bookingReference: booking.booking_reference,
                    bookingDate: booking.booking_date,
                    bookingTime: booking.booking_time,
                    isHouseCall: booking.is_house_call,
                    serviceAddress: booking.service_address,
                  });

                  return (
                    <article
                      key={booking.id}
                      className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-md"
                    >
                      {/* Top Header */}
                      <div className="px-4 py-3 bg-[#06142E] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="rounded-lg bg-[#FFD100] text-[#06142E] px-2.5 py-0.5 text-xs font-black tabular-nums">
                            {booking.booking_reference}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-white">
                            <Calendar className="w-3.5 h-3.5 text-[#00A8E8]" />
                            {formatDisplayDate(booking.booking_date)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#93C5FD] tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#FFD100]" />
                            {booking.booking_time}
                          </span>
                          {booking.is_house_call ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD100]/20 border border-[#FFD100]/50 px-2.5 py-0.5 text-[10px] font-black text-[#FFD100]">
                              <Home className="w-3 h-3" /> House Call
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#00A8E8]/20 border border-[#00A8E8]/40 px-2.5 py-0.5 text-[10px] font-black text-[#38BDF8]">
                              <Building2 className="w-3 h-3" /> In-Bay
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                              STATUS_STYLES[booking.status] ?? STATUS_STYLES.Pending
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="text-base sm:text-lg font-black text-[#FFD100] tabular-nums">
                            {formatRand(booking.total_amount)}
                          </span>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-4 space-y-3.5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                          <div className="space-y-1.5">
                            <p className="text-base font-extrabold text-white">
                              {booking.customer_name}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:${normalizePhoneForTel(
                                  booking.customer_phone
                                )}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#06142E] border border-white/15 px-2.5 py-1 text-xs font-bold text-[#FFD100] hover:border-[#FFD100] tabular-nums"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {booking.customer_phone}
                              </a>
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] px-2.5 py-1 text-xs font-extrabold text-white"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                            {booking.customer_email && (
                              <p className="text-xs text-slate-400">
                                {booking.customer_email}
                              </p>
                            )}
                          </div>

                          <div className="rounded-xl bg-[#06142E]/75 border border-white/10 p-3 space-y-1">
                            <p className="font-extrabold text-white">
                              {vehicleLabel}
                            </p>
                            <p className="text-xs font-bold text-[#00A8E8]">
                              {primaryService}
                            </p>
                            {allAddonLabels.length > 0 && (
                              <p className="text-xs text-slate-300 pt-0.5">
                                <strong className="text-[#FFD100]">Add-ons: </strong>
                                {allAddonLabels.join(', ')}
                              </p>
                            )}
                          </div>
                        </div>

                        {booking.is_house_call && booking.service_address && (
                          <div className="rounded-xl bg-[#06142E]/75 border border-[#FFD100]/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-start gap-1.5 text-slate-200">
                              <MapPin className="w-4 h-4 text-[#FFD100] shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-white">
                                  House Call Address:{' '}
                                </strong>
                                {booking.service_address}
                              </span>
                            </span>
                            <a
                              href={buildGoogleMapsLink(booking.service_address)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-extrabold text-[#00A8E8] hover:text-[#FFD100]"
                            >
                              <span>Open Maps</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}

                        {cleanNotes && (
                          <p className="text-xs text-amber-100 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3.5 py-2">
                            <strong className="text-[#FFD100]">Notes: </strong>
                            {cleanNotes}
                          </p>
                        )}

                        {/* Live Status Dropdown */}
                        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">
                            Created:{' '}
                            {new Date(booking.created_at).toLocaleString('en-ZA')}
                          </span>
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`status-${booking.id}`}
                              className="text-xs font-bold text-[#93C5FD]"
                            >
                              Update Status:
                            </label>
                            <select
                              id={`status-${booking.id}`}
                              value={booking.status}
                              disabled={updatingBookingId === booking.id}
                              onChange={(e) =>
                                void handleStatusChange(
                                  booking.id,
                                  e.target.value as BookingStatus
                                )
                              }
                              className="rounded-xl border border-[#00A8E8]/50 bg-[#06142E] px-3 py-1.5 text-xs font-extrabold text-white focus:border-[#FFD100] focus:outline-none disabled:opacity-50"
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            {updatingBookingId === booking.id && (
                              <Loader2 className="w-4 h-4 animate-spin text-[#FFD100]" />
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          /* TAB 2: PRICE & PACKAGE MANAGER */
          <section className="space-y-6">
            {catalogError && (
              <div
                role="alert"
                className="rounded-2xl bg-red-500/15 border border-red-400/50 p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-100"
              >
                <span>{catalogError}</span>
                <button
                  type="button"
                  onClick={() => void loadCatalog()}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {catalogLoading ? (
              <TableSkeleton rows={6} />
            ) : (
              <>
                {(vehicles.length === 0 ||
                  packages.length === 0 ||
                  addons.length === 0 ||
                  !settings) && (
                  <div className="rounded-2xl bg-[#0066CC]/25 border border-[#00A8E8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h2 className="text-sm sm:text-base font-extrabold text-white">
                        Seed Official MN WASHOUSE Price List to Supabase
                      </h2>
                      <p className="text-xs text-blue-100 mt-0.5">
                        One or more pricing tables in Supabase are currently empty.
                        Populate all 9 vehicle wash tiers, 3 special packages, 7
                        additional services, and the R30 House Call fee in one click.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingKey === 'seed-catalog'}
                      onClick={() => void handleSeedOfficialCatalog()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {savingKey === 'seed-catalog' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>Load Official Prices</span>
                    </button>
                  </div>
                )}

                {/* House Call Fee Manager */}
                <div className="rounded-2xl bg-[#0B1F42] border border-[#FFD100]/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Home className="w-5 h-5 text-[#FFD100]" />
                      <h2 className="text-base font-extrabold text-white">
                        Mobile House Call Fee (Polokwane)
                      </h2>
                    </div>
                    <p className="text-xs text-[#93C5FD]">
                      Updates `business_settings.house_call_fee` live across the
                      customer website and booking estimator.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-black text-[#FFD100]">R</span>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      aria-label="House call fee in Rand"
                      value={houseCallFeeDraft}
                      onChange={(e) => setHouseCallFeeDraft(e.target.value)}
                      className="w-24 rounded-xl border border-white/20 bg-[#06142E] px-3 py-2 text-sm font-black text-right text-white tabular-nums focus:border-[#00A8E8] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={savingKey === 'house-call-fee'}
                      onClick={() => void handleSaveHouseCallFee()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs font-black cursor-pointer disabled:opacity-60"
                    >
                      {savingKey === 'house-call-fee' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>Save Fee</span>
                    </button>
                  </div>
                </div>

                {/* Vehicle Wash Prices Manager */}
                <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden">
                  <div className="px-4 py-3 bg-[#06142E] border-b border-white/10 flex items-center gap-2">
                    <Car className="w-4 h-4 text-[#00A8E8]" />
                    <h2 className="text-sm sm:text-base font-extrabold text-white">
                      Vehicle Wash Prices (`vehicle_wash_prices`)
                    </h2>
                  </div>

                  {vehicles.length === 0 ? (
                    <p className="p-5 text-xs text-slate-400">
                      No rows in `vehicle_wash_prices`. Run `supabase/seed_and_rls.sql`
                      in Supabase SQL Editor to seed initial prices.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {vehicles.map((v) => (
                        <div
                          key={v.id}
                          className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-white">
                              {v.vehicle_type}
                            </p>
                            {v.examples && (
                              <p className="text-xs text-[#93C5FD]">{v.examples}</p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <label className="flex items-center gap-1 text-xs font-bold text-slate-300">
                              <span>Basic R</span>
                              <input
                                type="number"
                                min={0}
                                value={v.basic_wash_price}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setVehicles((prev) =>
                                    prev.map((row) =>
                                      row.id === v.id
                                        ? {
                                            ...row,
                                            basic_wash_price: Number.isFinite(val)
                                              ? val
                                              : 0,
                                          }
                                        : row
                                    )
                                  );
                                }}
                                className="w-20 rounded-lg border border-white/20 bg-[#06142E] px-2 py-1.5 text-xs font-extrabold text-right text-white tabular-nums"
                              />
                            </label>

                            <label className="flex items-center gap-1 text-xs font-bold text-[#FFD100]">
                              <span>Full R</span>
                              <input
                                type="number"
                                min={0}
                                value={v.full_wash_price}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setVehicles((prev) =>
                                    prev.map((row) =>
                                      row.id === v.id
                                        ? {
                                            ...row,
                                            full_wash_price: Number.isFinite(val)
                                              ? val
                                              : 0,
                                          }
                                        : row
                                    )
                                  );
                                }}
                                className="w-20 rounded-lg border border-white/20 bg-[#06142E] px-2 py-1.5 text-xs font-extrabold text-right text-[#FFD100] tabular-nums"
                              />
                            </label>

                            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={v.is_active}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setVehicles((prev) =>
                                    prev.map((row) =>
                                      row.id === v.id
                                        ? { ...row, is_active: checked }
                                        : row
                                    )
                                  );
                                }}
                                className="accent-[#00A8E8] w-4 h-4"
                              />
                              <span>Active</span>
                            </label>

                            <button
                              type="button"
                              disabled={savingKey === `vehicle-${v.id}`}
                              onClick={() => void handleSaveVehicle(v)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00A8E8] hover:bg-[#38BDF8] text-[#06142E] text-xs font-black cursor-pointer disabled:opacity-60"
                            >
                              {savingKey === `vehicle-${v.id}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Special Packages Manager */}
                <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden">
                  <div className="px-4 py-3 bg-[#06142E] border-b border-white/10 flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#FFD100]" />
                    <h2 className="text-sm sm:text-base font-extrabold text-white">
                      Special Packages (`special_packages`)
                    </h2>
                  </div>

                  {packages.length === 0 ? (
                    <p className="p-5 text-xs text-slate-400">
                      No rows in `special_packages`.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {packages.map((pkg) => (
                        <div key={pkg.id} className="p-4 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-black italic text-white">
                              {pkg.package_name}
                            </p>
                            <div className="flex items-center gap-2.5">
                              <label className="flex items-center gap-1 text-xs font-bold text-[#FFD100]">
                                <span>R</span>
                                <input
                                  type="number"
                                  min={0}
                                  value={pkg.price}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    setPackages((prev) =>
                                      prev.map((row) =>
                                        row.id === pkg.id
                                          ? {
                                              ...row,
                                              price: Number.isFinite(val) ? val : 0,
                                            }
                                          : row
                                      )
                                    );
                                  }}
                                  className="w-20 rounded-lg border border-white/20 bg-[#06142E] px-2 py-1.5 text-xs font-extrabold text-right text-[#FFD100] tabular-nums"
                                />
                              </label>

                              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={pkg.is_active}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setPackages((prev) =>
                                      prev.map((row) =>
                                        row.id === pkg.id
                                          ? { ...row, is_active: checked }
                                          : row
                                      )
                                    );
                                  }}
                                  className="accent-[#00A8E8] w-4 h-4"
                                />
                                <span>Active</span>
                              </label>

                              <button
                                type="button"
                                disabled={savingKey === `pkg-${pkg.id}`}
                                onClick={() => void handleSavePackage(pkg)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00A8E8] hover:bg-[#38BDF8] text-[#06142E] text-xs font-black cursor-pointer disabled:opacity-60"
                              >
                                {savingKey === `pkg-${pkg.id}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Save className="w-3.5 h-3.5" />
                                )}
                                <span>Save</span>
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            aria-label={`Included services for ${pkg.package_name}`}
                            value={pkg.included_services ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPackages((prev) =>
                                prev.map((row) =>
                                  row.id === pkg.id
                                    ? { ...row, included_services: val }
                                    : row
                                )
                              );
                            }}
                            placeholder="Included services description..."
                            className="w-full rounded-lg border border-white/15 bg-[#06142E] px-3 py-2 text-xs text-slate-200 focus:border-[#00A8E8] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Additional Services Manager */}
                <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden">
                  <div className="px-4 py-3 bg-[#06142E] border-b border-white/10 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#00A8E8]" />
                    <h2 className="text-sm sm:text-base font-extrabold text-white">
                      Additional Services (`additional_services`)
                    </h2>
                  </div>

                  {addons.length === 0 ? (
                    <p className="p-5 text-xs text-slate-400">
                      No rows in `additional_services`.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {addons.map((svc) => (
                        <div
                          key={svc.id}
                          className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="text-sm font-extrabold text-white">
                              {svc.service_name}
                            </p>
                            <input
                              type="text"
                              aria-label={`Description for ${svc.service_name}`}
                              value={svc.description ?? ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAddons((prev) =>
                                  prev.map((row) =>
                                    row.id === svc.id
                                      ? { ...row, description: val }
                                      : row
                                  )
                                );
                              }}
                              placeholder="Short description..."
                              className="w-full rounded-lg border border-white/15 bg-[#06142E] px-2.5 py-1.5 text-xs text-slate-300 focus:border-[#00A8E8] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <label className="flex items-center gap-1 text-xs font-bold text-[#FFD100]">
                              <span>R</span>
                              <input
                                type="number"
                                min={0}
                                value={svc.price}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setAddons((prev) =>
                                    prev.map((row) =>
                                      row.id === svc.id
                                        ? {
                                            ...row,
                                            price: Number.isFinite(val) ? val : 0,
                                          }
                                        : row
                                    )
                                  );
                                }}
                                className="w-20 rounded-lg border border-white/20 bg-[#06142E] px-2 py-1.5 text-xs font-extrabold text-right text-[#FFD100] tabular-nums"
                              />
                            </label>

                            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={svc.is_active}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setAddons((prev) =>
                                    prev.map((row) =>
                                      row.id === svc.id
                                        ? { ...row, is_active: checked }
                                        : row
                                    )
                                  );
                                }}
                                className="accent-[#00A8E8] w-4 h-4"
                              />
                              <span>Active</span>
                            </label>

                            <button
                              type="button"
                              disabled={savingKey === `addon-${svc.id}`}
                              onClick={() => void handleSaveAddon(svc)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00A8E8] hover:bg-[#38BDF8] text-[#06142E] text-xs font-black cursor-pointer disabled:opacity-60"
                            >
                              {savingKey === `addon-${svc.id}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
