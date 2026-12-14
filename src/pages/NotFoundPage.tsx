import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Home, Sparkles } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-lg mx-auto py-16 text-center space-y-5 animate-slide-up">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD100]/20 border border-[#FFD100]/40 px-3.5 py-1 text-xs font-black text-[#FFD100]">
        <Sparkles className="w-3.5 h-3.5" />
        <span>404 — PAGE NOT FOUND</span>
      </div>

      <h1 className="text-3xl sm:text-4xl font-black italic tracking-tight text-white">
        Looks like you took a wrong turn.
      </h1>

      <p className="text-sm text-slate-300 leading-relaxed">
        The page you&apos;re looking for doesn&apos;t exist on MN WASHOUSE. Head back
        home to view our Polokwane wash prices or book your next clean.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F42] hover:bg-white/10 border border-[#00A8E8]/40 text-sm font-extrabold text-white"
        >
          <Home className="w-4 h-4 text-[#00A8E8]" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/book"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-sm font-black text-[#06142E]"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Book a Wash</span>
        </Link>
      </div>
    </div>
  );
};
