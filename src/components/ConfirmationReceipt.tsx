import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  PlusCircle,
  UserCog,
} from 'lucide-react';
import { MN_WASHOUSE_INFO, getPaymentMethodLabel } from '../data/services';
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
  const mapsUrl = buildGoogleMapsLink(
    booking.isHouseCall ? booking.fullAddress : 'Polokwane Town Centre, Limpopo',
    booking.gpsCoords
  );

  return (
    <section className="space-y-5 animate-slide-up">
      {/* Success Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0052A3] via-[#0066CC] to-[#0B2350] border border-[#00A8E8]/50 text-white p-5 sm:p-6 text-center space-y-2.5 shadow-lg">
        <div className="w-14 h-14 rounded-full bg-[#FFD100] text-[#06142E] mx-auto flex items-center justify-center shadow-md">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-xl sm:text-2xl font-black italic tracking-tight">
          BOOKING RESERVED!
        </h1>
        <p className="text-xs sm:text-sm text-blue-100 max-w-md mx-auto">
          Your slot at MN WASHOUSE is locked in. Send your ready-to-confirm booking to us
          on WhatsApp in one tap.
        </p>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#06142E]/70 border border-[#FFD100]/50 px-4 py-1.5 text-sm font-extrabold tracking-wider tabular-nums">
          <span>Booking Ref:</span>
          <span className="text-[#FFD100]">#{booking.ref}</span>
        </div>
      </div>

      {/* Primary Green WhatsApp CTA + Direct Call */}
      <div className="rounded-2xl bg-emerald-500/15 border-2 border-[#25D366] p-4 sm:p-5 space-y-3 text-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.99] text-white text-sm sm:text-base font-extrabold shadow-md transition-all"
        >
          <MessageCircle className="w-5 h-5 fill-white/20" />
          <span>Send Booking to MN WASHOUSE on WhatsApp</span>
          <ExternalLink className="w-4 h-4 opacity-90" />
        </a>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-emerald-100 font-medium">
          <span>
            Sends to <strong className="text-white">{MN_WASHOUSE_INFO.phoneDisplay}</strong>{' '}
            with your ref, services, location &amp; total pre-filled.
          </span>
          <a
            href={MN_WASHOUSE_INFO.phoneHref}
            className="inline-flex items-center gap-1 font-extrabold text-[#FFD100] hover:underline"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Or Call Directly</span>
          </a>
        </div>
      </div>

      {/* Digital Booking Receipt */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-md">
        <div className="px-4 sm:px-5 py-3.5 bg-[#06142E] border-b border-white/10 flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-white">
            MN WASHOUSE Digital Receipt
          </span>
          <span className="inline-flex items-center rounded-full bg-[#FFD100]/20 border border-[#FFD100]/50 text-[#FFD100] px-2.5 py-0.5 text-xs font-extrabold">
            {booking.status}
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
            <div className="rounded-xl bg-[#06142E]/80 border border-white/10 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#93C5FD]">
                <Calendar className="w-3.5 h-3.5 text-[#00A8E8]" />
                <span>Date &amp; Time Window</span>
              </div>
              <p className="font-extrabold text-white">
                {formatDisplayDate(booking.date)}
              </p>
              <p className="text-xs font-bold text-[#FFD100] flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {booking.startTime} – {booking.endTime} (~
                {formatDuration(booking.totalDurationMins)})
              </p>
            </div>

            <div className="rounded-xl bg-[#06142E]/80 border border-white/10 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#93C5FD]">
                <MapPin className="w-3.5 h-3.5 text-[#FFD100]" />
                <span>
                  {booking.isHouseCall ? 'House Call Address' : 'Wash Bay Location'}
                </span>
              </div>
              <p className="font-bold text-white text-xs sm:text-sm leading-snug">
                {booking.fullAddress}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#00A8E8] hover:underline"
              >
                <span>Open Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#93C5FD]">
              Itemized Services
            </h3>
            <div className="divide-y divide-white/10 rounded-xl border border-white/15 bg-[#06142E]/60">
              {booking.items.map((item) => (
                <div
                  key={item.serviceId}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-bold text-white">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="text-slate-400 text-xs ml-2 tabular-nums">
                      ({formatDuration(item.durationMins * item.quantity)})
                    </span>
                  </div>
                  <span className="font-extrabold text-[#FFD100] tabular-nums shrink-0">
                    {formatRand(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}

              {booking.isHouseCall && (
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm bg-[#0066CC]/20">
                  <span className="font-bold text-white inline-flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-[#FFD100]" />
                    House Call (Mobile Service — Polokwane)
                  </span>
                  <span className="font-extrabold text-[#FFD100] tabular-nums shrink-0">
                    +{formatRand(booking.houseCallFee)}
                  </span>
                </div>
              )}

              <div className="px-3.5 py-3 bg-[#0066CC]/30 flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-white">
                  Total Payable
                </span>
                <span className="text-lg font-black text-[#FFD100] tabular-nums">
                  {formatRand(booking.totalPrice)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-300">
            <div>
              <span className="font-bold text-white">{booking.customerName}</span> •{' '}
              <span className="tabular-nums">{booking.customerPhone}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 font-semibold text-[#93C5FD]">
              <CreditCard className="w-3.5 h-3.5 text-[#FFD100]" />
              <span>{getPaymentMethodLabel(booking.paymentMethod)}</span>
            </div>
          </div>

          {booking.notes && (
            <div className="rounded-xl bg-[#06142E]/70 border border-white/10 px-3.5 py-2.5 text-xs text-slate-200">
              <span className="font-bold text-[#FFD100]">Vehicle / Notes: </span>
              {booking.notes}
            </div>
          )}
        </div>
      </div>

      {/* Secondary Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/20 bg-[#0B1F42] hover:bg-white/10 text-sm font-bold text-white cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-[#00A8E8]" />
          <span>Book Another Wash</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdminDemo}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-sm font-black cursor-pointer"
        >
          <UserCog className="w-4 h-4" />
          <span>View in Owner Admin</span>
        </button>
      </div>
    </section>
  );
};
