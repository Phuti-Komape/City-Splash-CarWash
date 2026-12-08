import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
} from 'lucide-react';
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
  selectedDate: string;
  selectedStartTime: string;
  streetAddress: string;
  complexName: string;
  suburb: string;
  gpsCoords: GpsCoords | null;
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
  selectedDate,
  selectedStartTime,
  streetAddress,
  complexName,
  suburb,
  gpsCoords,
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
    () => getNext14DaysAvailability(totalDurationMins, bookings, blockedSlots),
    [totalDurationMins, bookings, blockedSlots]
  );

  const daySlots = useMemo(
    () => computeDayTimeSlots(selectedDate, totalDurationMins, bookings, blockedSlots),
    [selectedDate, totalDurationMins, bookings, blockedSlots]
  );

  const availableSlotsCount = daySlots.filter((s) => s.available).length;
  const nextAvailableDay = days.find(
    (d) => d.dateKey !== selectedDate && d.availableCount > 0
  );

  const handleLocateMe = () => {
    setGeoError(null);
    if (!('geolocation' in navigator)) {
      setGeoError(
        'GPS location is not supported on this browser. Please enter your street address below.'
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
            'Location permission was denied. You can still enter your street address and suburb manually.'
          );
        } else {
          setGeoError(
            'Could not capture GPS coordinates right now. Please type your street address and suburb.'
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
    if (!streetAddress.trim() || !suburb.trim()) {
      setValidationError(
        'Please enter both your Street Address and Suburb so our mobile team can dispatch to you.'
      );
      return;
    }
    setValidationError(null);
    onContinue();
  };

  return (
    <section className="space-y-5 animate-slide-up">
      {/* Date Selector Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#0066CC]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              Choose Date
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Estimated job time: ~{formatDuration(Math.max(30, totalDurationMins))}
          </span>
        </div>

        {/* Horizontal 14-day picker */}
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
                    ? 'bg-[#0066CC] text-white border-[#0052A3] shadow-sm'
                    : day.status === 'full'
                    ? 'bg-slate-50 text-slate-400 border-slate-200'
                    : 'bg-white text-[#0F172A] border-slate-200 hover:bg-[#E6F2FF] hover:border-[#93C5FD]'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase ${
                    isSelected ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {day.isToday ? 'Today' : day.weekdayShort}
                </span>
                <span className="text-lg font-extrabold leading-none tabular-nums">
                  {day.dayNumber}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    isSelected ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {day.monthShort}
                </span>
                {/* Availability indicator dot */}
                <span
                  className={`w-2 h-2 rounded-full mt-0.5 ${
                    day.status === 'full'
                      ? 'bg-red-400'
                      : day.status === 'limited'
                      ? 'bg-[#FACC15]'
                      : isSelected
                      ? 'bg-emerald-300'
                      : 'bg-emerald-500'
                  }`}
                  title={`${day.availableCount} slots open`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Open
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FACC15]" /> Limited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-400" /> Full / Blocked
          </span>
        </div>
      </div>

      {/* Smart Time-Slot Picker Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#0066CC]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                Available Arrival Slots — {formatDisplayDate(selectedDate)}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes 30-minute mobile travel buffer between jobs • Closes at 18:00
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-[#E6F2FF] text-[#0052A3] px-2.5 py-1 text-xs font-bold tabular-nums">
            {availableSlotsCount} open
          </span>
        </div>

        {availableSlotsCount === 0 ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center space-y-2.5">
            <div className="space-y-1">
              <p className="text-sm font-bold text-amber-950">
                No slots left on {formatDisplayDate(selectedDate)} for a{' '}
                {formatDuration(Math.max(30, totalDurationMins))} job.
              </p>
              <p className="text-xs text-amber-800">
                Existing bookings (with 30-min travel buffer) fill this day. Pick another
                date with a green availability dot.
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-extrabold shadow-xs cursor-pointer"
              >
                <span>
                  Jump to {formatDisplayDate(nextAvailableDay.dateKey)} (
                  {nextAvailableDay.availableCount} open)
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : null}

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
                    ? 'bg-[#0066CC] text-white border-[#0052A3] shadow-sm ring-2 ring-[#0066CC]/25 cursor-pointer'
                    : slot.available
                    ? 'bg-white text-[#0F172A] border-slate-200 hover:bg-[#E6F2FF] hover:border-[#0066CC] cursor-pointer'
                    : 'bg-slate-100/90 text-slate-400 border-slate-200 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-extrabold tabular-nums">
                    {slot.startTime}
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-[#FACC15]" />}
                </div>
                <p
                  className={`text-[11px] font-medium mt-0.5 truncate tabular-nums ${
                    isSelected
                      ? 'text-blue-100'
                      : slot.available
                      ? 'text-slate-500'
                      : 'text-slate-400'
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

      {/* Service Address & Mobile Dispatch GPS Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0066CC]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                Service Address (Mobile Dispatch)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Where should the City Splash mobile unit come to?
            </p>
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0F172A] text-xs font-extrabold shadow-2xs transition-colors cursor-pointer shrink-0 disabled:opacity-70"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>
              {locating ? 'Getting GPS Pin...' : '📍 Use My Current GPS Location'}
            </span>
          </button>
        </div>

        {geoError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            {geoError}
          </div>
        )}

        {gpsCoords && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                GPS Pin captured ({gpsCoords.lat}, {gpsCoords.lng})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={buildGoogleMapsLink('', gpsCoords)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#0066CC] hover:underline"
              >
                <span>Preview Google Maps Pin</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => onChangeGpsCoords(null)}
                className="font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label
              htmlFor="street-address"
              className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
            >
              Street Address <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="street-address"
              type="text"
              value={streetAddress}
              onChange={(e) => {
                onChangeAddress({ streetAddress: e.target.value });
                setValidationError(null);
              }}
              placeholder="e.g., 14 Jacaranda Drive"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            />
          </div>

          <div>
            <label
              htmlFor="complex-name"
              className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
            >
              Complex / Estate / Unit Name
            </label>
            <input
              id="complex-name"
              type="text"
              value={complexName}
              onChange={(e) => onChangeAddress({ complexName: e.target.value })}
              placeholder="e.g., Unit 8, Palm View Estate"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            />
          </div>

          <div>
            <label
              htmlFor="suburb-name"
              className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1"
            >
              Suburb / Town <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="suburb-name"
              type="text"
              value={suburb}
              onChange={(e) => {
                onChangeAddress({ suburb: e.target.value });
                setValidationError(null);
              }}
              placeholder="e.g., Riverside, West Acres, Steiltes"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            />
          </div>
        </div>
      </div>

      {validationError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-[#DC2626]">
          {validationError}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Services</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
        >
          <span>Continue to Details</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
