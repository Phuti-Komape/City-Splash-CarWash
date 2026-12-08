import React from 'react';
import { WindowVisualType } from '../types';

export const CitySplashLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      {/* Custom SVG emblem inspired by City Splash's real flyers: skyline + roof arch + water splash + mobile van */}
      <svg
        viewBox="0 0 72 64"
        className={compact ? 'w-10 h-9 shrink-0' : 'w-12 h-11 shrink-0'}
        aria-hidden="true"
      >
        {/* City skyline towers */}
        <path
          d="M15 28V15l7-4v15M25 23V8l9-4v18M37 22V12l7 4v10"
          fill="#E6F2FF"
          stroke="#0066CC"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* House roof arch & sweeping splash base */}
        <path
          d="M10 38c0-11 8-20 19-26 9 6 15 11 18 16h-5c-3-4-8-8-13-11-9 5-14 12-14 21 0 11 8 17 22 17h24c-11 2-21 3-30 3-14 0-21-7-21-20z"
          fill="#0066CC"
        />
        {/* Water splash droplets */}
        <path
          d="M21 48c-4-4-5-11-1-16 2 3 1 6 3 8 2-4 5-6 8-6-2 4-1 7 1 10-4 2-7 3-11 4z"
          fill="#38BDF8"
        />
        {/* Mobile cleaning van */}
        <g transform="translate(31, 35)">
          <rect x="0" y="2" width="21" height="12" rx="1.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <path d="M21 5h6.5l3.5 4.5V14H21V5z" fill="#E6F2FF" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M22.5 6.8h4l2.2 2.7h-6.2V6.8z" fill="#38BDF8" />
          {/* Mini couch icon inside van */}
          <rect x="3.5" y="6" width="8" height="4.5" rx="1" fill="#0066CC" opacity="0.25" stroke="#0066CC" strokeWidth="1" />
          <circle cx="16.5" cy="8.2" r="2" fill="#FACC15" stroke="#0F172A" strokeWidth="0.9" />
          {/* Wheels */}
          <circle cx="7" cy="14.5" r="2.6" fill="#0F172A" />
          <circle cx="7" cy="14.5" r="1" fill="#FFFFFF" />
          <circle cx="25.5" cy="14.5" r="2.6" fill="#0F172A" />
          <circle cx="25.5" cy="14.5" r="1" fill="#FFFFFF" />
        </g>
      </svg>

      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`font-extrabold italic tracking-tight text-[#0066CC] whitespace-nowrap ${
              compact ? 'text-base sm:text-xl' : 'text-xl sm:text-2xl'
            }`}
          >
            City Splash
          </span>
          <span className="hidden sm:inline-flex items-center rounded-full bg-[#FACC15] px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
            We Come To You
          </span>
        </div>
        <p className="text-[10px] sm:text-xs font-semibold text-slate-600 truncate">
          We Come To You • Mobile Cleaning
        </p>
      </div>
    </div>
  );
};

export const PaymentMethodBadges: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  return (
    <div className="flex items-center flex-wrap gap-1.5">
      {/* Visa badge */}
      <span
        className={`inline-flex items-center justify-center rounded px-2 py-0.5 text-[11px] font-black italic tracking-tight border ${
          dark
            ? 'bg-white text-[#1A1F71] border-white/30'
            : 'bg-white text-[#1A1F71] border-slate-200 shadow-2xs'
        }`}
        aria-label="Visa accepted"
      >
        VISA
      </span>
      {/* Mastercard badge */}
      <span
        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold border ${
          dark
            ? 'bg-white text-slate-900 border-white/30'
            : 'bg-white text-slate-800 border-slate-200 shadow-2xs'
        }`}
        aria-label="Mastercard accepted"
      >
        <span className="relative inline-flex items-center w-5 h-3">
          <span className="w-3 h-3 rounded-full bg-[#EB001B] inline-block" />
          <span className="w-3 h-3 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
        </span>
        <span>Mastercard</span>
      </span>
      <span
        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold border ${
          dark
            ? 'bg-white/15 text-white border-white/25'
            : 'bg-[#E6F2FF] text-[#0052A3] border-[#BFDBFE]'
        }`}
      >
        Cash
      </span>
      <span
        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold border ${
          dark
            ? 'bg-white/15 text-white border-white/25'
            : 'bg-[#E6F2FF] text-[#0052A3] border-[#BFDBFE]'
        }`}
      >
        Instant EFT
      </span>
    </div>
  );
};

export const WindowSizeVisual: React.FC<{ type: WindowVisualType }> = ({ type }) => {
  switch (type) {
    case 'small-window':
      return (
        <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect
            x="9"
            y="9"
            width="26"
            height="26"
            rx="2"
            fill="#E6F2FF"
            stroke="#0066CC"
            strokeWidth="2.5"
          />
          <rect x="13" y="13" width="18" height="18" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.2" />
          <path d="M16 17l5-2M16 22l9-5" stroke="#93C5FD" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'medium-window':
      return (
        <svg viewBox="0 0 48 44" className="w-11 h-10 shrink-0" aria-hidden="true">
          <rect
            x="5"
            y="6"
            width="38"
            height="32"
            rx="2"
            fill="#FFFFFF"
            stroke="#0066CC"
            strokeWidth="2.2"
          />
          {/* Left 3 stacked panes */}
          <rect x="7" y="8" width="16" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.2" />
          <rect x="7" y="18" width="16" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.2" />
          <rect x="7" y="28" width="16" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.2" />
          {/* Right full pane */}
          <rect x="25" y="8" width="16" height="28" fill="#DBEAFE" stroke="#0066CC" strokeWidth="1.2" />
        </svg>
      );
    case 'large-window':
      return (
        <svg viewBox="0 0 54 44" className="w-12 h-10 shrink-0" aria-hidden="true">
          <rect
            x="3"
            y="6"
            width="48"
            height="32"
            rx="2"
            fill="#FFFFFF"
            stroke="#0066CC"
            strokeWidth="2.2"
          />
          {/* Left column 3 panes */}
          <rect x="5" y="8" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
          <rect x="5" y="18" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
          <rect x="5" y="28" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
          {/* Middle tall pane */}
          <rect x="20" y="8" width="14" height="28" fill="#DBEAFE" stroke="#0066CC" strokeWidth="1.1" />
          {/* Right column 3 panes */}
          <rect x="36" y="8" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
          <rect x="36" y="18" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
          <rect x="36" y="28" width="13" height="8" fill="#E6F2FF" stroke="#0066CC" strokeWidth="1.1" />
        </svg>
      );
    case 'sliding-door':
      return (
        <svg viewBox="0 0 54 44" className="w-12 h-10 shrink-0" aria-hidden="true">
          {/* Bottom track */}
          <line x1="2" y1="39" x2="52" y2="39" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Outer frame */}
          <rect
            x="6"
            y="5"
            width="42"
            height="34"
            fill="#E6F2FF"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Center divider */}
          <line x1="27" y1="5" x2="27" y2="39" stroke="#0F172A" strokeWidth="1.8" />
          {/* Sliding arrows matching flyer */}
          <path d="M21 22h-7m0 0l2.5-2.5M14 22l2.5 2.5" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M33 22h7m0 0l-2.5-2.5M40 22l-2.5 2.5" stroke="#0066CC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
