import React, { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Building,
  Check,
  CheckCircle2,
  CreditCard,
  Droplets,
  Home,
  Phone,
  User,
  Zap,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/services';
import { BookingLineItem, PaymentMethod } from '../types';
import {
  formatDisplayDate,
  formatDuration,
  formatRand,
  formatSouthAfricanPhone,
  isValidSouthAfricanPhone,
} from '../utils/scheduling';

interface CustomerDetailsStepProps {
  selectedItems: BookingLineItem[];
  isHouseCall: boolean;
  houseCallFee: number;
  totalPrice: number;
  totalDurationMins: number;
  selectedDate: string;
  selectedStartTime: string;
  selectedEndTime: string;
  fullAddress: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  paymentMethod: PaymentMethod;
  waterAndPowerConfirmed: boolean;
  onChangeField: (fields: {
    customerName?: string;
    customerPhone?: string;
    notes?: string;
    paymentMethod?: PaymentMethod;
    waterAndPowerConfirmed?: boolean;
  }) => void;
  onBack: () => void;
  onSubmitBooking: () => void;
}

const PAYMENT_ICONS: Record<PaymentMethod, React.ReactNode> = {
  'card-speedpoint': <CreditCard className="w-5 h-5" />,
  cash: <Banknote className="w-5 h-5" />,
  eft: <Building className="w-5 h-5" />,
};

export const CustomerDetailsStep: React.FC<CustomerDetailsStepProps> = ({
  selectedItems,
  isHouseCall,
  houseCallFee,
  totalPrice,
  totalDurationMins,
  selectedDate,
  selectedStartTime,
  selectedEndTime,
  fullAddress,
  customerName,
  customerPhone,
  notes,
  paymentMethod,
  waterAndPowerConfirmed,
  onChangeField,
  onBack,
  onSubmitBooking,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidSouthAfricanPhone(customerPhone)) {
      setError(
        'Please enter a valid South African WhatsApp number (e.g. 067 200 3883 or +27 67 200 3883).'
      );
      return;
    }
    if (isHouseCall && !waterAndPowerConfirmed) {
      setError(
        'Please confirm that an outdoor water tap and standard electrical plug point will be accessible for our House Call team.'
      );
      return;
    }
    setError(null);
    onSubmitBooking();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-slide-up">
      {/* Compact Booking Recap Strip */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0052A3]/60 to-[#0B1F42] border border-[#00A8E8]/45 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-[#FFD100] uppercase tracking-wide">
            MN WASHOUSE Appointment Summary
          </span>
          <span className="text-base font-black text-[#FFD100] tabular-nums">
            {formatRand(totalPrice)}
          </span>
        </div>
        <div className="text-xs sm:text-sm text-white font-bold">
          {formatDisplayDate(selectedDate)} • {selectedStartTime} – {selectedEndTime} (~
          {formatDuration(Math.max(30, totalDurationMins))})
        </div>
        <p className="text-xs text-[#93C5FD]">{fullAddress}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {selectedItems.map((item) => (
            <span
              key={item.serviceId}
              className="inline-flex items-center rounded-lg bg-[#06142E]/80 px-2.5 py-0.5 text-[11px] font-bold text-white border border-white/15"
            >
              {item.quantity}x {item.name}
            </span>
          ))}
          {isHouseCall && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFD100] px-2.5 py-0.5 text-[11px] font-black text-[#06142E]">
              <Home className="w-3 h-3" />
              House Call (+{formatRand(houseCallFee)})
            </span>
          )}
        </div>
      </div>

      {/* Contact Details Card */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-[#00A8E8]" />
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Driver &amp; Vehicle Details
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
                onChangeField({ customerName: e.target.value });
                setError(null);
              }}
              placeholder="e.g., Kagiso Molepo"
              className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
            />
          </div>

          <div>
            <label
              htmlFor="customer-phone"
              className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
            >
              WhatsApp Phone Number <span className="text-[#FFD100]">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#00A8E8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="customer-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => {
                  onChangeField({
                    customerPhone: formatSouthAfricanPhone(e.target.value),
                  });
                  setError(null);
                }}
                placeholder="067 200 3883"
                className="w-full rounded-xl border border-white/20 bg-[#06142E] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 tabular-nums focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
              />
            </div>
            <p className="text-[11px] text-[#93C5FD] mt-1">
              South African format (067… / +27…) for booking confirmations.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="special-notes"
            className="block text-xs sm:text-sm font-bold text-slate-200 mb-1"
          >
            Vehicle Model / Colour / Gate Code (Optional)
          </label>
          <textarea
            id="special-notes"
            rows={3}
            value={notes}
            onChange={(e) => onChangeField({ notes: e.target.value })}
            placeholder="e.g., Blue BMW 3 Series, Gate code #4412, extra mud on wheel arches..."
            className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
          />
        </div>
      </div>

      {/* Payment Method Radio Cards */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-3.5">
        <h2 className="text-base sm:text-lg font-extrabold text-white">
          Preferred Payment Method
        </h2>

        <div className="space-y-2.5" role="radiogroup" aria-label="Payment method">
          {PAYMENT_METHODS.map((option) => {
            const selected = paymentMethod === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeField({ paymentMethod: option.id })}
                className={`w-full text-left rounded-xl border p-3.5 flex items-start gap-3 transition-all cursor-pointer ${
                  selected
                    ? 'bg-[#0066CC]/30 border-[#FFD100]'
                    : 'bg-[#06142E]/70 border-white/15 hover:border-white/30'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#FFD100] text-[#06142E]'
                      : 'bg-white/10 text-[#00A8E8]'
                  }`}
                >
                  {PAYMENT_ICONS[option.id]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-white">
                      {option.label}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full border inline-flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#FFD100] border-[#FFD100] text-[#06142E]'
                          : 'border-white/30 bg-transparent'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{option.sublabel}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mandatory Mobile Readiness Checkbox (shown for House Calls) */}
      {isHouseCall && (
        <label
          className={`block rounded-2xl border p-4 transition-all cursor-pointer ${
            waterAndPowerConfirmed
              ? 'bg-emerald-500/15 border-emerald-400/50'
              : 'bg-amber-500/15 border-[#FFD100]/60'
          }`}
        >
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={waterAndPowerConfirmed}
              onChange={(e) => {
                onChangeField({ waterAndPowerConfirmed: e.target.checked });
                setError(null);
              }}
              className="mt-1 w-5 h-5 rounded border-white/30 accent-[#FFD100] shrink-0 cursor-pointer"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#00A8E8]">
                  <Droplets className="w-3.5 h-3.5" /> Water Tap
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FFD100]">
                  <Zap className="w-3.5 h-3.5" /> Power Point
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-red-300">
                  Required for House Calls
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                I confirm that an outdoor water tap and standard electrical plug point will
                be accessible at my Polokwane address.
              </p>
            </div>
          </div>
        </label>
      )}

      {error && (
        <div className="rounded-xl bg-red-500/15 border border-red-400/50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-200">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-white/20 bg-[#0B1F42] hover:bg-white/10 text-xs sm:text-sm font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] active:scale-[0.99] text-[#06142E] text-sm font-black shadow-md shadow-[#FFD100]/20 cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Confirm Booking</span>
        </button>
      </div>
    </form>
  );
};
