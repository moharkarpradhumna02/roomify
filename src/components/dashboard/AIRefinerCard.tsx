import React, { useState } from 'react';
import { Sparkles, MoveHorizontal } from 'lucide-react';

interface AIRefinerCardProps {
  onTryNow: () => void;
}

export const AIRefinerCard: React.FC<AIRefinerCardProps> = ({ onTryNow }) => {
  const [splitPercent, setSplitPercent] = useState(48);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    setSplitPercent(Math.round(pct));
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-black/5 shadow-xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold">
              New!
            </span>
            <h3 className="font-display font-bold text-sm sm:text-base text-[#181A1F]">
              AI Room Refiner
            </h3>
            <span className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-wider">
              BETA
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-0.5">
            AI-powered room design enhancement
          </p>
        </div>
        <button
          type="button"
          onClick={onTryNow}
          className="px-3.5 py-1.5 rounded-xl border border-black/10 bg-[#F7F8F9] hover:bg-[#98D8BE] text-xs font-semibold text-[#181A1F] transition-colors shrink-0 cursor-pointer"
        >
          Try now
        </button>
      </div>

      {/* Interactive Before / After Comparison Slider */}
      <div
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
          setSplitPercent(Math.round(pct));
        }}
        onPointerMove={handlePointerMove}
        className="relative h-48 sm:h-52 rounded-2xl overflow-hidden border border-black/8 select-none cursor-ew-resize bg-[#EFECE6]"
      >
        {/* AFTER: Styled Warm Roomify Interior SVG */}
        <svg viewBox="0 0 480 220" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="wallAfter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5F3EE" />
              <stop offset="100%" stopColor="#E3E8E4" />
            </linearGradient>
          </defs>
          <rect width="480" height="220" fill="url(#wallAfter)" />
          {/* Floor */}
          <polygon points="0,165 480,165 480,220 0,220" fill="#B88E63" />
          {/* Window */}
          <rect x="330" y="25" width="110" height="115" rx="4" fill="#FFFDF7" stroke="#3F4743" strokeWidth="4" />
          <line x1="385" y1="25" x2="385" y2="140" stroke="#3F4743" strokeWidth="2" />
          {/* Rug */}
          <ellipse cx="220" cy="185" rx="130" ry="22" fill="#D9CEBF" />
          {/* Mint Sofa */}
          <rect x="115" y="120" width="175" height="46" rx="10" fill="#4E5B56" />
          <rect x="125" y="102" width="155" height="26" rx="8" fill="#5E6E67" />
          {/* Cushions */}
          <rect x="135" y="112" width="24" height="18" rx="4" fill="#98D8BE" />
          <rect x="245" y="112" width="24" height="18" rx="4" fill="#EAE6DF" />
          {/* Coffee table */}
          <ellipse cx="205" cy="176" rx="45" ry="10" fill="#F3EFEA" />
          {/* Plant */}
          <rect x="52" y="138" width="26" height="28" rx="4" fill="#D8D6D0" />
          <circle cx="65" cy="118" r="22" fill="#457653" />
          <circle cx="54" cy="126" r="14" fill="#568C65" />
          {/* Art frames */}
          <rect x="145" y="42" width="36" height="44" rx="2" fill="#FFFFFF" stroke="#2B423A" strokeWidth="2" />
          <rect x="192" y="42" width="36" height="44" rx="2" fill="#FFFFFF" stroke="#2B423A" strokeWidth="2" />
          <circle cx="210" cy="64" r="10" fill="#98D8BE" />
        </svg>

        {/* BEFORE: Architectural Wireframe / Raw Shell */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#E5E7EB]"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <svg viewBox="0 0 480 220" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <rect width="480" height="220" fill="#ECEEF1" />
            <line x1="0" y1="165" x2="480" y2="165" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="4 4" />
            <rect x="330" y="25" width="110" height="115" fill="none" stroke="#9CA3AF" strokeWidth="1.5" />
            <rect x="115" y="102" width="175" height="64" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="5 3" />
            <ellipse cx="205" cy="176" rx="45" ry="10" fill="none" stroke="#9CA3AF" strokeWidth="1.5" />
            <rect x="52" y="138" width="26" height="28" fill="none" stroke="#9CA3AF" strokeWidth="1.5" />
            <text x="20" y="34" fill="#6B7280" fontSize="11" fontWeight="600">
              RAW SHELL
            </text>
          </svg>
        </div>

        {/* Labels */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#181A1F]/75 text-white text-[10px] font-semibold inline-flex items-center gap-1 pointer-events-none">
          <Sparkles className="w-3 h-3 text-[#98D8BE]" />
          AI Refined
        </span>

        {/* Divider Line + Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-lg border border-black/10 flex items-center justify-center text-[#181A1F]">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
