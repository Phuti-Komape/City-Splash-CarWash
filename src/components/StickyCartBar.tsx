import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  ShoppingBag,
} from 'lucide-react';
import { MN_WASHOUSE_INFO } from '../data/services';
import { BookingLineItem } from '../types';
import { formatDuration, formatRand } from '../utils/scheduling';

interface StickyCartBarProps {
  selectedItems: BookingLineItem[];
  isHouseCall: boolean;
  houseCallFee: number;
  totalCount: number;
  totalPrice: number;
  totalDurationMins: number;
  onUpdateQuantity: (serviceId: string, delta: number) => void;
  onToggleHouseCall: (enabled: boolean) => void;
  onClearAll: () => void;
  onContinue: () => void;
}

export const StickyCartBar: React.FC<StickyCartBarProps> = ({
  selectedItems,
  isHouseCall,
  houseCallFee,
  totalCount,
  totalPrice,
  totalDurationMins,
  onUpdateQuantity,
  onToggleHouseCall,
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
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/40 shadow-2xl shadow-black/60 overflow-hidden">
            <div className="px-4 py-2.5 bg-[#06142E] border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-extrabold text-white">
                Your MN WASHOUSE Quote ({totalCount})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setExpanded(false);
                }}
                className="text-xs font-bold text-red-400 hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-white/10">
              {selectedItems.map((item) => (
                <div
                  key={item.serviceId}
                  className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-[11px] text-[#93C5FD]">
                      <span className="text-[#FFD100] font-bold">
                        {formatRand(item.unitPrice * item.quantity)}
                      </span>{' '}
                      • ~{formatDuration(item.durationMins * item.quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.serviceId, -1)}
                      className="px-2.5 py-1 rounded-lg border border-white/20 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.serviceId, 1)}
                      className="px-2.5 py-1 rounded-lg bg-[#00A8E8] text-xs font-extrabold text-[#06142E] hover:bg-[#38BDF8] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              {/* Quick +R30 House Call toggle inside cart drawer */}
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 bg-[#06142E]/60 text-xs sm:text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <Home className="w-4 h-4 text-[#FFD100] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">
                      House Call (Mobile Service — Polokwane)
                    </p>
                    <p className="text-[11px] text-[#93C5FD]">
                      {isHouseCall
                        ? `+${formatRand(houseCallFee)} included`
                        : `Optional +${formatRand(MN_WASHOUSE_INFO.houseCallFee)} extra`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleHouseCall(!isHouseCall)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 ${
                    isHouseCall
                      ? 'bg-[#FFD100] text-[#06142E]'
                      : 'border border-[#00A8E8]/50 text-[#00A8E8] hover:bg-[#00A8E8]/15'
                  }`}
                >
                  {isHouseCall ? 'Included' : `+R${MN_WASHOUSE_INFO.houseCallFee}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Bottom Bar */}
      <div className="bg-[#06142E]/95 backdrop-blur-md border-t border-[#00A8E8]/35 shadow-[0_-6px_28px_rgba(0,0,0,0.45)]">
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
                  ? 'bg-[#00A8E8]/20 text-[#FFD100] border border-[#00A8E8]/40'
                  : 'bg-white/5 text-slate-500 border border-white/10'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#93C5FD] tabular-nums">
                  {totalCount === 0
                    ? 'No services yet'
                    : `${totalCount} ${totalCount === 1 ? 'service' : 'services'}`}
                </span>
                {canContinue && (
                  <>
                    <span className="text-white/25">•</span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-300 tabular-nums">
                      <Clock className="w-3 h-3 text-[#00A8E8]" />~
                      {formatDuration(totalDurationMins)}
                    </span>
                    {isHouseCall && (
                      <span className="inline-flex items-center rounded bg-[#FFD100]/20 text-[#FFD100] px-1.5 py-0.2 text-[10px] font-extrabold">
                        +R{houseCallFee} House Call
                      </span>
                    )}
                    {expanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[#00A8E8]" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[#00A8E8]" />
                    )}
                  </>
                )}
              </div>
              <div className="text-base sm:text-lg font-black text-white tabular-nums leading-tight truncate">
                {!canContinue ? (
                  <span className="text-slate-400 font-bold text-sm">
                    Select a wash to see total
                  </span>
                ) : (
                  <span>
                    Total:{' '}
                    <span className="text-[#FFD100]">{formatRand(totalPrice)}</span>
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
            className={`inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-black transition-all shrink-0 ${
              canContinue
                ? 'bg-[#FFD100] hover:bg-[#FACC15] active:scale-[0.98] text-[#06142E] shadow-md shadow-[#FFD100]/20 cursor-pointer'
                : 'bg-white/10 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
