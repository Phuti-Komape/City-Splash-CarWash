import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { MN_WASHOUSE_INFO } from '../data/services';
import { PaymentMethodBadges } from './BrandAssets';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#040D20] text-white mt-12 border-t-4 border-[#FFD100]">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Brand Overview & Mission */}
          <div className="space-y-2.5">
            <div>
              <h2 className="text-xl font-black italic tracking-tight">
                MN <span className="text-[#00A8E8]">WASHOUSE</span>
              </h2>
              <p className="text-xs font-extrabold tracking-wider text-[#FFD100] mt-0.5">
                {MN_WASHOUSE_INFO.tagline} • {MN_WASHOUSE_INFO.subTagline}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {MN_WASHOUSE_INFO.overview}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              {MN_WASHOUSE_INFO.mission}
            </p>
          </div>

          {/* Location, Hours & Quick Contact CTAs */}
          <div className="space-y-3 md:text-right md:flex md:flex-col md:items-end">
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
              <MapPin className="w-4 h-4 text-[#FFD100] shrink-0" />
              <span>{MN_WASHOUSE_INFO.locationDetail}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD]">
              <Clock className="w-3.5 h-3.5 text-[#00A8E8] shrink-0" />
              <span>{MN_WASHOUSE_INFO.hoursLabel}</span>
            </div>

            <div className="flex items-center flex-wrap gap-2 pt-1">
              <a
                href={MN_WASHOUSE_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs sm:text-sm font-extrabold tabular-nums transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call {MN_WASHOUSE_INFO.phoneDisplay}</span>
              </a>
              <a
                href={MN_WASHOUSE_INFO.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-extrabold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Booking</span>
              </a>
            </div>

            <div className="pt-1">
              <PaymentMethodBadges />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs sm:text-sm">
          <a
            href={`mailto:${MN_WASHOUSE_INFO.email}`}
            className="inline-flex items-center gap-2 text-[#93C5FD] hover:text-[#FFD100] transition-colors font-semibold break-all"
          >
            <Mail className="w-4 h-4 text-[#FFD100] shrink-0" />
            <span>{MN_WASHOUSE_INFO.email}</span>
          </a>

          <p className="text-xs text-slate-400 font-medium">
            © {new Date().getFullYear()} MN WASHOUSE. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
