import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Calendar,
  CalendarOff,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  ExternalLink,
  ListChecks,
  MapPin,
  MessageCircle,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  getPaymentMethodShortLabel,
} from '../data/services';
import {
  BlockedSlot,
  Booking,
  BookingStatus,
  PriceOverrides,
  ServiceCategoryId,
} from '../types';
import {
  buildGoogleMapsLink,
  buildOwnerWhatsAppClientUrl,
  formatDisplayDate,
  formatDuration,
  formatRand,
  getTodayDateKey,
} from '../utils/scheduling';

interface OwnerAdminDashboardProps {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  priceOverrides: PriceOverrides;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onAddBlockedSlot: (slot: Omit<BlockedSlot, 'id' | 'createdAt'>) => void;
  onRemoveBlockedSlot: (id: string) => void;
  onUpdateServicePrice: (serviceId: string, newPrice: number) => void;
  onResetPrices: () => void;
  onResetDemoData: () => void;
}

type AdminTab = 'schedule' | 'manage';
type BookingFilter = 'today' | 'upcoming' | 'completed' | 'all';

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  Pending: 'bg-amber-100 text-amber-900 border-amber-200',
  Confirmed: 'bg-[#E6F2FF] text-[#0052A3] border-[#BFDBFE]',
  'In Progress': 'bg-indigo-100 text-indigo-900 border-indigo-200',
  Completed: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200 line-through',
};

const QUICK_BLOCK_REASONS = [
  'Walk-in booking',
  'Fully booked',
  'Equipment maintenance',
  'Day off',
];

