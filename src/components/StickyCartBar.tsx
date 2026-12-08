import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { BookingLineItem, CustomQuoteRequest } from '../types';
import { formatDuration, formatRand } from '../utils/scheduling';

interface StickyCartBarProps {
  selectedItems: BookingLineItem[];
  customQuote: CustomQuoteRequest | null;
  totalCount: number;
  totalPrice: number;
  totalDurationMins: number;
  hasQuoteItems: boolean;
  onUpdateQuantity: (serviceId: string, delta: number) => void;
  onRemoveCustomQuote: () => void;
  onClearAll: () => void;
  onContinue: () => void;
}

export const StickyCartBar: React.FC<StickyCartBarProps> = ({
  selectedItems,
  customQuote,
  totalCount,
  totalPrice,
  totalDurationMins,
  hasQuoteItems,
  onUpdateQuantity,
  onRemoveCustomQuote,
  onClearAll,
  onContinue,
}) => {
  const [expanded, setExpanded] = useState(false);
  const canContinue = totalCount > 0;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40">
      {/* Expandable itemized drawer */}
      {expanded && canContinue && (
        <div className="max-w-3xl mx-auto px-3 pb-2 animate-slide-up">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">
                Your Selected Services ({totalCount})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setExpanded(false);
                }}
                className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
              {selectedItems.map((item) => (
                <div
                  key={item.serviceId}
                  className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0F172A] truncate">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.isQuote
                        ? 'Custom Quote on inspection'
                        : `${item.pricePrefix ?? ''}${formatRand(item.unitPrice * item.quantity)} • ~${formatDuration(
                            item.durationMins * item.quantity
                          )}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.serviceId, -1)}
                      className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.serviceId, 1)}
                      className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-[#0066CC] hover:bg-[#E6F2FF] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              {customQuote && (
                <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm bg-[#E6F2FF]/40">
                  <div className="min-w-0">
                    <p className="font-bold text-[#0F172A] truncate">
                      Custom Quote: {customQuote.propertyType}
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">
                      {customQuote.sizeOrRooms}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRemoveCustomQuote}
                    aria-label="Remove custom quote"
                    className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main sticky bottom bar */}
      <div className="bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!canContinue}
            onClick={() => setExpanded((prev) => !prev)}
            className={`text-left min-w-0 flex items-center gap-2.5 ${
              canContinue ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                canContinue
                  ? 'bg-[#E6F2FF] text-[#0066CC]'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-slate-600 tabular-nums">
                  {totalCount === 0
                    ? 'No services yet'
                    : `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`}
                </span>
                {canContinue && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                      <Clock className="w-3 h-3" />~{formatDuration(totalDurationMins)}
                    </span>
                    {expanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[#0066CC]" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[#0066CC]" />
                    )}
                  </>
                )}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#0F172A] tabular-nums leading-tight truncate">
                {!canContinue ? (
                  <span className="text-slate-400 font-bold text-sm">
                    Select items to see total
                  </span>
                ) : hasQuoteItems && totalPrice === 0 ? (
                  <span>Custom Quote</span>
                ) : (
                  <span>
                    Total: {formatRand(totalPrice)}
                    {hasQuoteItems ? ' + Quote' : ''}
                  </span>
                )}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={!canContinue}
            onClick={() => {
              setExpanded(false);
              onContinue();
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all shrink-0 ${
              canContinue
                ? 'bg-[#0066CC] hover:bg-[#0052A3] active:scale-[0.98] text-white shadow-sm cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>Continue to Schedule</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
