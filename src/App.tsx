import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { ConfirmationReceipt } from './components/ConfirmationReceipt';
import { CustomerDetailsStep } from './components/CustomerDetailsStep';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { OwnerAdminDashboard } from './components/OwnerAdminDashboard';
import { QuoteBuilder } from './components/QuoteBuilder';
import { ScheduleLocationStep } from './components/ScheduleLocationStep';
import { StickyCartBar } from './components/StickyCartBar';
import { MN_WASHOUSE_INFO, getAllServices } from './data/services';
import {
  BlockedSlot,
  Booking,
  BookingLineItem,
  BookingStatus,
  GpsCoords,
  PaymentMethod,
  PriceOverrides,
} from './types';
import { computeDayTimeSlots, getTodayDateKey } from './utils/scheduling';
import {
  generateNextBookingRef,
  loadBlockedSlots,
  loadBookings,
  loadPriceOverrides,
  resetAllDemoData,
  saveBlockedSlots,
  saveBookings,
  savePriceOverrides,
} from './utils/storage';

type AppMode = 'customer' | 'admin';
type CustomerStep = 1 | 2 | 3 | 4;

const STEP_LABELS: { step: CustomerStep; label: string }[] = [
  { step: 1, label: 'Services' },
  { step: 2, label: 'Schedule' },
  { step: 3, label: 'Details' },
  { step: 4, label: 'Confirmed' },
];

