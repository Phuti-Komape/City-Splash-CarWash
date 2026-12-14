import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BRAND_DEFAULTS } from '../utils/formatting';
import { MNWashouseLogo, PaymentMethodBadges } from './BrandAssets';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#06142E] text-white">
      {/* STRICT PUBLIC HEADER — Zero admin links or buttons */}
      <header className="sticky top-0 z-40 bg-[#06142E]/95 backdrop-blur-md border-b border-[#00A8E8]/25 shadow-lg shadow-black/30">
        {/* Top Utility Strip */}
        <div className="bg-gradient-to-r from-[#0052A3] via-[#0066CC] to-[#0088CC] text-white">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#FFD100] shrink-0" />
                <span className="truncate">{BRAND_DEFAULTS.locationDetail}</span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-blue-100 shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#FFD100]" />
                <span>{BRAND_DEFAULTS.hoursLabel}</span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={BRAND_DEFAULTS.phoneHref}
                className="inline-flex items-center gap-1 font-extrabold text-[#FFD100] hover:text-white transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{BRAND_DEFAULTS.phoneDisplay}</span>
              </a>
              <a
                href={BRAND_DEFAULTS.whatsappBaseUrl}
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

        {/* Public Navigation Row */}
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3">
          <Link to="/" className="min-w-0 focus:outline-none">
            <MNWashouseLogo compact />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 sm:gap-2 shrink-0"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-[#00A8E8]/20 text-[#FFD100] border border-[#00A8E8]/40'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-[#00A8E8]/20 text-[#FFD100] border border-[#00A8E8]/40'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`
              }
            >
              Prices
            </NavLink>
            <NavLink
              to="/book"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                  isActive
                    ? 'bg-[#FFD100] text-[#06142E] ring-2 ring-[#FFD100]/40'
                    : 'bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] shadow-xs'
                }`
              }
            >
              <CalendarCheck className="w-3.5 h-3.5 hidden xs:inline sm:inline" />
              <span>Book Now</span>
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {children}
      </main>

      {/* Branded Public Footer */}
      <footer className="bg-[#040D20] text-white mt-12 border-t-4 border-[#FFD100]">
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <div>
                <h2 className="text-xl font-black italic tracking-tight">
                  MN <span className="text-[#00A8E8]">WASHOUSE</span>
                </h2>
                <p className="text-xs font-extrabold tracking-wider text-[#FFD100] mt-0.5">
                  {BRAND_DEFAULTS.tagline} • {BRAND_DEFAULTS.subTagline}
                </p>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {BRAND_DEFAULTS.overview}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {BRAND_DEFAULTS.mission}
              </p>
            </div>

            <div className="space-y-3 md:text-right md:flex md:flex-col md:items-end">
              <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                <MapPin className="w-4 h-4 text-[#FFD100] shrink-0" />
                <span>{BRAND_DEFAULTS.locationDetail}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD]">
                <Clock className="w-3.5 h-3.5 text-[#00A8E8] shrink-0" />
                <span>{BRAND_DEFAULTS.hoursLabel}</span>
              </div>

              <div className="flex items-center flex-wrap gap-2 pt-1">
                <a
                  href={BRAND_DEFAULTS.phoneHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs sm:text-sm font-extrabold tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {BRAND_DEFAULTS.phoneDisplay}</span>
                </a>
                <a
                  href={BRAND_DEFAULTS.whatsappBaseUrl}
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

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <a
              href={`mailto:${BRAND_DEFAULTS.email}`}
              className="inline-flex items-center gap-2 text-[#93C5FD] hover:text-[#FFD100] transition-colors font-semibold break-all"
            >
              <Mail className="w-4 h-4 text-[#FFD100] shrink-0" />
              <span>{BRAND_DEFAULTS.email}</span>
            </a>

            <div className="flex items-center flex-wrap gap-4 text-slate-400">
              <span>© {new Date().getFullYear()} MN WASHOUSE. All rights reserved.</span>
              {/* Subtle staff portal link tucked strictly inside footer */}
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors"
                title="Authorized Staff Portal"
              >
                <Lock className="w-3 h-3" />
                <span>Staff Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
