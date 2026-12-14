import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Car,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { CardsSkeleton, TableSkeleton } from '../components/LoadingSkeletons';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { BRAND_DEFAULTS, formatRand } from '../utils/formatting';

export const HomePage: React.FC = () => {
  const { data, loading, error, refetch } = usePublicCatalog();
  const houseCallFee =
    data.settings?.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee;

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0B2350] via-[#004A99] to-[#0066CC] border border-[#00A8E8]/45 p-5 sm:p-8 shadow-xl shadow-black/35 relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#00A8E8]/25 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-16 -bottom-16 w-44 h-44 rounded-full bg-[#FFD100]/15 blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative space-y-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-1 text-xs font-black tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{BRAND_DEFAULTS.subTagline}</span>
          </div>

          <div className="space-y-2.5 max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-black italic tracking-tight leading-[1.08] text-white">
              CLEANER CARS.{' '}
              <span className="text-[#FFD100]">HAPPIER DRIVERS.</span>
            </h1>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              {BRAND_DEFAULTS.overview} {BRAND_DEFAULTS.mission}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-sm sm:text-base font-black shadow-md shadow-[#FFD100]/20 transition-all"
            >
              <CalendarCheck className="w-5 h-5" />
              <span>Book Your Wash Today</span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#06142E]/75 hover:bg-[#06142E] border border-[#00A8E8]/50 text-white text-sm sm:text-base font-extrabold transition-colors"
            >
              <span>View Full Price List</span>
              <ArrowRight className="w-4 h-4 text-[#00A8E8]" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs sm:text-sm font-bold text-blue-50">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#06142E]/60 border border-white/15 px-3 py-1.5">
              <MapPin className="w-4 h-4 text-[#FFD100]" />
              {BRAND_DEFAULTS.locationDetail}
            </span>
            <a
              href={BRAND_DEFAULTS.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#06142E]/60 hover:bg-[#06142E] border border-white/15 px-3 py-1.5 text-[#FFD100] tabular-nums"
            >
              <Phone className="w-4 h-4" />
              {BRAND_DEFAULTS.phoneDisplay}
            </a>
            <a
              href={BRAND_DEFAULTS.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 text-white"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Bookings
            </a>
          </div>
        </div>
      </section>

      {/* Prominent HOUSE CALLS — We Come to You! Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0F2C5C] via-[#0B1F42] to-[#0052A3] border-2 border-[#FFD100] p-5 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-[#FFD100] text-[#06142E] flex items-center justify-center shrink-0 shadow-sm">
              <Home className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black italic tracking-tight text-white">
                  House Calls — We Come to You!
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-xs font-black">
                  Only {formatRand(houseCallFee)} EXTRA
                </span>
              </div>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-2xl">
                We offer mobile car wash services at customers&apos; homes, offices, or
                preferred locations anywhere in Polokwane. Simply toggle{' '}
                <strong className="text-[#FFD100]">
                  + {formatRand(houseCallFee)} House Call (Mobile Service)
                </strong>{' '}
                when booking online.
              </p>
            </div>
          </div>

          <Link
            to="/book?houseCall=true"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-sm font-black shrink-0 shadow-sm transition-colors"
          >
            <span>Book a House Call</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Error State Banner if Supabase failed */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-red-500/15 border border-red-400/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-red-100">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Could not load live pricing</p>
              <p className="text-red-200/90 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Special Affordable Wash Packages */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-[11px] font-black tracking-wide mb-1.5">
              <Star className="w-3.5 h-3.5 fill-[#06142E]" />
              SPECIAL PACKAGES
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Special Affordable Wash Packages
            </h2>
          </div>
          <Link
            to="/services"
            className="text-xs sm:text-sm font-bold text-[#00A8E8] hover:text-[#FFD100] inline-flex items-center gap-1"
          >
            <span>See all prices</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <CardsSkeleton count={3} />
        ) : data.specialPackages.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-6 text-center space-y-2">
            <p className="text-sm font-bold text-white">
              Live packages are currently being updated.
            </p>
            <p className="text-xs text-slate-300">
              WhatsApp or call{' '}
              <a
                href={BRAND_DEFAULTS.phoneHref}
                className="text-[#FFD100] font-bold hover:underline"
              >
                {BRAND_DEFAULTS.phoneDisplay}
              </a>{' '}
              for today&apos;s wash specials.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.specialPackages.map((pkg) => (
              <article
                key={pkg.id}
                className="rounded-2xl bg-gradient-to-b from-[#0E2A5C] to-[#0B1F42] border border-[#00A8E8]/40 p-5 flex flex-col justify-between gap-4 shadow-md hover:border-[#FFD100]/70 transition-colors"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-black italic text-white">
                    {pkg.package_name}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    {pkg.included_services || 'Complete MN WASHOUSE care package'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <span className="rounded-xl bg-[#FFD100] text-[#06142E] px-3.5 py-1.5 text-xl font-black tabular-nums">
                    {formatRand(pkg.price)}
                  </span>
                  <Link
                    to={`/book?packageId=${pkg.id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#38BDF8] text-[#06142E] text-xs font-black transition-colors"
                  >
                    <span>Book Package</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Vehicle Wash Prices Preview */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A8E8]/20 border border-[#00A8E8]/40 text-[#38BDF8] px-3 py-0.5 text-[11px] font-black tracking-wide mb-1.5">
              <Car className="w-3.5 h-3.5" />
              VEHICLE WASH PRICES
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Transparent Rates for Every Vehicle Size
            </h2>
          </div>
          <Link
            to="/book"
            className="text-xs sm:text-sm font-bold text-[#FFD100] hover:underline inline-flex items-center gap-1"
          >
            <span>Book a wash</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : data.vehiclePrices.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-6 text-center space-y-2">
            <p className="text-sm font-bold text-white">
              Vehicle wash price list is currently being updated.
            </p>
            <p className="text-xs text-slate-300">
              Reach us on WhatsApp at{' '}
              <a
                href={BRAND_DEFAULTS.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] font-bold hover:underline"
              >
                {BRAND_DEFAULTS.phoneDisplay}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-lg">
            <div className="grid grid-cols-[1fr_80px_80px] sm:grid-cols-[1fr_120px_120px_110px] gap-2 px-4 sm:px-5 py-3 bg-[#06142E] border-b border-white/10 text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-[#93C5FD]">
              <span>Vehicle Type</span>
              <span className="text-center">Basic Wash</span>
              <span className="text-center text-[#FFD100]">Full Wash</span>
              <span className="hidden sm:block text-right">Action</span>
            </div>
            <div className="divide-y divide-white/10">
              {data.vehiclePrices.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1fr_80px_80px] sm:grid-cols-[1fr_120px_120px_110px] gap-2 items-center px-4 sm:px-5 py-3.5 hover:bg-white/[0.03] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-white">
                      {row.vehicle_type}
                    </p>
                    {row.examples && (
                      <p className="text-xs text-[#93C5FD]">{row.examples}</p>
                    )}
                  </div>
                  <div className="text-center font-extrabold text-sm sm:text-base text-white tabular-nums">
                    {formatRand(row.basic_wash_price)}
                  </div>
                  <div className="text-center font-black text-sm sm:text-base text-[#FFD100] tabular-nums">
                    {formatRand(row.full_wash_price)}
                  </div>
                  <div className="hidden sm:flex justify-end">
                    <Link
                      to={`/book?vehicleId=${row.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#00A8E8]/20 hover:bg-[#00A8E8] text-[#38BDF8] hover:text-[#06142E] text-xs font-extrabold transition-colors"
                    >
                      Select
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Additional Services — Full List */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-[11px] font-black tracking-wide mb-1.5">
              <Wrench className="w-3.5 h-3.5" />
              ADDITIONAL SERVICES
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Interior Care, Engine Wash &amp; Full Detailing
            </h2>
          </div>
          <Link
            to="/book"
            className="text-xs sm:text-sm font-bold text-[#00A8E8] hover:text-[#FFD100] inline-flex items-center gap-1"
          >
            <span>Add to booking</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.additionalServices.map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/30 hover:border-[#FFD100]/60 p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-white">
                      {svc.service_name}
                    </h3>
                    <span className="text-base sm:text-lg font-black text-[#FFD100] tabular-nums shrink-0">
                      {formatRand(svc.price)}
                    </span>
                  </div>
                  {svc.description && (
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {svc.description}
                    </p>
                  )}
                </div>

                <Link
                  to={`/book?addonId=${svc.id}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#06142E] hover:bg-[#00A8E8] border border-[#00A8E8]/40 text-xs font-extrabold text-[#38BDF8] hover:text-[#06142E] transition-colors"
                >
                  <span>Book with this add-on</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trust & Why Choose MN WASHOUSE */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0B1F42] border border-white/10 p-4 space-y-1.5">
          <MapPin className="w-5 h-5 text-[#FFD100]" />
          <h3 className="text-sm font-extrabold text-white">Central Polokwane</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Conveniently situated in the heart of Polokwane, close to Town, plus mobile
            House Calls anywhere in Polokwane.
          </p>
        </div>
        <div className="rounded-2xl bg-[#0B1F42] border border-white/10 p-4 space-y-1.5">
          <ShieldCheck className="w-5 h-5 text-[#00A8E8]" />
          <h3 className="text-sm font-extrabold text-white">Quality Car Care</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dedicated to keeping every vehicle—from compact hatchbacks to large
            trucks—clean, fresh, shiny, and well-maintained.
          </p>
        </div>
        <div className="rounded-2xl bg-[#0B1F42] border border-white/10 p-4 space-y-1.5">
          <MessageCircle className="w-5 h-5 text-[#25D366]" />
          <h3 className="text-sm font-extrabold text-white">Fast WhatsApp Confirmation</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Book online in under a minute and send your confirmed reference directly to{' '}
            {BRAND_DEFAULTS.phoneDisplay}.
          </p>
        </div>
      </section>
    </div>
  );
};
