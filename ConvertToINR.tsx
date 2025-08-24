"use client";

import Link from 'next/link';

const currencyPairs = [
  { from: 'USD', to: 'INR', fromFlag: '🇺🇸', toFlag: '🇮🇳', href: '/currency-converter/usd-to-inr' },
  { from: 'EUR', to: 'INR', fromFlag: '🇪🇺', toFlag: '🇮🇳', href: '/currency-converter/eur-to-inr' },
  { from: 'GBP', to: 'INR', fromFlag: '🇬🇧', toFlag: '🇮🇳', href: '/currency-converter/gbp-to-inr' },
  { from: 'CAD', to: 'INR', fromFlag: '🇨🇦', toFlag: '🇮🇳', href: '/currency-converter/cad-to-inr' },
  { from: 'AUD', to: 'INR', fromFlag: '🇦🇺', toFlag: '🇮🇳', href: '/currency-converter/aud-to-inr' },
  { from: 'SGD', to: 'INR', fromFlag: '🇸🇬', toFlag: '🇮🇳', href: '/currency-converter/sgd-to-inr' },
  { from: 'AED', to: 'INR', fromFlag: '🇦🇪', toFlag: '🇮🇳', href: '/currency-converter/aed-to-inr' },
  { from: 'JPY', to: 'INR', fromFlag: '🇯🇵', toFlag: '🇮🇳', href: '/currency-converter/jpy-to-inr' },
  { from: 'NZD', to: 'INR', fromFlag: '🇳🇿', toFlag: '🇮🇳', href: '/currency-converter/nzd-to-inr' },
  { from: 'KWD', to: 'INR', fromFlag: '🇰🇼', toFlag: '🇮🇳', href: '/currency-converter/kwd-to-inr' },
];

export default function ConvertToINR() {
  return (
    <div className="max-w-[900px] mx-auto bg-white rounded-lg p-6 sm:p-16 md:p-20 border border-[rgba(0,0,0,0.1)]">
      {/* Category Header */}
      <div className="text-center mb-8 sm:mb-15">
        <h3 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#1a1a1a] mb-2 sm:mb-3 uppercase tracking-[-1px] sm:tracking-[-2px] leading-tight">
          Convert to Indian Rupee
        </h3>
        <p className="text-base sm:text-xl font-medium text-[#666] tracking-[-0.3px] sm:tracking-[-0.5px]">
          Real-time exchange rates for INR
        </p>
      </div>

      {/* Currency Links Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {currencyPairs.map((pair) => (
          <Link
            key={pair.from}
            href={pair.href}
            className="group flex items-center gap-3 sm:gap-5 p-4 sm:p-6 md:p-8 bg-gradient-to-br from-[#f8f9fa] to-[#f3f4f6] rounded-[16px] sm:rounded-[20px] text-decoration-none transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] border-2 border-transparent hover:transform hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_12px_32px_rgba(74,144,255,0.25)] hover:border-[#4A90FF] relative overflow-hidden active:scale-[0.98]"
          >
            {/* Hover Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#4A90FF] to-[#357FFF] opacity-0 group-hover:opacity-[0.08] transition-opacity duration-300" />
            
            {/* Currency Flags */}
            <div className="flex items-center gap-2 sm:gap-4 relative z-10">
              <span className="text-2xl sm:text-4xl leading-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
                {pair.fromFlag}
              </span>
              <span className="text-lg sm:text-2xl font-light text-[#999] transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
              <span className="text-2xl sm:text-4xl leading-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
                {pair.toFlag}
              </span>
            </div>

            {/* Currency Pair Text */}
            <span className="text-sm sm:text-lg font-bold text-[#1a1a1a] whitespace-nowrap flex-1 relative z-10 transition-colors duration-300 group-hover:text-[#357FFF] tracking-[-0.3px] sm:tracking-[-0.5px]">
              {pair.from} to {pair.to}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
} 