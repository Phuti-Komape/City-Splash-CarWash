import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  Loader2,
  MapPin,
  Navigation,
} from 'lucide-react';
import { MN_WASHOUSE_INFO } from '../data/services';
import { BlockedSlot, Booking, GpsCoords } from '../types';
import {
  buildGoogleMapsLink,
  computeDayTimeSlots,
  formatDisplayDate,
  formatDuration,
  getNext14DaysAvailability,
} from '../utils/scheduling';

interface ScheduleLocationStepProps {
  totalDurationMins: number;
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  isHouseCall: boolean;
  selectedDate: string;
  selectedStartTime: string;
  streetAddress: string;
  complexName: string;
  suburb: string;
  gpsCoords: GpsCoords | null;
  onToggleHouseCall: (enabled: boolean) => void;
  onChangeDate: (date: string) => void;
  onChangeTime: (startTime: string, endTime: string) => void;
  onChangeAddress: (fields: {
    streetAddress?: string;
    complexName?: string;
    suburb?: string;
  }) => void;
  onChangeGpsCoords: (coords: GpsCoords | null) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const ScheduleLocationStep: React.FC<ScheduleLocationStepProps> = ({
  totalDurationMins,
  bookings,
  blockedSlots,
  isHouseCall,
  selectedDate,
  selectedStartTime,
  streetAddress,
  complexName,
  suburb,
  gpsCoords,
  onToggleHouseCall,
  onChangeDate,
  onChangeTime,
  onChangeAddress,
  onChangeGpsCoords,
  onBack,
  onContinue,
}) => {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const days = useMemo(
    () =>
      getNext14DaysAvailability(
        totalDurationMins,
        bookings,
        blockedSlots,
        isHouseCall
      ),
    [totalDurationMins, bookings, blockedSlots, isHouseCall]
  );

  const daySlots = useMemo(
    () =>
      computeDayTimeSlots(
        selectedDate,
        totalDurationMins,
        bookings,
        blockedSlots,
        isHouseCall
      ),
    [selectedDate, totalDurationMins, bookings, blockedSlots, isHouseCall]
  );

  const availableSlotsCount = daySlots.filter((s) => s.available).length;
  const nextAvailableDay = days.find(
    (d) => d.dateKey !== selectedDate && d.availableCount > 0
  );

  const handleLocateMe = () => {
    setGeoError(null);
    if (!('geolocation' in navigator)) {
      setGeoError(
        'GPS location is not supported on this browser. Please enter your Polokwane street address below.'
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const coords: GpsCoords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        onChangeGpsCoords(coords);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            'Location permission was denied. You can still type your Polokwane street address and suburb below.'
          );
        } else {
          setGeoError(
            'Could not capture GPS coordinates right now. Please enter your street address and suburb.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleNext = () => {
    const activeSlot = daySlots.find(
      (s) => s.startTime === selectedStartTime && s.available
    );
    if (!activeSlot) {
      setValidationError('Please select an available time slot to continue.');
      return;
    }
    if (isHouseCall && (!streetAddress.trim() || !suburb.trim())) {
      setValidationError(
        'Please enter both your Street Address and Suburb in Polokwane for your House Call.'
      );
      return;
    }
    setValidationError(null);
    onContinue();
  };

  return (
    <section className="space-y-5 animate-slide-up">
      {/* Service Location Mode: Wash Bay vs +R30 House Call */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#FFD100]" />
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Where Should We Wash Your Vehicle?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onToggleHouseCall(false);
              setValidationError(null);
            }}
            className={`text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
              !isHouseCall
                ? 'bg-[#0066CC]/30 border-[#00A8E8] shadow-sm'
                : 'bg-[#06142E]/70 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-white">
                <Building2 className="w-4 h-4 text-[#00A8E8]" />
                Visit MN WASHOUSE Bay
              </span>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                R0 Extra
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {MN_WASHOUSE_INFO.locationDetail}
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleHouseCall(true);
              setValidationError(null);
            }}
            className={`text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
              isHouseCall
                ? 'bg-[#0066CC]/35 border-[#FFD100] shadow-sm'
                : 'bg-[#06142E]/70 border-white/10 hover:border-[#FFD100]/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-white">
                <Home className="w-4 h-4 text-[#FFD100]" />
                House Call (We Come to You)
              </span>
              <span className="rounded-full bg-[#FFD100] px-2 py-0.5 text-[10px] font-black text-[#06142E]">
                +R{MN_WASHOUSE_INFO.houseCallFee}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Mobile service at your home, office, or any location in Polokwane.
            </p>
          </button>
        </div>

        {!isHouseCall ? (
          <div className="rounded-xl bg-[#06142E]/80 border border-[#00A8E8]/25 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div className="text-slate-200">
              <span className="font-extrabold text-white">Our Location: </span>
              {MN_WASHOUSE_INFO.locationDetail}
            </div>
            <a
              href={buildGoogleMapsLink('Polokwane Town Centre, Limpopo')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#FFD100] hover:underline shrink-0"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="space-y-3.5 pt-2 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p className="text-xs font-semibold text-[#93C5FD]">
                Enter your Polokwane address or drop a GPS pin for our mobile team:
              </p>
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={locating}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs font-extrabold transition-colors cursor-pointer shrink-0 disabled:opacity-70"
              >
                {locating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Navigation className="w-3.5 h-3.5" />
                )}
                <span>
                  {locating ? 'Getting GPS Pin...' : 'Use My Current GPS Location'}
                </span>
              </button>
            </div>

            {geoError && (
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 text-xs font-medium text-amber-200">
                {geoError}
              </div>
            )}

            {gpsCoords && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-200 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    GPS Pin captured ({gpsCoords.lat}, {gpsCoords.lng})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={buildGoogleMapsLink('', gpsCoords)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#FFD100] hover:underline"
                  >
                    <span>Preview Pin</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onChangeGpsCoords(null)}
                    className="font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="street-address"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Street Address <span className="text-[#FFD100]">*</span>
                </label>
                <input
                  id="street-address"
                  type="text"
                  value={streetAddress}
                  onChange={(e) => {
                    onChangeAddress({ streetAddress: e.target.value });
                    setValidationError(null);
                  }}
                  placeholder="e.g., 14 Marshall Street"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="complex-name"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Complex / Estate / Office Park
                </label>
                <input
                  id="complex-name"
                  type="text"
                  value={complexName}
                  onChange={(e) =>
                    onChangeAddress({ complexName: e.target.value })
                  }
                  placeholder="e.g., Bendor Ridge Estate"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="suburb-name"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Suburb (Polokwane) <span className="text-[#FFD100]">*</span>
                </label>
                <input
                  id="suburb-name"
                  type="text"
                  value={suburb}
                  onChange={(e) => {
                    onChangeAddress({ suburb: e.target.value });
                    setValidationError(null);
                  }}
                  placeholder="e.g., Bendor Park, Flora Park, Polokwane Central"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Date Selector Card */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#00A8E8]" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Choose Date
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#93C5FD]">
            Estimated wash time: ~{formatDuration(Math.max(30, totalDurationMins))}
          </span>
        </div>

        <div className="-mx-1 px-1 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {days.map((day) => {
            const isSelected = day.dateKey === selectedDate;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => {
                  onChangeDate(day.dateKey);
                  onChangeTime('', '');
                  setValidationError(null);
                }}
                className={`w-[68px] shrink-0 rounded-xl border py-2.5 px-1.5 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#00A8E8] text-[#06142E] border-[#38BDF8] shadow-sm'
                    : day.status === 'full'
                    ? 'bg-[#06142E]/40 text-slate-500 border-white/10'
                    : 'bg-[#06142E]/80 text-white border-white/15 hover:border-[#00A8E8]'
                }`}
              >
                <span
                  className={`text-[10px] font-extrabold uppercase ${
                    isSelected ? 'text-[#06142E]/80' : 'text-[#93C5FD]'
                  }`}
                >
                  {day.isToday ? 'Today' : day.weekdayShort}
                </span>
                <span className="text-lg font-black leading-none tabular-nums">
                  {day.dayNumber}
                </span>
                <span
                  className={`text-[10px] font-bold ${
                    isSelected ? 'text-[#06142E]/75' : 'text-slate-400'
                  }`}
                >
                  {day.monthShort}
                </span>
                <span
                  className={`w-2 h-2 rounded-full mt-0.5 ${
                    day.status === 'full'
                      ? 'bg-red-400'
                      : day.status === 'limited'
                      ? 'bg-[#FFD100]'
                      : isSelected
                      ? 'bg-[#06142E]'
                      : 'bg-emerald-400'
                  }`}
                  title={`${day.availableCount} slots open`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-300 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Open
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FFD100]" /> Limited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-400" /> Full / Blocked
          </span>
        </div>
      </div>

      {/* Smart Time-Slot Picker Card */}
      <div className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/35 p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#00A8E8]" />
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Available Time Slots — {formatDisplayDate(selectedDate)}
              </h2>
            </div>
            <p className="text-xs text-[#93C5FD] mt-0.5">
              {isHouseCall
                ? 'Includes 30-minute Polokwane travel buffer • Closes at 18:00'
                : 'Fast bay turnaround at our Polokwane Wash Bay • Closes at 18:00'}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-[#00A8E8]/20 border border-[#00A8E8]/40 text-[#FFD100] px-2.5 py-1 text-xs font-extrabold tabular-nums">
            {availableSlotsCount} open
          </span>
        </div>

        {availableSlotsCount === 0 && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-4 text-center space-y-2.5">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#FFD100]">
                No slots left on {formatDisplayDate(selectedDate)} for a{' '}
                {formatDuration(Math.max(30, totalDurationMins))} wash.
              </p>
              <p className="text-xs text-amber-100">
                Select another date with a green availability dot above.
              </p>
            </div>
            {nextAvailableDay && (
              <button
                type="button"
                onClick={() => {
                  onChangeDate(nextAvailableDay.dateKey);
                  onChangeTime('', '');
                  setValidationError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs font-extrabold cursor-pointer"
              >
                <span>
                  Jump to {formatDisplayDate(nextAvailableDay.dateKey)} (
                  {nextAvailableDay.availableCount} open)
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {daySlots.map((slot) => {
            const isSelected = slot.available && selectedStartTime === slot.startTime;
            return (
              <button
                key={slot.startTime}
                type="button"
                disabled={!slot.available}
                onClick={() => {
                  onChangeTime(slot.startTime, slot.endTime);
                  setValidationError(null);
                }}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                  isSelected
                    ? 'bg-[#FFD100] text-[#06142E] border-[#FFD100] shadow-md cursor-pointer'
                    : slot.available
                    ? 'bg-[#06142E]/80 text-white border-white/15 hover:bg-[#0066CC]/35 hover:border-[#00A8E8] cursor-pointer'
                    : 'bg-[#06142E]/35 text-slate-500 border-white/5 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-black tabular-nums">
                    {slot.startTime}
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-[#06142E]" />}
                </div>
                <p
                  className={`text-[11px] font-semibold mt-0.5 truncate tabular-nums ${
                    isSelected
                      ? 'text-[#06142E]/80'
                      : slot.available
                      ? 'text-[#93C5FD]'
                      : 'text-slate-500'
                  }`}
                >
                  {slot.available
                    ? `Ends ~${slot.endTime}`
                    : slot.reason || 'Unavailable'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div className="rounded-xl bg-red-500/15 border border-red-400/50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-200">
          {validationError}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-white/20 bg-[#0B1F42] hover:bg-white/10 text-xs sm:text-sm font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Services</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-xs sm:text-sm font-black shadow-md cursor-pointer"
        >
          <span>Continue to Details</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
