import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <div
    className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/25 overflow-hidden animate-pulse"
    aria-label="Loading prices"
  >
    <div className="h-12 bg-[#0052A3]/40 border-b border-white/10" />
    <div className="divide-y divide-white/10">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="px-4 py-4 flex items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <div className="h-4 w-40 bg-white/10 rounded" />
            <div className="h-3 w-28 bg-white/5 rounded" />
          </div>
          <div className="h-6 w-14 bg-[#FFD100]/20 rounded-lg" />
          <div className="h-6 w-14 bg-[#FFD100]/20 rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

export const CardsSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div
    className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse"
    aria-label="Loading packages"
  >
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/25 p-5 space-y-3"
      >
        <div className="h-5 w-32 bg-white/15 rounded" />
        <div className="h-3.5 w-full bg-white/10 rounded" />
        <div className="h-3.5 w-2/3 bg-white/10 rounded" />
        <div className="pt-3 flex items-center justify-between">
          <div className="h-8 w-20 bg-[#FFD100]/25 rounded-xl" />
          <div className="h-9 w-24 bg-[#00A8E8]/25 rounded-xl" />
        </div>
      </div>
    ))}
  </div>
);

export const AdminBookingsSkeleton: React.FC<{ count?: number }> = ({
  count = 4,
}) => (
  <div className="space-y-3.5 animate-pulse" aria-label="Loading bookings">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl bg-[#0B1F42] border border-white/10 p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-36 bg-white/15 rounded" />
          <div className="h-6 w-24 bg-white/10 rounded-full" />
        </div>
        <div className="h-4 w-56 bg-white/10 rounded" />
        <div className="h-12 w-full bg-white/5 rounded-xl" />
      </div>
    ))}
  </div>
);