export function App() {
  const [mode, setMode] = useState<AppMode>('customer');
  const [step, setStep] = useState<CustomerStep>(1);

  // Persisted state shared between Customer View and Owner Admin Demo
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>(() =>
    loadBlockedSlots()
  );
  const [priceOverrides, setPriceOverrides] = useState<PriceOverrides>(() =>
    loadPriceOverrides()
  );

  // Customer Quote Builder State
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isHouseCall, setIsHouseCall] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [lastAddedKey, setLastAddedKey] = useState(0);

  // Step 2: Schedule & Location State
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayDateKey());
  const [selectedStartTime, setSelectedStartTime] = useState('');
  const [selectedEndTime, setSelectedEndTime] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [complexName, setComplexName] = useState('');
  const [suburb, setSuburb] = useState('');
  const [gpsCoords, setGpsCoords] = useState<GpsCoords | null>(null);

  // Step 3: Customer Details State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('card-speedpoint');
  const [waterAndPowerConfirmed, setWaterAndPowerConfirmed] = useState(false);

  // Step 4: Latest created booking
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Sync to localStorage
  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveBlockedSlots(blockedSlots);
  }, [blockedSlots]);

  useEffect(() => {
    savePriceOverrides(priceOverrides);
  }, [priceOverrides]);

  // Derived catalog with live price overrides
  const allServices = useMemo(
    () => getAllServices(priceOverrides),
    [priceOverrides]
  );

  const selectedItems: BookingLineItem[] = useMemo(() => {
    const items: BookingLineItem[] = [];
    for (const service of allServices) {
      const qty = quantities[service.id] ?? 0;
      if (qty > 0) {
        items.push({
          serviceId: service.id,
          name: service.name,
          categoryId: service.categoryId,
          quantity: qty,
          unitPrice: service.price,
          durationMins: service.durationMins,
        });
      }
    }
    return items;
  }, [allServices, quantities]);

  const cartSummary = useMemo(() => {
    const itemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
    const servicesSubtotal = selectedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const houseCallFee =
      isHouseCall && itemCount > 0 ? MN_WASHOUSE_INFO.houseCallFee : 0;
    const totalPrice = servicesSubtotal + houseCallFee;
    const totalDurationMins = selectedItems.reduce(
      (sum, item) => sum + item.durationMins * item.quantity,
      0
    );

    return {
      totalCount: itemCount,
      servicesSubtotal,
      houseCallFee,
      totalPrice,
      totalDurationMins,
    };
  }, [selectedItems, isHouseCall]);

  const fullAddress = useMemo(() => {
    if (!isHouseCall) {
      return MN_WASHOUSE_INFO.washBayAddress;
    }
    return [streetAddress.trim(), complexName.trim(), suburb.trim()]
      .filter(Boolean)
      .join(', ');
  }, [isHouseCall, streetAddress, complexName, suburb]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'Pending').length,
    [bookings]
  );

  // Keep selectedEndTime & slot validity automatically synced
  useEffect(() => {
    if (!selectedStartTime) return;
    const slots = computeDayTimeSlots(
      selectedDate,
      cartSummary.totalDurationMins,
      bookings,
      blockedSlots,
      isHouseCall
    );
    const matching = slots.find(
      (s) => s.startTime === selectedStartTime && s.available
    );
    if (!matching) {
      setSelectedStartTime('');
      setSelectedEndTime('');
    } else if (matching.endTime !== selectedEndTime) {
      setSelectedEndTime(matching.endTime);
    }
  }, [
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    cartSummary.totalDurationMins,
    bookings,
    blockedSlots,
    isHouseCall,
  ]);

  const handleUpdateQuantity = (serviceId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[serviceId] ?? 0;
      const next = Math.max(0, current + delta);
      const updated = { ...prev };
      if (next === 0) {
        delete updated[serviceId];
      } else {
        updated[serviceId] = next;
      }
      return updated;
    });

    if (delta > 0) {
      setLastAddedId(serviceId);
      setLastAddedKey((k) => k + 1);
    }
  };

  const handleClearCart = () => {
    setQuantities({});
    setIsHouseCall(false);
  };

  const goToStep = (nextStep: CustomerStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitBooking = () => {
    const ref = generateNextBookingRef();
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      ref,
      createdAt: new Date().toISOString(),
      date: selectedDate,
      startTime: selectedStartTime,
      endTime: selectedEndTime,
      totalDurationMins: Math.max(30, cartSummary.totalDurationMins),
      items: selectedItems,
      isHouseCall,
      houseCallFee: cartSummary.houseCallFee,
      servicesSubtotal: cartSummary.servicesSubtotal,
      totalPrice: cartSummary.totalPrice,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      streetAddress: isHouseCall ? streetAddress.trim() : 'MN WASHOUSE Wash Bay',
      complexName: isHouseCall ? complexName.trim() : '',
      suburb: isHouseCall ? suburb.trim() : 'Polokwane Central',
      fullAddress,
      gpsCoords: isHouseCall ? gpsCoords ?? undefined : undefined,
      notes: notes.trim(),
      paymentMethod,
      waterAndPowerConfirmed: isHouseCall ? waterAndPowerConfirmed : true,
      status: 'Pending',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setConfirmedBooking(newBooking);
    goToStep(4);
  };

  const handleBookAnother = () => {
    setQuantities({});
    setIsHouseCall(false);
    setSelectedDate(getTodayDateKey());
    setSelectedStartTime('');
    setSelectedEndTime('');
    setNotes('');
    setWaterAndPowerConfirmed(false);
    setConfirmedBooking(null);
    goToStep(1);
  };

  // Owner Admin handlers
  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
  };

  const handleAddBlockedSlot = (slot: Omit<BlockedSlot, 'id' | 'createdAt'>) => {
    const created: BlockedSlot = {
      ...slot,
      id: `blk-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setBlockedSlots((prev) => [created, ...prev]);
  };

  const handleRemoveBlockedSlot = (id: string) => {
    setBlockedSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateServicePrice = (serviceId: string, newPrice: number) => {
    setPriceOverrides((prev) => ({
      ...prev,
      [serviceId]: newPrice,
    }));
  };

  const handleResetPrices = () => {
    setPriceOverrides({});
  };

  const handleResetDemoData = () => {
    const fresh = resetAllDemoData();
    setBookings(fresh.bookings);
    setBlockedSlots(fresh.blockedSlots);
    setPriceOverrides(fresh.priceOverrides);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#06142E] text-white">
      <Header
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        pendingCount={pendingCount}
      />

      <main
        className={`flex-1 w-full mx-auto px-3 sm:px-4 pt-4 sm:pt-6 ${
          mode === 'customer'
            ? step === 1
              ? 'max-w-3xl pb-28'
              : 'max-w-3xl pb-10'
            : 'max-w-5xl pb-10'
        }`}
      >
        {mode === 'customer' ? (
          <div className="space-y-5">
            {/* Step Progress Bar */}
            <nav
              aria-label="Booking progress"
              className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/30 px-3 py-2.5 shadow-sm"
            >
              <ol className="grid grid-cols-4 gap-1 sm:gap-2">
                {STEP_LABELS.map((item) => {
                  const isCurrent = step === item.step;
                  const isDone = step > item.step;
                  const canJumpBack = isDone && step < 4;

                  return (
                    <li key={item.step} className="min-w-0">
                      <button
                        type="button"
                        disabled={!canJumpBack}
                        onClick={() => canJumpBack && goToStep(item.step)}
                        className={`w-full flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-1.5 rounded-xl px-1 sm:px-2.5 py-1.5 text-center sm:text-left transition-colors ${
                          canJumpBack
                            ? 'cursor-pointer hover:bg-white/5'
                            : 'cursor-default'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums ${
                            isDone
                              ? 'bg-emerald-400 text-[#06142E]'
                              : isCurrent
                              ? 'bg-[#FFD100] text-[#06142E]'
                              : 'bg-white/10 text-slate-400'
                          }`}
                        >
                          {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : item.step}
                        </span>
                        <span
                          className={`text-[10px] sm:text-xs font-extrabold leading-tight truncate max-w-full ${
                            isCurrent
                              ? 'text-[#FFD100]'
                              : isDone
                              ? 'text-white'
                              : 'text-slate-400'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {step === 1 && (
              <QuoteBuilder
                quantities={quantities}
                priceOverrides={priceOverrides}
                isHouseCall={isHouseCall}
                onToggleHouseCall={setIsHouseCall}
                onUpdateQuantity={handleUpdateQuantity}
                lastAddedId={lastAddedId}
                lastAddedKey={lastAddedKey}
              />
            )}

            {step === 2 && (
              <ScheduleLocationStep
                totalDurationMins={cartSummary.totalDurationMins}
                bookings={bookings}
                blockedSlots={blockedSlots}
                isHouseCall={isHouseCall}
                selectedDate={selectedDate}
                selectedStartTime={selectedStartTime}
                streetAddress={streetAddress}
                complexName={complexName}
                suburb={suburb}
                gpsCoords={gpsCoords}
                onToggleHouseCall={setIsHouseCall}
                onChangeDate={setSelectedDate}
                onChangeTime={(start, end) => {
                  setSelectedStartTime(start);
                  setSelectedEndTime(end);
                }}
                onChangeAddress={(fields) => {
                  if (fields.streetAddress !== undefined)
                    setStreetAddress(fields.streetAddress);
                  if (fields.complexName !== undefined)
                    setComplexName(fields.complexName);
                  if (fields.suburb !== undefined) setSuburb(fields.suburb);
                }}
                onChangeGpsCoords={setGpsCoords}
                onBack={() => goToStep(1)}
                onContinue={() => goToStep(3)}
              />
            )}

            {step === 3 && (
              <CustomerDetailsStep
                selectedItems={selectedItems}
                isHouseCall={isHouseCall}
                houseCallFee={cartSummary.houseCallFee}
                totalPrice={cartSummary.totalPrice}
                totalDurationMins={cartSummary.totalDurationMins}
                selectedDate={selectedDate}
                selectedStartTime={selectedStartTime}
                selectedEndTime={selectedEndTime}
                fullAddress={fullAddress}
                customerName={customerName}
                customerPhone={customerPhone}
                notes={notes}
                paymentMethod={paymentMethod}
                waterAndPowerConfirmed={waterAndPowerConfirmed}
                onChangeField={(fields) => {
                  if (fields.customerName !== undefined)
                    setCustomerName(fields.customerName);
                  if (fields.customerPhone !== undefined)
                    setCustomerPhone(fields.customerPhone);
                  if (fields.notes !== undefined) setNotes(fields.notes);
                  if (fields.paymentMethod !== undefined)
                    setPaymentMethod(fields.paymentMethod);
                  if (fields.waterAndPowerConfirmed !== undefined)
                    setWaterAndPowerConfirmed(fields.waterAndPowerConfirmed);
                }}
                onBack={() => goToStep(2)}
                onSubmitBooking={handleSubmitBooking}
              />
            )}

            {step === 4 && confirmedBooking && (
              <ConfirmationReceipt
                booking={confirmedBooking}
                onBookAnother={handleBookAnother}
                onOpenAdminDemo={() => {
                  setMode('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </div>
        ) : (
          <OwnerAdminDashboard
            bookings={bookings}
            blockedSlots={blockedSlots}
            priceOverrides={priceOverrides}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onAddBlockedSlot={handleAddBlockedSlot}
            onRemoveBlockedSlot={handleRemoveBlockedSlot}
            onUpdateServicePrice={handleUpdateServicePrice}
            onResetPrices={handleResetPrices}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      {mode === 'customer' && step === 1 && (
        <StickyCartBar
          selectedItems={selectedItems}
          isHouseCall={isHouseCall}
          houseCallFee={cartSummary.houseCallFee}
          totalCount={cartSummary.totalCount}
          totalPrice={cartSummary.totalPrice}
          totalDurationMins={cartSummary.totalDurationMins}
          onUpdateQuantity={handleUpdateQuantity}
          onToggleHouseCall={setIsHouseCall}
          onClearAll={handleClearCart}
          onContinue={() => goToStep(2)}
        />
      )}

      {!(mode === 'customer' && step === 1) && <Footer />}
      {mode === 'customer' && step === 1 && (
        <div className="pb-20">
          <Footer />
        </div>
      )}
    </div>
  );
}

export default App;
