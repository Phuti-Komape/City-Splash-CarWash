import React from 'react';
import { Clock, MapPin, MessageCircle, Phone, UserCog } from 'lucide-react';
import { MN_WASHOUSE_INFO } from '../data/services';
import { MNWashouseLogo, PaymentMethodBadges } from './BrandAssets';

interface HeaderProps {
  mode: 'customer' | 'admin';
  onModeChange: (mode: 'customer' | 'admin') => void;
  pendingCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  pendingCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#06142E]/95 backdrop-blur-md border-b border-[#00A8E8]/25 shadow-lg shadow-black/30">
      {/* Top Electric Blue Utility Strip */}
      <div className="bg-gradient-to-r from-[#0052A3] via-[#0066CC] to-[#0088CC] text-white">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#FFD100] shrink-0" />
              <span className="truncate">{MN_WASHOUSE_INFO.locationDetail}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-blue-100 shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#FFD100]" />
              <span>{MN_WASHOUSE_INFO.hoursLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={MN_WASHOUSE_INFO.phoneHref}
              className="inline-flex items-center gap-1 font-extrabold text-[#FFD100] hover:text-white transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{MN_WASHOUSE_INFO.phoneDisplay}</span>
            </a>
            <a
              href={MN_WASHOUSE_INFO.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white px-2.5 py-0.5 text-[11px] font-extrabold transition-colors"
            >
              <MessageCircle className="w-3 h-3" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Brand Row + View Switcher */}
      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        <MNWashouseLogo compact />

        {/* Discreet pill switch: Customer View | Owner Admin Demo */}
        <div
          className="inline-flex items-center rounded-full bg-[#0B1F42] p-0.5 sm:p-1 border border-[#00A8E8]/30 shrink-0"
          role="tablist"
          aria-label="Switch application view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'customer'}
            onClick={() => onModeChange('customer')}
            className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'customer'
                ? 'bg-[#00A8E8] text-[#06142E] shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>Customer</span>
            <span className="hidden sm:inline"> View</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'admin'}
            onClick={() => onModeChange('admin')}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'admin'
                ? 'bg-[#FFD100] text-[#06142E] shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserCog className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="hidden sm:inline">Owner Admin</span>
            <span className="sm:hidden">Admin</span>
            {pendingCount > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-extrabold tabular-nums ${
                  mode === 'admin'
                    ? 'bg-[#06142E] text-[#FFD100]'
                    : 'bg-[#FFD100] text-[#06142E]'
                }`}
              >
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Sub-tagline & Payment strip on Customer View */}
      {mode === 'customer' && (
        <div className="bg-[#0B1F42]/90 border-t border-white/10">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#FFD100]">
              <span>{MN_WASHOUSE_INFO.subTagline}</span>
              <span className="text-white/30">•</span>
              <span className="text-slate-200 font-semibold">
                House Calls Only +R30 in Polokwane
              </span>
            </div>
            <PaymentMethodBadges />
          </div>
        </div>
      )}
    </header>
  );
};
