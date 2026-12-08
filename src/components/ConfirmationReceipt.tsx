import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  MapPin,
  MessageCircle,
  PlusCircle,
  UserCog,
} from 'lucide-react';
import { getPaymentMethodLabel } from '../data/services';
import { Booking } from '../types';
import {
  buildCustomerWhatsAppUrl,
  buildGoogleMapsLink,
  formatDisplayDate,
  formatDuration,
  formatRand,
} from '../utils/scheduling';

interface ConfirmationReceiptProps {
  booking: Booking;
  onBookAnother: () => void;
  onOpenAdminDemo: () => void;
}

export const ConfirmationReceipt: React.FC<ConfirmationReceiptProps> = ({
  booking,
  onBookAnother,
  onOpenAdminDemo,
}) => {
  const whatsappUrl = buildCustomerWhatsAppUrl(booking);
  const mapsUrl = buildGoogleMapsLink(booking.fullAddress, booking.gpsCoords);

  return (
    <section className="space-y-5 animate-slide-up">
      {/* Success Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0066CC] to-[#0052A3] text-white p-5 sm:p-6 text-center space-y-2.5 shadow-md">
        <div className="w-14 h-14 rounded-full bg-[#FACC15] text-[#0F172A] mx-auto flex items-center justify-center shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Booking Reserved!
        </h1>
        <p className="text-xs sm:text-sm text-blue-100 max-w-md mx-auto">
          Your time slot has been locked in. Tap the WhatsApp button below to send your
          ready-to-confirm booking directly to City Splash.
        </p>
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-sm font-extrabold tracking-wider tabular-nums">
          <span>Booking Ref:</span>
          <span className="text-[#FACC15]">#{booking.ref}</span>
        </div>
      </div>

      {/* Primary Green WhatsApp CTA */}
      <div className="rounded-2xl bg-emerald-50 border-2 border-[#25D366] p-4 sm:p-5 space-y-3 text-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.99] text-white text-sm sm:text-base font-extrabold shadow-md transition-all"
        >
          <MessageCircle className="w-5 h-5 fill-white/20" />
          <span>Send Booking to City Splash on WhatsApp</span>
          <ExternalLink className="w-4 h-4 opacity-90" />
        </a>
        <p className="text-xs text-emerald-900 font-medium">
          Opens WhatsApp to <span className="font-bold">072 467 8475</span> with your
          reference code, address pin, services, and Rand total pre-filled.
        </p>
      </div>

      {/* Digital Booking Receipt */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-[#0F172A]">
            Digital Booking Receipt
          </span>
          <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-bold">
            {booking.status}
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Date, Time & Address grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-[#0066CC]" />
                <span>Date &amp; Time Window</span>
              </div>
              <p className="font-extrabold text-[#0F172A]">
                {formatDisplayDate(booking.date)}
              </p>
              <p className="text-xs font-semibold text-[#0066CC] flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {booking.startTime} – {booking.endTime} (~
                {formatDuration(booking.totalDurationMins)})
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-[#0066CC]" />
                <span>Mobile Dispatch Address</span>
              </div>
              <p className="font-bold text-[#0F172A] text-xs sm:text-sm leading-snug">
                {booking.fullAddress}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0066CC] hover:underline"
              >
                <span>Open Google Maps Pin</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Itemized Services
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {booking.items.map((item) => (
                <div
                  key={item.serviceId}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-bold text-[#0F172A]">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="text-slate-400 text-xs ml-2 tabular-nums">
                      ({formatDuration(item.durationMins * item.quantity)})
                    </span>
                  </div>
                  <span className="font-extrabold text-[#0F172A] tabular-nums shrink-0">
                    {item.isQuote
                      ? 'Quote'
                      : `${item.pricePrefix ?? ''}${formatRand(
                          item.unitPrice * item.quantity
                        )}`}
                  </span>
                </div>
              ))}

              {booking.customQuote && (
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm bg-[#E6F2FF]/40">
                  <div>
                    <span className="font-bold text-[#0F172A]">
                      Custom Quote: {booking.customQuote.propertyType}
                    </span>
                    <p className="text-xs text-slate-600">
                      {booking.customQuote.sizeOrRooms}
                      {booking.customQuote.details
                        ? ` — ${booking.customQuote.details}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-bold text-[#0052A3] shrink-0">Site Quote</span>
                </div>
              )}

              <div className="px-3.5 py-3 bg-[#E6F2FF]/60 flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#0F172A]">
                  Estimated Total
                </span>
                <span className="text-lg font-extrabold text-[#0066CC] tabular-nums">
                  {booking.hasQuoteItems && booking.totalPrice === 0
                    ? 'Custom Quote'
                    : `${formatRand(booking.totalPrice)}${
                        booking.hasQuoteItems ? ' + Quote' : ''
                      }`}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Payment Footer */}
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
            <div>
              <span className="font-bold text-[#0F172A]">{booking.customerName}</span> •{' '}
              <span className="tabular-nums">{booking.customerPhone}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <CreditCard className="w-3.5 h-3.5 text-[#0066CC]" />
              <span>{getPaymentMethodLabel(booking.paymentMethod)}</span>
            </div>
          </div>

          {booking.notes && (
            <div className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 text-xs text-slate-700">
              <span className="font-bold text-[#0F172A]">Notes: </span>
              {booking.notes}
            </div>
          )}
        </div>
      </div>

      {/* Secondary Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-[#0F172A] cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-[#0066CC]" />
          <span>Book Another Service</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdminDemo}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
        >
          <UserCog className="w-4 h-4 text-[#FACC15]" />
          <span>View in Owner Admin Demo</span>
        </button>
      </div>
    </section>
  );
};
