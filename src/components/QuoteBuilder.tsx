import React, { useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  BedDouble,
  Building2,
  Car,
  Check,
  Clock,
  Grid2x2,
  Layers,
  Minus,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CUSTOM_PROPERTY_TYPES, SERVICE_CATEGORIES } from '../data/services';
import {
  CustomPropertyType,
  CustomQuoteRequest,
  PriceOverrides,
  ServiceCategoryId,
  ServiceItem,
} from '../types';
import { formatDuration, formatRand } from '../utils/scheduling';
import { WindowSizeVisual } from './BrandAssets';

interface QuoteBuilderProps {
  quantities: Record<string, number>;
  priceOverrides: PriceOverrides;
  customQuote: CustomQuoteRequest | null;
  onUpdateQuantity: (serviceId: string, delta: number) => void;
  onSaveCustomQuote: (quote: CustomQuoteRequest | null) => void;
  lastAddedId: string | null;
  lastAddedKey: number;
}

const CATEGORY_ICONS: Record<ServiceCategoryId, React.ReactNode> = {
  'car-wash': <Car className="w-4 h-4 shrink-0" />,
  'couch-cleaning': <Armchair className="w-4 h-4 shrink-0" />,
  'mattress-cleaning': <BedDouble className="w-4 h-4 shrink-0" />,
  'window-cleaning': <Grid2x2 className="w-4 h-4 shrink-0" />,
  'carpet-cleaning': <Layers className="w-4 h-4 shrink-0" />,
  'custom-quote': <Building2 className="w-4 h-4 shrink-0" />,
};

