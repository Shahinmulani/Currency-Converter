"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useExchangeRates } from "../../hooks/useExchangeRates";

interface Currency {
  code: string;
  flag: string;
  name: string;
}

interface CurrencyConverterProps {
  initialFromCurrency?: string;
  initialAmount?: string;
  onCurrencyChange?: (currency: string) => void;
  onAmountChange?: (amount: string) => void;
  ssrRates?: Rates;
}

type CurrencyCode = 'USD' | 'EUR' | 'CAD' | 'GBP' | 'AUD' | 'SGD' | 'NZD' | 'JPY' | 'KWD' | 'AED';
type Rates = Record<CurrencyCode, number>;

const CURRENCIES: Currency[] = [
  { code: "USD", flag: "us", name: "USD" },
  { code: "GBP", flag: "gb", name: "GBP" },
  { code: "EUR", flag: "eu", name: "EUR" },
  { code: "CAD", flag: "ca", name: "CAD" },
  { code: "SGD", flag: "sg", name: "SGD" },
  { code: "AUD", flag: "au", name: "AUD" },
  { code: "NZD", flag: "nz", name: "NZD" },
  { code: "JPY", flag: "jp", name: "JPY" },
  { code: "KWD", flag: "kw", name: "KWD" },
  { code: "AED", flag: "ae", name: "AED" },
];

const CURRENCY_SYMBOLS: { [key: string]: string } = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  AUD: "A$",
  CAD: "C$",
  SGD: "S$",
  NZD: "NZ$",
  KWD: "KD",
  AED: "د.إ",
};

const DEFAULT_RATES = {
  USD: 0.0115823656,
  EUR: 0.0106688923,
  CAD: 0.0165900707,
  GBP: 0.0089319689,
  AUD: 0.0183755198,
  SGD: 0.0154548542,
  NZD: 0.0201025144,
  JPY: 1.7214481919,
  KWD: 0.0035682199,
  AED: 0.0425434669,
};

