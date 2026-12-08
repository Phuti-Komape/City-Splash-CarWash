import React from 'react';
import { Clock, Mail, Phone } from 'lucide-react';
import { CITY_SPLASH_INFO } from '../data/services';
import { PaymentMethodBadges } from './BrandAssets';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0052A3] text-white mt-12 border-t-4 border-[#FACC15]">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold tracking-tight">
              {CITY_SPLASH_INFO.businessName}
            </h2>
            <p className="text-sm text-blue-100">{CITY_SPLASH_INFO.tagline}</p>
            <div className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#FACC15]">
              <Clock className="w-3.5 h-3.5" />
              <span>{CITY_SPLASH_INFO.hoursLabel}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-blue-100">
              {CITY_SPLASH_INFO.paymentBanner}
            </p>
            <PaymentMethodBadges dark />
          </div>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
          <a
            href={`mailto:${CITY_SPLASH_INFO.email}`}
            className="inline-flex items-center gap-2 text-blue-50 hover:text-[#FACC15] transition-colors font-medium break-all"
          >
            <Mail className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>{CITY_SPLASH_INFO.email}</span>
          </a>

          <div className="flex items-center flex-wrap gap-3 font-extrabold text-base tracking-wide">
            <Phone className="w-4 h-4 text-[#FACC15] shrink-0" />
            <a
              href="tel:0724678475"
              className="hover:text-[#FACC15] transition-colors tabular-nums"
            >
              {CITY_SPLASH_INFO.primaryPhoneDisplay}
            </a>
            <span className="text-blue-200">/</span>
            <a
              href="tel:0725353383"
              className="hover:text-[#FACC15] transition-colors tabular-nums"
            >
              {CITY_SPLASH_INFO.secondaryPhoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