export const QuoteBuilder: React.FC<QuoteBuilderProps> = ({
  quantities,
  priceOverrides,
  customQuote,
  onUpdateQuantity,
  onSaveCustomQuote,
  lastAddedId,
  lastAddedKey,
}) => {
  const [activeTab, setActiveTab] = useState<ServiceCategoryId>('car-wash');

  // Local draft for custom quote tab
  const [propertyType, setPropertyType] = useState<CustomPropertyType>(
    customQuote?.propertyType ?? 'Residential Deep Cleaning'
  );
  const [sizeOrRooms, setSizeOrRooms] = useState(customQuote?.sizeOrRooms ?? '');
  const [details, setDetails] = useState(customQuote?.details ?? '');

  const currentCategory =
    SERVICE_CATEGORIES.find((c) => c.id === activeTab) ?? SERVICE_CATEGORIES[0];

  const getCategorySelectedCount = (categoryId: ServiceCategoryId): number => {
    if (categoryId === 'custom-quote') {
      return customQuote ? 1 : 0;
    }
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

  const getEffectivePrice = (item: ServiceItem): number => {
    const overridden = priceOverrides[item.id];
    return typeof overridden === 'number' && !item.isQuote ? overridden : item.price;
  };

  const handleApplyCustomQuote = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomQuote({
      propertyType,
      sizeOrRooms: sizeOrRooms.trim() || 'To be assessed on site',
      details: details.trim(),
    });
  };

  return (
    <section className="space-y-4">
      {/* Compact Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0066CC] to-[#0052A3] text-white p-4 sm:p-6 shadow-sm relative overflow-hidden">
        <div
          className="absolute -right-8 -top-10 w-40 h-40 rounded-full bg-white/10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-10 -bottom-12 w-28 h-28 rounded-full bg-[#FACC15]/15 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] text-[#0F172A] px-2.5 py-0.5 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Mobile Quote — Book in 30 Seconds</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
              We come to your home, complex or office.
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Mix &amp; match car wash, couches, mattresses, windows or carpets in one
              appointment — see your exact Rand price before we arrive.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end text-right shrink-0">
            <span className="text-xs font-semibold text-blue-100">Need help?</span>
            <a
              href="tel:0724678475"
              className="text-base font-extrabold text-[#FACC15] hover:underline tabular-nums"
            >
              072 467 8475
            </a>
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Category Tabs (zero horizontal page overflow on 375px) */}
      <div className="-mx-3 sm:mx-0 px-3 sm:px-0">
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Service categories"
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
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0066CC] text-white border-[#0052A3] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-[#E6F2FF] hover:text-[#0052A3] hover:border-[#93C5FD]'
                }`}
              >
                {CATEGORY_ICONS[category.id]}
                <span>{category.shortLabel}</span>
                {count > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                      isActive
                        ? 'bg-[#FACC15] text-[#0F172A]'
                        : 'bg-[#0066CC] text-white'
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

      {/* Category Header Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight">
            {currentCategory.title}
          </h2>
          <span className="text-xs font-semibold text-[#0066CC]">
            Combine across any category
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          {currentCategory.subtitle}
        </p>
      </div>

      {/* Category Body: Standard Priced Items OR Custom Quote Configurator */}
      {activeTab === 'custom-quote' ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-2xs space-y-5">
          <form onSubmit={handleApplyCustomQuote} className="space-y-5">
            <div className="space-y-2.5">
              <label className="block text-sm font-bold text-[#0F172A]">
                1. Select Property / Service Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CUSTOM_PROPERTY_TYPES.map((option) => {
                  const selected = propertyType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPropertyType(option.value)}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E6F2FF] border-[#0066CC] ring-1 ring-[#0066CC]'
                          : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#0F172A]">
                          {option.value}
                        </span>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-[#0066CC] text-white inline-flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="custom-size"
                  className="block text-sm font-bold text-[#0F172A] mb-1.5"
                >
                  2. Approximate Size / Number of Rooms
                </label>
                <input
                  id="custom-size"
                  type="text"
                  value={sizeOrRooms}
                  onChange={(e) => setSizeOrRooms(e.target.value)}
                  placeholder="e.g., 4-bedroom house, 180m² office, 6 carpets"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-details"
                  className="block text-sm font-bold text-[#0F172A] mb-1.5"
                >
                  3. Cleaning Scope / Special Requirements
                </label>
                <input
                  id="custom-details"
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g., Post-renovation dust, grease removal, weekend access"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#E6F2FF] border border-[#BFDBFE] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs sm:text-sm text-[#0052A3]">
                <span className="font-bold">No upfront fee required:</span> Add this
                request to book a site inspection or callback time with City Splash.
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {customQuote && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveCustomQuote(null);
                      setSizeOrRooms('');
                      setDetails('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 bg-white text-xs font-bold text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {customQuote ? 'Update Quote Request' : 'Add Quote Request to Booking'}
                  </span>
                </button>
              </div>
            </div>
          </form>

          {customQuote && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white inline-flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </span>
              <div className="text-xs sm:text-sm text-emerald-950">
                <p className="font-bold">
                  Added to your quote: {customQuote.propertyType} ({customQuote.sizeOrRooms})
                </p>
                <p className="text-emerald-800 mt-0.5">
                  You can add more fixed-price services or tap{' '}
                  <span className="font-bold">Continue to Schedule</span> below to choose
                  your preferred callback / site-visit slot.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {currentCategory.groups.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs"
            >
              {/* Group Header — respects flyer yellow bands & red promo pills */}
              <div
                className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
                  group.highlightYellow
                    ? 'bg-[#FACC15] border-[#EAB308] text-[#0F172A]'
                    : 'bg-slate-50/90 border-slate-200 text-[#0F172A]'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  {group.promoPill && (
                    <span className="inline-flex items-center rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-extrabold text-white tracking-wide shadow-2xs">
                      {group.promoPill}
                    </span>
                  )}
                  <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
                    {group.title}
                  </h3>
                </div>
                {group.subtitle && (
                  <p
                    className={`text-xs font-medium ${
                      group.highlightYellow ? 'text-slate-900/80' : 'text-slate-500'
                    }`}
                  >
                    {group.subtitle}
                  </p>
                )}
              </div>

              {/* Service Rows */}
              <div className="divide-y divide-slate-100">
                {group.items.map((item) => {
                  const qty = quantities[item.id] ?? 0;
                  const effectivePrice = getEffectivePrice(item);
                  const isRecentlyAdded = lastAddedId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`px-3.5 sm:px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                        qty > 0 ? 'bg-[#E6F2FF]/45' : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.windowVisual && (
                          <WindowSizeVisual type={item.windowVisual} />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm sm:text-[15px] text-[#0F172A] leading-snug">
                              {item.name}
                            </span>
                            {item.isQuote && (
                              <span className="inline-flex items-center rounded-full bg-[#FACC15]/30 border border-[#FACC15] px-2 py-0.5 text-[10px] font-bold text-[#854D0E]">
                                Custom Quote
                              </span>
                            )}
                          </div>

                          {item.description && (
                            <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                              {item.description}
                            </p>
                          )}

                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <span className="text-sm sm:text-base font-extrabold text-[#0066CC] tabular-nums">
                              {item.isQuote
                                ? 'Quote on Inspection'
                                : `${item.pricePrefix ?? ''}${formatRand(effectivePrice)}`}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {formatDuration(item.durationMins)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity Stepper with animated +1 feedback */}
                      <div className="relative flex items-center gap-1.5 shrink-0">
                        {isRecentlyAdded && (
                          <span
                            key={`${item.id}-${lastAddedKey}`}
                            className="animate-pop-badge pointer-events-none absolute -top-5 right-1 rounded-full bg-[#0066CC] text-white px-2 py-0.5 text-[10px] font-extrabold shadow-xs"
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
                              ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 active:scale-95 cursor-pointer'
                              : 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'
                          }`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <span
                          className={`w-7 text-center text-sm font-extrabold tabular-nums ${
                            qty > 0 ? 'text-[#0066CC]' : 'text-slate-400'
                          }`}
                          aria-live="polite"
                        >
                          {qty}
                        </span>

                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] active:scale-95 text-white inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Indemnity Notice inside Car Wash section (exact copy from brief & flyer) */}
          {currentCategory.indemnityNotice && (
            <div className="rounded-2xl bg-red-50/90 border border-red-200 p-4 flex items-start gap-3">
              <div className="shrink-0 mt-0.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] text-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide">
                  <AlertTriangle className="w-3 h-3" />
                  INDEMNITY
                </span>
              </div>
              <p className="text-xs sm:text-sm text-red-950 leading-relaxed font-medium">
                {currentCategory.indemnityNotice}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
