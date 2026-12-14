import React from 'react';

export const MNWashouseLogo: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      {/* Custom high-contrast automotive emblem: sleek car silhouette + high-pressure water spray + crown spark */}
      <svg
        viewBox="0 0 68 56"
        className={compact ? 'w-10 h-9 shrink-0' : 'w-12 h-11 shrink-0'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mnCyanGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#00A8E8" />
            <stop offset="100%" stopColor="#0066CC" />
          </linearGradient>
        </defs>
        {/* Dark shield ring */}
        <rect
          x="2"
          y="3"
          width="64"
          height="50"
          rx="14"
          fill="#0B1F42"
          stroke="url(#mnCyanGrad)"
          strokeWidth="2.2"
        />
        {/* Dynamic speed / car roof swoosh */}
        <path
          d="M11 33c5-11 16-17 29-17 8 0 14 2.5 18 6.5-5-2-11-3-18-2.5-10 0.7-18 5.2-23 13H11z"
          fill="url(#mnCyanGrad)"
        />
        {/* Bold metallic MN monogram */}
        <text
          x="33"
          y="37"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="20"
          letterSpacing="-0.5"
        >
          MN
        </text>
        {/* Electric yellow shine bar underneath */}
        <rect x="14" y="42" width="40" height="3.2" rx="1.6" fill="#FFD100" />
        {/* Water sparkle stars */}
        <path
          d="M54 11l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4L54 11z"
          fill="#FFD100"
        />
      </svg>

      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`font-black italic tracking-tight text-white whitespace-nowrap ${
              compact ? 'text-base sm:text-xl' : 'text-xl sm:text-2xl'
            }`}
          >
            MN <span className="text-[#00A8E8]">WASHOUSE</span>
          </span>
          <span className="hidden sm:inline-flex items-center rounded-full bg-[#FFD100] px-2 py-0.5 text-[10px] font-extrabold text-[#06142E] tracking-tight whitespace-nowrap">
            Polokwane
          </span>
        </div>
        <p className="text-[10px] sm:text-[11px] font-bold tracking-wide text-[#93C5FD] truncate">
          CLEANER CARS. HAPPIER DRIVERS.
        </p>
      </div>
    </div>
  );
};

export const PaymentMethodBadges: React.FC = () => {
  return (
    <div className="flex items-center flex-wrap gap-1.5">
      <span
        className="inline-flex items-center justify-center rounded px-2 py-0.5 text-[10px] font-black italic tracking-tight bg-white text-[#1A1F71] border border-white/25"
        aria-label="Visa accepted"
      >
        VISA
      </span>
      <span
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-white text-slate-900 border border-white/25"
        aria-label="Mastercard accepted"
      >
        <span className="relative inline-flex items-center w-4 h-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B] inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] -ml-1 inline-block opacity-90" />
        </span>
        <span>Mastercard</span>
      </span>
      <span className="inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold bg-[#00A8E8]/20 text-[#E0F2FE] border border-[#00A8E8]/40">
        Cash
      </span>
      <span className="inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold bg-[#00A8E8]/20 text-[#E0F2FE] border border-[#00A8E8]/40">
        Instant EFT
      </span>
    </div>
  );
};
