import React, { useMemo, useState } from 'react';
import {
  Car,
  Check,
  Clock,
  Home,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import {
  MN_WASHOUSE_INFO,
  SERVICE_CATEGORIES,
  VEHICLE_WASH_ROWS,
  getAllServices,
} from '../data/services';
import { PriceOverrides, ServiceCategoryId, ServiceItem } from '../types';
import { formatDuration, formatRand } from '../utils/scheduling';

interface QuoteBuilderProps {
  quantities: Record<string, number>;
  priceOverrides: PriceOverrides;
  isHouseCall: boolean;
  onToggleHouseCall: (enabled: boolean) => void;
  onUpdateQuantity: (serviceId: string, delta: number) => void;
  lastAddedId: string | null;
  lastAddedKey: number;
}

const CATEGORY_ICONS: Record<ServiceCategoryId, React.ReactNode> = {
  'vehicle-wash': <Car className="w-4 h-4 shrink-0" />,
  'special-packages': <Star className="w-4 h-4 shrink-0" />,
  'additional-services': <Wrench className="w-4 h-4 shrink-0" />,
};

export const QuoteBuilder: React.FC<QuoteBuilderProps> = ({
  quantities,
  priceOverrides,
  isHouseCall,
  onToggleHouseCall,
  onUpdateQuantity,
  lastAddedId,
  lastAddedKey,
}) => {
  const [activeTab, setActiveTab] = useState<ServiceCategoryId>('vehicle-wash');

  const allServicesMap = useMemo(() => {
    const map: Record<string, ServiceItem> = {};
    for (const item of getAllServices(priceOverrides)) {
      map[item.id] = item;
    }
    return map;
  }, [priceOverrides]);

  const currentCategory =
    SERVICE_CATEGORIES.find((c) => c.id === activeTab) ?? SERVICE_CATEGORIES[0];

  const getCategorySelectedCount = (categoryId: ServiceCategoryId): number => {
    const cat = SERVICE_CATEGORIES.find((c) => c.id === categoryId);
    if (!cat) return 0;
    let total = 0;
    for (const group of cat.groups) {
      for (const item of group.items) {
        total += quantities[item.id] ?? 0;
      }
    }
    return total;
  };

  const renderCompactStepper = (item: ServiceItem) => {
    const qty = quantities[item.id] ?? 0;
    const isRecentlyAdded = lastAddedId === item.id;

    return (
      <div className="relative flex flex-col items-center gap-1.5">
        {isRecentlyAdded && (
          <span
            key={`${item.id}-${lastAddedKey}`}
            className="animate-pop-badge pointer-events-none absolute -top-5 right-0 rounded-full bg-[#FFD100] text-[#06142E] px-2 py-0.5 text-[10px] font-extrabold shadow-xs z-10"
          >
            +1
          </span>
        )}
        <span className="text-sm sm:text-base font-extrabold text-[#FFD100] tabular-nums leading-none">
          {formatRand(item.price)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, -1)}
            disabled={qty === 0}
            aria-label={`Remove ${item.name}`}
            className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition-all ${
              qty > 0
                ? 'bg-[#06142E] border-[#00A8E8]/60 text-white hover:bg-[#0066CC] cursor-pointer'
                : 'bg-[#06142E]/40 border-white/10 text-slate-600 cursor-not-allowed'
            }`}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            className={`w-5 text-center text-xs font-extrabold tabular-nums ${
              qty > 0 ? 'text-[#FFD100]' : 'text-slate-400'
            }`}
          >
            {qty}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, 1)}
            aria-label={`Add ${item.name}`}
            className="w-7 h-7 rounded-lg bg-[#00A8E8] hover:bg-[#38BDF8] active:scale-95 text-[#06142E] inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-4">
      {/* High-Contrast MN WASHOUSE Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B2350] via-[#004A99] to-[#0066CC] border border-[#00A8E8]/40 text-white p-4 sm:p-6 shadow-lg shadow-black/30 relative overflow-hidden">
        <div
          className="absolute -right-10 -top-12 w-48 h-48 rounded-full bg-[#00A8E8]/20 blur-xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-12 -bottom-14 w-36 h-36 rounded-full bg-[#FFD100]/15 blur-xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-[11px] font-extrabold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{MN_WASHOUSE_INFO.subTagline}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black italic tracking-tight leading-tight">
              CLEANER CARS.{' '}
              <span className="text-[#FFD100]">HAPPIER DRIVERS.</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              {MN_WASHOUSE_INFO.overview} {MN_WASHOUSE_INFO.mission}
            </p>
            <div className="flex items-center gap-2 pt-1 flex-wrap text-xs font-bold text-[#E0F2FE]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#06142E]/50 border border-white/15 px-2.5 py-1">
                <MapPin className="w-3.5 h-3.5 text-[#FFD100]" />
                {MN_WASHOUSE_INFO.locationDetail}
              </span>
            </div>
          </div>

          <div className="flex sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
            <a
              href={MN_WASHOUSE_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs sm:text-sm font-extrabold tabular-nums shadow-sm transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>{MN_WASHOUSE_INFO.phoneDisplay}</span>
            </a>
            <a
              href={MN_WASHOUSE_INFO.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>

      {/* Prominent HOUSE CALLS — We Come to You! Banner + Interactive +R30 Toggle */}
      <div
        className={`rounded-2xl border-2 p-4 sm:p-5 transition-all shadow-md ${
          isHouseCall
            ? 'bg-gradient-to-r from-[#0F2C5C] to-[#0052A3] border-[#FFD100]'
            : 'bg-[#0B1F42] border-[#00A8E8]/40 hover:border-[#00A8E8]/70'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FFD100] text-[#06142E] flex items-center justify-center shrink-0 shadow-sm">
              <Home className="w-6 h-6" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black italic tracking-tight text-white">
                  {MN_WASHOUSE_INFO.houseCallHeadline}
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#FFD100] text-[#06142E] px-2.5 py-0.5 text-[11px] font-extrabold">
                  Only R{MN_WASHOUSE_INFO.houseCallFee} EXTRA
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {MN_WASHOUSE_INFO.houseCallDescription}
              </p>
            </div>
          </div>

          <label className="flex items-center justify-between sm:justify-end gap-3 rounded-xl bg-[#06142E]/80 border border-white/15 px-3.5 py-2.5 cursor-pointer shrink-0 select-none">
            <div className="text-left">
              <span className="block text-xs font-extrabold text-white whitespace-nowrap">
                + R{MN_WASHOUSE_INFO.houseCallFee} House Call
              </span>
              <span className="block text-[10px] font-semibold text-[#93C5FD]">
                {isHouseCall ? 'Mobile Service Added' : 'Optional Mobile Service'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={isHouseCall}
              onChange={(e) => onToggleHouseCall(e.target.checked)}
              aria-label="Add + R30 House Call (Mobile Service)"
              className="sr-only"
            />
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors inline-flex items-center ${
                isHouseCall ? 'bg-[#FFD100] justify-end' : 'bg-slate-600 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#06142E] shadow-xs inline-flex items-center justify-center">
                {isHouseCall && <Check className="w-3 h-3 text-[#FFD100]" />}
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* Horizontally Scrollable Category Tabs */}
      <div className="-mx-3 sm:mx-0 px-3 sm:px-0">
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="MN WASHOUSE service categories"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const isActive = category.id === activeTab;
            const count = getCategorySelectedCount(category.id);

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(category.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#00A8E8] text-[#06142E] border-[#38BDF8] shadow-sm shadow-[#00A8E8]/25'
                    : 'bg-[#0B1F42] text-slate-200 border-white/15 hover:bg-[#0F2952] hover:border-[#00A8E8]/50'
                }`}
              >
                {CATEGORY_ICONS[category.id]}
                <span>{category.shortLabel}</span>
                {count > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                      isActive
                        ? 'bg-[#06142E] text-[#FFD100]'
                        : 'bg-[#FFD100] text-[#06142E]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Category Panel */}
      {activeTab === 'vehicle-wash' ? (
        /* VEHICLE WASH PRICES MATRIX (Exact Basic Wash vs Full Wash Table matching flyer) */
        <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-lg shadow-black/25">
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#0066CC] to-[#0052A3] border-b border-[#00A8E8]/30 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-xs font-black tracking-wide">
                <Car className="w-3.5 h-3.5" />
                VEHICLE WASH PRICES
              </span>
            </div>
            <p className="text-xs font-semibold text-blue-100">
              Tap + on Basic Wash or Full Wash for your vehicle
            </p>
          </div>

          {/* Column Header */}
          <div className="grid grid-cols-[1fr_92px_92px] sm:grid-cols-[1fr_132px_132px] gap-2 px-3.5 sm:px-5 py-2.5 bg-[#06142E]/70 border-b border-white/10 text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-[#93C5FD]">
            <span>Vehicle Type</span>
            <span className="text-center">Basic Wash</span>
            <span className="text-center text-[#FFD100]">Full Wash</span>
          </div>

          {/* Vehicle Rows */}
          <div className="divide-y divide-white/10">
            {VEHICLE_WASH_ROWS.map((row) => {
              const basicItem = allServicesMap[row.basicServiceId];
              const fullItem = allServicesMap[row.fullServiceId];
              if (!basicItem || !fullItem) return null;

              const hasAnySelected =
                (quantities[basicItem.id] ?? 0) > 0 ||
                (quantities[fullItem.id] ?? 0) > 0;

              return (
                <div
                  key={row.vehicleType}
                  className={`grid grid-cols-[1fr_92px_92px] sm:grid-cols-[1fr_132px_132px] gap-2 items-center px-3.5 sm:px-5 py-3.5 transition-colors ${
                    hasAnySelected
                      ? 'bg-[#0066CC]/25'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0 pr-1">
                    <p className="font-extrabold text-sm sm:text-[15px] text-white leading-snug">
                      {row.vehicleType}
                    </p>
                    {row.examples && (
                      <p className="text-[11px] sm:text-xs text-[#93C5FD] mt-0.5">
                        {row.examples}
                      </p>
                    )}
                    <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-[#00A8E8]" />
                      <span>
                        {formatDuration(basicItem.durationMins)} /{' '}
                        {formatDuration(fullItem.durationMins)}
                      </span>
                    </p>
                  </div>

                  <div className="flex justify-center">
                    {renderCompactStepper(basicItem)}
                  </div>

                  <div className="flex justify-center">
                    {renderCompactStepper(fullItem)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'special-packages' ? (
        /* SPECIAL AFFORDABLE WASH PACKAGES (Flyer-styled electric blue + yellow price ribbon cards) */
        <div className="space-y-3.5">
          <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-xs font-black tracking-wide mb-1.5">
                <Star className="w-3.5 h-3.5 fill-[#06142E]" />
                SPECIAL PACKAGES
              </span>
              <h2 className="text-lg font-extrabold text-white">
                {currentCategory.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {currentCategory.subtitle}
              </p>
            </div>
          </div>

          {currentCategory.groups[0].items.map((rawItem) => {
            const item = allServicesMap[rawItem.id] ?? rawItem;
            const qty = quantities[item.id] ?? 0;
            const isRecentlyAdded = lastAddedId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border overflow-hidden transition-all shadow-md ${
                  qty > 0
                    ? 'border-[#FFD100] bg-gradient-to-r from-[#0052A3] via-[#0066CC] to-[#0B2350]'
                    : 'border-[#00A8E8]/40 bg-gradient-to-r from-[#0B1F42] via-[#0E2A5C] to-[#004A99]/80 hover:border-[#00A8E8]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg sm:text-xl font-black italic tracking-tight text-white">
                        {item.name}
                      </h3>
                      {item.badge && (
                        <span className="inline-flex items-center rounded-full bg-[#06142E]/70 border border-[#FFD100]/50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FFD100] tracking-wide">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs sm:text-sm font-medium text-blue-100">
                        {item.description}
                      </p>
                    )}
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD] tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#FFD100]" />
                      Estimated time: ~{formatDuration(item.durationMins)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/15 shrink-0">
                    {/* Bold flyer-style yellow price pill */}
                    <div className="rounded-xl bg-[#FFD100] text-[#06142E] px-4 py-2 text-center shadow-sm">
                      <span className="text-xl sm:text-2xl font-black tabular-nums leading-none">
                        {formatRand(item.price)}
                      </span>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      {isRecentlyAdded && (
                        <span
                          key={`${item.id}-${lastAddedKey}`}
                          className="animate-pop-badge pointer-events-none absolute -top-6 right-1 rounded-full bg-[#FFD100] text-[#06142E] px-2 py-0.5 text-[10px] font-extrabold"
                        >
                          +1
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-all ${
                          qty > 0
                            ? 'bg-[#06142E] border-white/30 text-white hover:bg-slate-800 cursor-pointer'
                            : 'bg-[#06142E]/40 border-white/10 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span
                        className={`w-6 text-center text-sm font-extrabold tabular-nums ${
                          qty > 0 ? 'text-[#FFD100]' : 'text-slate-300'
                        }`}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-9 h-9 rounded-xl bg-[#00A8E8] hover:bg-[#38BDF8] active:scale-95 text-[#06142E] inline-flex items-center justify-center shadow-sm transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ADDITIONAL SERVICES & DETAILING */
        <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 overflow-hidden shadow-lg shadow-black/25">
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#0066CC] to-[#0052A3] border-b border-[#00A8E8]/30 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100] text-[#06142E] px-3 py-0.5 text-xs font-black tracking-wide">
              <Wrench className="w-3.5 h-3.5" />
              ADDITIONAL SERVICES
            </span>
            <p className="text-xs font-semibold text-blue-100">
              Add to any vehicle wash or book on its own
            </p>
          </div>

          <div className="divide-y divide-white/10">
            {currentCategory.groups[0].items.map((rawItem) => {
              const item = allServicesMap[rawItem.id] ?? rawItem;
              const qty = quantities[item.id] ?? 0;
              const isRecentlyAdded = lastAddedId === item.id;

              return (
                <div
                  key={item.id}
                  className={`px-3.5 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                    qty > 0 ? 'bg-[#0066CC]/25' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm sm:text-[15px] text-white">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="inline-flex items-center rounded-full bg-[#FFD100]/20 border border-[#FFD100]/50 px-2 py-0.5 text-[10px] font-extrabold text-[#FFD100]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-base font-extrabold text-[#FFD100] tabular-nums">
                        {formatRand(item.price)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#93C5FD] tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#00A8E8]" />
                        {formatDuration(item.durationMins)}
                      </span>
                    </div>
                  </div>

                  <div className="relative flex items-center gap-1.5 shrink-0">
                    {isRecentlyAdded && (
                      <span
                        key={`${item.id}-${lastAddedKey}`}
                        className="animate-pop-badge pointer-events-none absolute -top-5 right-1 rounded-full bg-[#FFD100] text-[#06142E] px-2 py-0.5 text-[10px] font-extrabold"
                      >
                        +1
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      disabled={qty === 0}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-all ${
                        qty > 0
                          ? 'bg-[#06142E] border-[#00A8E8]/60 text-white hover:bg-[#0066CC] cursor-pointer'
                          : 'bg-[#06142E]/40 border-white/10 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      className={`w-7 text-center text-sm font-extrabold tabular-nums ${
                        qty > 0 ? 'text-[#FFD100]' : 'text-slate-400'
                      }`}
                    >
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-9 h-9 rounded-xl bg-[#00A8E8] hover:bg-[#38BDF8] active:scale-95 text-[#06142E] inline-flex items-center justify-center shadow-xs transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
