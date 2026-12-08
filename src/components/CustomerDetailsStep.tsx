import React, { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Building,
  Check,
  CheckCircle2,
  CreditCard,
  Droplets,
  Phone,
  User,
  Zap,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/services';
import { BookingLineItem, CustomQuoteRequest, PaymentMethod } from '../types';
import {
  formatDisplayDate,
  formatDuration,
  formatRand,
  formatSouthAfricanPhone,
  isValidSouthAfricanPhone,
} from '../utils/scheduling';

interface CustomerDetailsStepProps {
  selectedItems: BookingLineItem[];
  customQuote: CustomQuoteRequest | null;
  totalPrice: number;
  hasQuoteItems: boolean;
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
  customQuote,
  totalPrice,
  hasQuoteItems,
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
        'Please enter a valid South African WhatsApp number (e.g. 072 123 4567 or +27 72 123 4567).'
      );
      return;
    }
    if (!waterAndPowerConfirmed) {
      setError(
        'Please confirm that an outdoor water tap and standard electrical plug point will be accessible.'
      );
      return;
    }
    setError(null);
    onSubmitBooking();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-slide-up">
      {/* Compact Booking Recap Strip */}
      <div className="rounded-2xl bg-[#E6F2FF] border border-[#BFDBFE] p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-[#0052A3] uppercase tracking-wide">
            Appointment Summary
          </span>
          <span className="text-sm font-extrabold text-[#0066CC] tabular-nums">
            {hasQuoteItems && totalPrice === 0
              ? 'Custom Quote'
              : `${formatRand(totalPrice)}${hasQuoteItems ? ' + Quote' : ''}`}
          </span>
        </div>
        <div className="text-xs sm:text-sm text-[#0F172A] font-semibold">
          {formatDisplayDate(selectedDate)} • {selectedStartTime} – {selectedEndTime} (~
          {formatDuration(Math.max(30, totalDurationMins))})
        </div>
        <p className="text-xs text-slate-700">{fullAddress}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {selectedItems.map((item) => (
            <span
              key={item.serviceId}
              className="inline-flex items-center rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-[#BFDBFE]"
            >
              {item.quantity}x {item.name}
            </span>
          ))}
          {customQuote && (
            <span className="inline-flex items-center rounded-lg bg-[#FACC15]/40 px-2 py-0.5 text-[11px] font-bold text-[#0F172A] border border-[#EAB308]/40">
              Custom: {customQuote.propertyType}
            </span>
          )}
        </div>
      </div>

      {/* Contact Details Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-[#0066CC]" />
          <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
            Your Contact Details
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="customer-name"
              className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
            >
              Full Name <span className="text-[#DC2626]">*</span>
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
              placeholder="e.g., Thabo Mokoena"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            />
          </div>

          <div>
            <label
              htmlFor="customer-phone"
              className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
            >
              WhatsApp Phone Number <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                placeholder="072 123 4567"
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 tabular-nums focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              South African format (072… / +27…) for arrival notifications.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="special-notes"
            className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
          >
            Special Notes / Gate Code / Vehicle Model (Optional)
          </label>
          <textarea
            id="special-notes"
            rows={3}
            value={notes}
            onChange={(e) => onChangeField({ notes: e.target.value })}
            placeholder="e.g., Gate code #4412, Silver Ford Ranger, coffee stain on 3-seater armrest..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
          />
        </div>
      </div>

      {/* Payment Method Radio Cards */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3.5">
        <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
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
                    ? 'bg-[#E6F2FF] border-[#0066CC] ring-1 ring-[#0066CC]'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#0066CC] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {PAYMENT_ICONS[option.id]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-[#0F172A]">
                      {option.label}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full border inline-flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#0066CC] border-[#0066CC] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{option.sublabel}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mandatory Mobile Readiness Checkbox */}
      <label
        className={`block rounded-2xl border p-4 transition-all cursor-pointer ${
          waterAndPowerConfirmed
            ? 'bg-emerald-50/70 border-emerald-300'
            : 'bg-amber-50/70 border-amber-300'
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
            className="mt-1 w-5 h-5 rounded border-slate-300 text-[#0066CC] focus:ring-[#0066CC] shrink-0 cursor-pointer"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0052A3]">
                <Droplets className="w-3.5 h-3.5" /> Water Tap
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
                <Zap className="w-3.5 h-3.5" /> Power Point
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wide text-[#DC2626]">
                Required
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-relaxed">
              I confirm that an outdoor water tap and standard electrical plug point will
              be accessible at the service address.
            </p>
          </div>
        </div>
      </label>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] active:scale-[0.99] text-white text-sm font-extrabold shadow-md cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5 text-[#FACC15]" />
          <span>Confirm Booking</span>
        </button>
      </div>
    </form>
  );
};