export default function CurrencyConverter({
  initialFromCurrency = "USD",
  initialAmount = "10000",
  onCurrencyChange,
  onAmountChange,
  ssrRates,
}: CurrencyConverterProps) {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [amount, setAmount] = useState<number>(() => {
    const parsedAmount = parseFloat(initialAmount);
    return isNaN(parsedAmount) ? 10000 : parsedAmount;
  });

  const { data: fetchedRates, isLoading: isFetching } = useExchangeRates({
    enabled: !ssrRates, // don't fetch if SSR data is already available
  });

  const rates: Rates = {
    ...DEFAULT_RATES,
    ...(ssrRates || fetchedRates),
  };

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(initialFromCurrency as CurrencyCode);
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    setSelectedCurrency(initialFromCurrency as CurrencyCode);
  }, [initialFromCurrency]);

  useEffect(() => {
    const parsedAmount = parseFloat(initialAmount);
    if (!isNaN(parsedAmount)) {
      setAmount(parsedAmount);
      onAmountChange?.(parsedAmount.toString());
    }
  }, [initialAmount]);

  // Removed mobile detection to prevent flickering - using CSS classes instead

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setCurrentTime(
      new Date().toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
        hour12: false,
      })
    );
  }, []);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Remove currency symbols (including Arabic symbols for AED)
    const currencySymbols = Object.values(CURRENCY_SYMBOLS);
    currencySymbols.forEach(symbol => {
      value = value.replace(new RegExp(symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '');
    });
    
    // Remove commas and spaces, then extract only digits and decimal points
    value = value.replace(/[,\s]/g, '').replace(/[^0-9.]/g, '') || "0";
    
    // Ensure only one decimal point
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }
    
    if (value.length <= 12) {
      const newAmount = parseFloat(value);
      if (!isNaN(newAmount)) {
        setAmount(newAmount);
        router.replace(`/currency-converter/${selectedCurrency.toLowerCase()}-to-inr?amount=${newAmount}`, { scroll: false });
        onAmountChange?.(value);
      }
    }
  };

  const formatAmount = (amount: number): string => {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return `${CURRENCY_SYMBOLS[selectedCurrency] || selectedCurrency} 0`;
    }
    return `${CURRENCY_SYMBOLS[selectedCurrency] || selectedCurrency} ${new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
    }).format(amount)}`;
  };

  const calculateInrAmount = (): number => {
    if (!rates[selectedCurrency] || typeof amount !== 'number' || isNaN(amount)) {
      return 0;
    }
    return amount * (1 / rates[selectedCurrency]);
  };

  const convertedAmount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(calculateInrAmount());

  const currentRate = isFetching || !rates[selectedCurrency]
    ? "Loading..."
    : (1 / rates[selectedCurrency]).toFixed(3);

  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency as CurrencyCode);
    setIsDropdownOpen(false);
    const newUrl = `/currency-converter/${currency.toLowerCase()}-to-inr?amount=${amount}`;
    router.replace(newUrl, { scroll: false });
    onCurrencyChange?.(currency);
  };

  const getCurrencyImage = (currency: string) => {
    const currencyImages: { [key: string]: string } = {
      USD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newUSD.svg",
      GBP: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newGBP.svg",
      EUR: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newEUR.svg",
      CAD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newCAD.svg",
      SGD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newSGD.svg",
      AUD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAUD.svg",
      NZD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newNZD.svg",
      JPY: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newJPY.svg",
      KWD: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newKWD.svg",
      AED: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAED.svg",
    };
    return currencyImages[currency] || `https://flagcdn.com/w40/${currency.toLowerCase() === "eur" ? "eu" : currency.substring(0, 2).toLowerCase()}.png`;
  };

  return (
    <div className="w-full p-6 sm:p-10 bg-gradient-to-br from-white via-[#d8e0ff] to-[#ffd6f3] rounded-xl relative mt-8 sm:mt-18">
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full min-w-0">
        <div className="w-full sm:flex-1 bg-white p-3 rounded-lg relative min-w-0">
          <div className="text-sm text-[#505868] mb-2">Amount</div>
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="relative cursor-pointer" onClick={() => setIsDropdownOpen(!isDropdownOpen)} ref={dropdownRef}>
              <div className="flex items-center gap-1.5">
                <Image
                  src={getCurrencyImage(selectedCurrency)}
                  alt={selectedCurrency}
                  width={32}
                  height={32}
                  className="rounded-full aspect-square object-cover w-6 sm:w-8 h-6 sm:h-8 border border-gray-300"
                />
                <span className="text-base sm:text-lg font-semibold">{selectedCurrency}</span>
                <span className="text-black">▼</span>
              </div>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-10 max-h-[168px] overflow-y-auto">
                  {CURRENCIES.map((currency) => (
                    <div
                      key={currency.code}
                      className="flex items-center gap-2 p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCurrencyChange(currency.code);
                      }}
                    >
                      <Image
                        src={getCurrencyImage(currency.code)}
                        alt={currency.code}
                        width={32}
                        height={32}
                        className="rounded-full aspect-square object-cover w-8 h-8 border border-gray-300"
                      />
                      <span>{currency.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <input
              ref={inputRef}
              type="text"
              value={formatAmount(amount)}
              onChange={handleAmountChange}
              className="flex-1 text-right text-base sm:text-lg font-semibold bg-transparent outline-none ml-4 sm:ml-7 min-w-0 truncate"
              aria-label={`Amount in ${selectedCurrency}`}
            />
          </div>
        </div>

        <div className="text-xl sm:text-2xl text-[#191B1F] sm:rotate-0 rotate-90">→</div>

        <div className="w-full sm:flex-1 bg-white p-3 rounded-lg min-w-0">
          <div className="text-sm text-[#505868] mb-2">Converted to</div>
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5">
              <Image
                src="https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
                alt="INR flag"
                width={32}
                height={32}
                className="rounded-full aspect-square object-cover w-6 sm:w-8 h-6 sm:h-8 border border-gray-300"
              />
              <span className="text-base sm:text-lg font-semibold">INR</span>
            </div>
            <div className="text-base sm:text-lg font-semibold min-w-0 truncate">
              {isFetching ? "Loading..." : convertedAmount}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pl-0 sm:pl-2">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="text-lg sm:text-xl font-semibold text-[#191B1F]">
              1 {selectedCurrency} = <span className="text-[#216afb]">{currentRate}</span> INR
            </div>
            <div className="text-xs sm:text-sm text-gray-500 mt-1">
              Mid market rate as of{" "}
              {currentTime || "Loading..."} IST
            </div>
          </div>
          <button
            onClick={() => window.open("https://dashboard.infinityapp.in/auth/signup", "_blank")}
            className="w-full md:w-auto bg-[#216afb] text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-[#4783f9] transition-colors whitespace-nowrap text-sm sm:text-base"
          >
            Receive money
          </button>
        </div>
      </div>
    </div>
  );
}
