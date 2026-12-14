import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Car,
  Home,
  RefreshCw,
  Star,
  Wrench,
} from 'lucide-react';
import { CardsSkeleton, TableSkeleton } from '../components/LoadingSkeletons';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { BRAND_DEFAULTS, formatRand } from '../utils/formatting';

export const ServicesPage: React.FC = () => {
  const { data, loading, error, refetch } = usePublicCatalog();
  const houseCallFee =
    data.settings?.house_call_fee ?? BRAND_DEFAULTS.defaultHouseCallFee;

  return (
    <div className="space-y-7 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD100]">
            MN WASHOUSE • POLOKWANE
          </p>
          <h1 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white mt-0.5">
            Services, Packages &amp; Prices
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            All prices are in South African Rand (ZAR). Add Mobile House Calls anywhere
            in Polokwane for only {formatRand(houseCallFee)} extra.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-sm font-black shrink-0 shadow-sm"
        >
          <span>Book Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-red-500/15 border border-red-400/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-red-100">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Unable to load prices from server</p>
              <p className="text-red-200/90 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Vehicle Wash Prices */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Car className="w-5 h-5 text-[#00A8E8]" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Vehicle Wash Prices
          </h2>
        </div>

        {loading ? (
          <TableSkeleton rows={9} />
        ) : data.vehiclePrices.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-6 text-center text-sm text-slate-300">
            No active vehicle wash prices found. Please call{' '}
            <a
              href={BRAND_DEFAULTS.phoneHref}
              className="text-[#FFD100] font-bold hover:underline"
            >
              {BRAND_DEFAULTS.phoneDisplay}
            </a>
            .
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-lg">
            <div className="grid grid-cols-[1fr_82px_82px] sm:grid-cols-[1fr_130px_130px_150px] gap-2 px-4 sm:px-5 py-3 bg-[#06142E] border-b border-white/10 text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-[#93C5FD]">
              <span>Vehicle Type</span>
              <span className="text-center">Basic Wash</span>
              <span className="text-center text-[#FFD100]">Full Wash</span>
              <span className="hidden sm:block text-right">Quick Book</span>
            </div>
            <div className="divide-y divide-white/10">
              {data.vehiclePrices.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1fr_82px_82px] sm:grid-cols-[1fr_130px_130px_150px] gap-2 items-center px-4 sm:px-5 py-3.5 hover:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm sm:text-[15px] text-white">
                      {row.vehicle_type}
                    </p>
                    {row.examples && (
                      <p className="text-xs text-[#93C5FD]">{row.examples}</p>
                    )}
                  </div>
                  <div className="text-center">
                    <Link
                      to={`/book?vehicleId=${row.id}&tier=Basic%20Wash`}
                      className="inline-block font-extrabold text-sm sm:text-base text-white hover:text-[#00A8E8] tabular-nums"
                    >
                      {formatRand(row.basic_wash_price)}
                    </Link>
                  </div>
                  <div className="text-center">
                    <Link
                      to={`/book?vehicleId=${row.id}&tier=Full%20Wash`}
                      className="inline-block font-black text-sm sm:text-base text-[#FFD100] hover:underline tabular-nums"
                    >
                      {formatRand(row.full_wash_price)}
                    </Link>
                  </div>
                  <div className="hidden sm:flex justify-end gap-1.5">
                    <Link
                      to={`/book?vehicleId=${row.id}&tier=Basic%20Wash`}
                      className="px-2.5 py-1.5 rounded-lg border border-white/20 hover:border-[#00A8E8] text-[11px] font-bold text-slate-200 hover:text-white"
                    >
                      Basic
                    </Link>
                    <Link
                      to={`/book?vehicleId=${row.id}&tier=Full%20Wash`}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FFD100] hover:bg-[#FACC15] text-[11px] font-black text-[#06142E]"
                    >
                      Full
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Special Affordable Wash Packages */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-[#FFD100] fill-[#FFD100]" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Special Affordable Wash Packages
          </h2>
        </div>

        {loading ? (
          <CardsSkeleton count={3} />
        ) : data.specialPackages.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-6 text-center text-sm text-slate-300">
            No active special packages at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.specialPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-2xl bg-gradient-to-b from-[#0E2A5C] to-[#0B1F42] border border-[#00A8E8]/40 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-black italic text-white">
                    {pkg.package_name}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    {pkg.included_services || 'Complete vehicle shine bundle'}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <span className="rounded-xl bg-[#FFD100] text-[#06142E] px-3.5 py-1.5 text-xl font-black tabular-nums">
                    {formatRand(pkg.price)}
                  </span>
                  <Link
                    to={`/book?packageId=${pkg.id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#38BDF8] text-[#06142E] text-xs font-black"
                  >
                    <span>Book</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Additional Services */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-[#00A8E8]" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Additional Services
          </h2>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : data.additionalServices.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1F42] border border-white/15 p-6 text-center text-sm text-slate-300">
            No active additional services found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.additionalServices.map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/30 hover:border-[#FFD100]/60 p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    {svc.service_name}
                  </h3>
                  {svc.description && (
                    <p className="text-xs text-slate-300 mt-0.5">
                      {svc.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-base sm:text-lg font-black text-[#FFD100] tabular-nums">
                    {formatRand(svc.price)}
                  </span>
                  <Link
                    to={`/book?addonId=${svc.id}`}
                    className="px-2.5 py-1.5 rounded-lg bg-[#00A8E8]/20 hover:bg-[#00A8E8] text-[#38BDF8] hover:text-[#06142E] text-xs font-extrabold transition-colors"
                  >
                    Add
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* House Call Banner */}
      <section className="rounded-2xl bg-[#0B1F42] border-2 border-[#FFD100] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#FFD100] text-[#06142E] flex items-center justify-center shrink-0">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black italic text-white">
              House Calls — We Come to You! (+{formatRand(houseCallFee)})
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
              Mobile car wash service at your home, office, or preferred location
              anywhere in Polokwane.
            </p>
          </div>
        </div>
        <Link
          to="/book?houseCall=true"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs sm:text-sm font-black shrink-0"
        >
          <span>Book Mobile Wash</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
};
