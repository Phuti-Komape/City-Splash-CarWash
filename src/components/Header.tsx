import React from 'react';
import { Clock, ShieldCheck, Smartphone, UserCog } from 'lucide-react';
import { CITY_SPLASH_INFO } from '../data/services';
import { CitySplashLogo, PaymentMethodBadges } from './BrandAssets';

interface HeaderProps {
  mode: 'customer' | 'admin';
  onModeChange: (mode: 'customer' | 'admin') => void;
  pendingCount: number;
}

export const Header: React.FC<HeaderProps> = ({ mode, onModeChange, pendingCount }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      {/* Top royal blue utility strip */}
      <div className="bg-[#0066CC] text-white">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
            <span className="truncate">{CITY_SPLASH_INFO.hoursLabel}</span>
          </div>
          <a
            href={`tel:${CITY_SPLASH_INFO.primaryPhoneDisplay.replace(/\s/g, '')}`}
            className="hidden sm:inline-flex items-center gap-1 text-white/95 hover:text-[#FACC15] transition-colors shrink-0"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>
              {CITY_SPLASH_INFO.primaryPhoneDisplay} / {CITY_SPLASH_INFO.secondaryPhoneDisplay}
            </span>
          </a>
        </div>
      </div>

      {/* Main brand row + View switcher */}
      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        <CitySplashLogo compact />

        {/* Discreet pill switch: Customer View | Owner Admin Demo */}
        <div
          className="inline-flex items-center rounded-full bg-slate-100 p-0.5 sm:p-1 border border-slate-200 shrink-0"
          role="tablist"
          aria-label="Switch application view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'customer'}
            onClick={() => onModeChange('customer')}
            className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'customer'
                ? 'bg-[#0066CC] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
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
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'admin'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCog className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="hidden sm:inline">Owner Admin Demo</span>
            <span className="sm:hidden">Admin</span>
            {pendingCount > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-extrabold tabular-nums ${
                  mode === 'admin'
                    ? 'bg-[#FACC15] text-[#0F172A]'
                    : 'bg-[#DC2626] text-white'
                }`}
              >
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Trust & Payment strip on Customer View */}
      {mode === 'customer' && (
        <div className="bg-[#E6F2FF]/70 border-t border-[#BFDBFE]/70">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#0052A3]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0066CC] shrink-0" />
              <span>We Accept: Cash, EFT, Visa &amp; Mastercard (Mobile Speedpoint)</span>
            </div>
            <PaymentMethodBadges />
          </div>
        </div>
      )}
    </header>
  );
};