export const OwnerAdminDashboard: React.FC<OwnerAdminDashboardProps> = ({
  bookings,
  blockedSlots,
  priceOverrides,
  onUpdateBookingStatus,
  onAddBlockedSlot,
  onRemoveBlockedSlot,
  onUpdateServicePrice,
  onResetPrices,
  onResetDemoData,
}) => {
  const todayKey = getTodayDateKey();
  const [activeTab, setActiveTab] = useState<AdminTab>('schedule');
  const [filter, setFilter] = useState<BookingFilter>('today');

  // Availability block form state
  const [blockDate, setBlockDate] = useState(todayKey);
  const [blockAllDay, setBlockAllDay] = useState(false);
  const [blockStartHour, setBlockStartHour] = useState(11);
  const [blockEndHour, setBlockEndHour] = useState(13);
  const [blockReason, setBlockReason] = useState('Walk-in booking');
  const [blockFeedback, setBlockFeedback] = useState<string | null>(null);

  // Price editor category filter
  const [priceCategory, setPriceCategory] = useState<
    Exclude<ServiceCategoryId, 'custom-quote'>
  >('car-wash');

  // KPI calculations
  const kpis = useMemo(() => {
    const todaysActive = bookings.filter(
      (b) => b.date === todayKey && b.status !== 'Cancelled'
    );
    const todaysRevenue = todaysActive.reduce((sum, b) => sum + b.totalPrice, 0);
    const pendingConfirmations = bookings.filter((b) => b.status === 'Pending').length;
    return {
      todaysRevenue,
      todaysCount: todaysActive.length,
      pendingConfirmations,
    };
  }, [bookings, todayKey]);

  const filteredBookings = useMemo(() => {
    const sorted = [...bookings].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });

    switch (filter) {
      case 'today':
        return sorted.filter((b) => b.date === todayKey);
      case 'upcoming':
        return sorted.filter(
          (b) =>
            b.date >= todayKey &&
            b.status !== 'Completed' &&
            b.status !== 'Cancelled'
        );
      case 'completed':
        return sorted.filter((b) => b.status === 'Completed');
      case 'all':
      default:
        return sorted;
    }
  }, [bookings, filter, todayKey]);

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockAllDay && blockEndHour <= blockStartHour) {
      setBlockFeedback('End hour must be after start hour.');
      return;
    }

    onAddBlockedSlot({
      date: blockDate,
      allDay: blockAllDay,
      startHour: blockAllDay ? undefined : blockStartHour,
      endHour: blockAllDay ? undefined : blockEndHour,
      reason: blockReason.trim() || 'Blocked by owner',
    });

    setBlockFeedback(
      blockAllDay
        ? `Blocked full day on ${formatDisplayDate(blockDate)}. Customer slots updated.`
        : `Blocked ${String(blockStartHour).padStart(2, '0')}:00 – ${String(
            blockEndHour
          ).padStart(2, '0')}:00 on ${formatDisplayDate(blockDate)}. Customer slots updated.`
    );
  };

  const pricedCategories = SERVICE_CATEGORIES.filter((c) => c.id !== 'custom-quote');
  const activePriceCategoryObj =
    pricedCategories.find((c) => c.id === priceCategory) ?? pricedCategories[0];
  const modifiedCount = Object.keys(priceOverrides).length;

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Owner Admin Top Banner */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] text-[#0F172A] px-2.5 py-0.5 text-[11px] font-extrabold mb-1.5">
            <span>Owner Admin Demo Mode</span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
            City Splash Dispatch &amp; Revenue Console
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Changes made here sync immediately with the Customer Booking View.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemoData}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/15 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#FACC15]" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* Top KPI Cards (Today's Snapshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">Today&apos;s Revenue</span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F2FF] text-[#0066CC] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
            {formatRand(kpis.todaysRevenue)}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
            Active bookings scheduled for today
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">Jobs Scheduled Today</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
            {kpis.todaysCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
            {formatDisplayDate(todayKey)}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">
              Pending Confirmations
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
            {kpis.pendingConfirmations}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
            Waiting for 1-tap owner confirmation
          </p>
        </div>
      </div>

      {/* Main Admin Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeTab === 'schedule'
              ? 'bg-[#0066CC] text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ListChecks className="w-4 h-4" />
          <span>Schedule &amp; Jobs</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('manage')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeTab === 'manage'
              ? 'bg-[#0066CC] text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Availability &amp; Price Manager</span>
          {(blockedSlots.length > 0 || modifiedCount > 0) && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                activeTab === 'manage'
                  ? 'bg-[#FACC15] text-[#0F172A]'
                  : 'bg-[#E6F2FF] text-[#0052A3]'
              }`}
            >
              {blockedSlots.length + modifiedCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: SCHEDULE & JOB CARDS */}
      {activeTab === 'schedule' ? (
        <div className="space-y-4">
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'completed', label: 'Completed' },
                { id: 'all', label: 'All Bookings' },
              ] as { id: BookingFilter; label: string }[]
            ).map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-extrabold text-[#0F172A]">
                No bookings in this view
              </p>
              <p className="text-xs text-slate-500">
                Switch to another filter tab or create a live booking from Customer View.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredBookings.map((booking) => {
                const mapsUrl = buildGoogleMapsLink(
                  booking.fullAddress,
                  booking.gpsCoords
                );
                const whatsappClientUrl = buildOwnerWhatsAppClientUrl(booking);

                return (
                  <article
                    key={booking.id}
                    className={`rounded-2xl bg-white border overflow-hidden shadow-2xs transition-all ${
                      booking.status === 'Cancelled'
                        ? 'border-slate-200 opacity-75'
                        : 'border-slate-200'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[#0066CC] bg-[#E6F2FF] px-2.5 py-0.5 rounded-lg tabular-nums">
                          #{booking.ref}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#0066CC]" />
                          {booking.startTime} – {booking.endTime}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          ({formatDisplayDate(booking.date)})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          <CreditCard className="w-3 h-3 text-[#0066CC]" />
                          {getPaymentMethodShortLabel(booking.paymentMethod)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                            STATUS_BADGE_STYLES[booking.status]
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-base font-extrabold text-[#0F172A]">
                            {booking.customerName}
                            <span className="ml-2 text-xs font-semibold text-slate-500 tabular-nums">
                              {booking.customerPhone}
                            </span>
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-[#0066CC] shrink-0 mt-0.5" />
                            <span>{booking.fullAddress}</span>
                          </p>
                        </div>

                        <div className="sm:text-right shrink-0">
                          <div className="text-lg font-extrabold text-[#0066CC] tabular-nums">
                            {booking.hasQuoteItems && booking.totalPrice === 0
                              ? 'Custom Quote'
                              : `${formatRand(booking.totalPrice)}${
                                  booking.hasQuoteItems ? ' + Quote' : ''
                                }`}
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                            ~{formatDuration(booking.totalDurationMins)}
                          </p>
                        </div>
                      </div>

                      {/* Itemized Services */}
                      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
                        {booking.items.map((item) => (
                          <div
                            key={item.serviceId}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-slate-800">
                              • {item.quantity}x {item.name}
                            </span>
                            <span className="font-bold text-slate-700 tabular-nums shrink-0">
                              {item.isQuote
                                ? 'Quote'
                                : `${item.pricePrefix ?? ''}${formatRand(
                                    item.unitPrice * item.quantity
                                  )}`}
                            </span>
                          </div>
                        ))}
                        {booking.customQuote && (
                          <div className="text-xs font-semibold text-[#0052A3] pt-1">
                            • Custom Quote: {booking.customQuote.propertyType} (
                            {booking.customQuote.sizeOrRooms})
                          </div>
                        )}
                      </div>

                      {booking.notes && (
                        <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3 py-2">
                          <span className="font-bold text-amber-950">Note: </span>
                          {booking.notes}
                        </p>
                      )}

                      {/* 1-Tap Field Actions */}
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2.5">
                        {/* Field Driver Shortcuts */}
                        <div className="flex items-center flex-wrap gap-2">
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E6F2FF] hover:bg-[#DBEAFE] text-[#0052A3] text-xs font-extrabold transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>📍 Navigate</span>
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </a>

                          <a
                            href={whatsappClientUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-extrabold transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>💬 WhatsApp Client</span>
                          </a>
                        </div>

                        {/* 1-Tap Status Progression */}
                        <div className="flex items-center flex-wrap gap-2">
                          {booking.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(booking.id, 'Confirmed')
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-extrabold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirm Job</span>
                            </button>
                          )}

                          {booking.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(booking.id, 'In Progress')
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Start Job</span>
                            </button>
                          )}

                          {booking.status === 'In Progress' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(booking.id, 'Completed')
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Completed</span>
                            </button>
                          )}

                          {booking.status !== 'Completed' &&
                            booking.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateBookingStatus(booking.id, 'Cancelled')
                                }
                                title="Cancel booking and free up this time slot"
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-[#DC2626] text-xs font-bold cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            )}

                          {booking.status === 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(booking.id, 'Pending')
                              }
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: AVAILABILITY & LIVE PRICE MANAGER */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Block Off Time / Day Off Manager */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <CalendarOff className="w-5 h-5 text-[#DC2626]" />
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Block Off Time / Day Off
                </h2>
                <p className="text-xs text-slate-500">
                  Immediately greys out those slots on the Customer calendar.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddBlock} className="space-y-3.5">
              <div>
                <label
                  htmlFor="block-date"
                  className="block text-xs font-bold text-[#0F172A] mb-1"
                >
                  Select Date
                </label>
                <input
                  id="block-date"
                  type="date"
                  min={todayKey}
                  value={blockDate}
                  onChange={(e) => {
                    setBlockDate(e.target.value);
                    setBlockFeedback(null);
                  }}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlockAllDay(false)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                    !blockAllDay
                      ? 'bg-[#E6F2FF] border-[#0066CC] text-[#0052A3]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Specific Hours
                </button>
                <button
                  type="button"
                  onClick={() => setBlockAllDay(true)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                    blockAllDay
                      ? 'bg-red-50 border-[#DC2626] text-[#DC2626]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Whole Day Off
                </button>
              </div>

              {!blockAllDay && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="block-start"
                      className="block text-xs font-bold text-[#0F172A] mb-1"
                    >
                      From
                    </label>
                    <select
                      id="block-start"
                      value={blockStartHour}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setBlockStartHour(val);
                        if (blockEndHour <= val) {
                          setBlockEndHour(Math.min(18, val + 1));
                        }
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums"
                    >
                      {Array.from({ length: 10 }, (_, idx) => 8 + idx).map((h) => (
                        <option key={h} value={h}>
                          {String(h).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="block-end"
                      className="block text-xs font-bold text-[#0F172A] mb-1"
                    >
                      To
                    </label>
                    <select
                      id="block-end"
                      value={blockEndHour}
                      onChange={(e) => setBlockEndHour(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums"
                    >
                      {Array.from({ length: 10 }, (_, idx) => 9 + idx).map((h) => (
                        <option key={h} value={h} disabled={h <= blockStartHour}>
                          {String(h).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="block-reason"
                  className="block text-xs font-bold text-[#0F172A] mb-1"
                >
                  Reason
                </label>
                <input
                  id="block-reason"
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g., Walk-in booking or Fully booked"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {QUICK_BLOCK_REASONS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBlockReason(preset)}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs sm:text-sm font-extrabold shadow-2xs cursor-pointer"
              >
                <Ban className="w-4 h-4" />
                <span>Block Time Slot</span>
              </button>

              {blockFeedback && (
                <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  {blockFeedback}
                </p>
              )}
            </form>

            {/* Active Blocked Slots List */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Active Blocks ({blockedSlots.length})
              </h3>
              {blockedSlots.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  No manual time blocks yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {blockedSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-[#0F172A]">
                          {formatDisplayDate(slot.date)} •{' '}
                          {slot.allDay
                            ? 'Whole Day'
                            : `${String(slot.startHour).padStart(2, '0')}:00 – ${String(
                                slot.endHour
                              ).padStart(2, '0')}:00`}
                        </p>
                        <p className="text-red-800 font-medium">{slot.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveBlockedSlot(slot.id)}
                        aria-label="Remove blocked slot"
                        className="p-1.5 rounded-lg bg-white border border-red-200 text-[#DC2626] hover:bg-red-100 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Price Editor */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#0066CC]" />
                <div>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    Live Price Editor
                  </h2>
                  <p className="text-xs text-slate-500">
                    Edit any Rand price below — updates Customer Quote Builder live.
                  </p>
                </div>
              </div>
              {modifiedCount > 0 && (
                <button
                  type="button"
                  onClick={onResetPrices}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset ({modifiedCount})</span>
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {pricedCategories.map((cat) => {
                const active = cat.id === priceCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setPriceCategory(
                        cat.id as Exclude<ServiceCategoryId, 'custom-quote'>
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border cursor-pointer ${
                      active
                        ? 'bg-[#0066CC] text-white border-[#0052A3]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-[#E6F2FF]'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Service Price Rows */}
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {activePriceCategoryObj.groups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-slate-200 overflow-hidden"
                >
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs font-extrabold text-slate-700">
                    {group.title}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {group.items
                      .filter((item) => !item.isQuote)
                      .map((item) => {
                        const currentPrice =
                          typeof priceOverrides[item.id] === 'number'
                            ? priceOverrides[item.id]
                            : item.price;
                        const isModified = currentPrice !== item.price;

                        return (
                          <div
                            key={item.id}
                            className="px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Default: {formatRand(item.price)}
                                {isModified && (
                                  <span className="ml-1.5 font-bold text-[#0066CC]">
                                    • Updated live
                                  </span>
                                )}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-xs font-extrabold text-slate-500">
                                R
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={10}
                                aria-label={`Price for ${item.name}`}
                                value={currentPrice}
                                onChange={(e) => {
                                  const parsed = parseInt(e.target.value, 10);
                                  onUpdateServicePrice(
                                    item.id,
                                    Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
                                  );
                                }}
                                className={`w-22 rounded-lg border px-2.5 py-1.5 text-sm font-extrabold text-right tabular-nums focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20 ${
                                  isModified
                                    ? 'border-[#0066CC] bg-[#E6F2FF]/40 text-[#0052A3]'
                                    : 'border-slate-300 bg-white text-[#0F172A]'
                                }`}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
