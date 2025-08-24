"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useExchangeRates } from "../../hooks/useExchangeRates";
import { formatNumberWithCommas } from "../../utils/formatters";


interface FeeCalculatorProps {
  canBeRedirected?: boolean;
  ssrRates?: Rates;
}

interface Currency {
  code: string;
  flag: string;
  name: string;
}

type CurrencyCode = 'USD' | 'EUR' | 'CAD' | 'GBP' | 'AUD' | 'SGD' | 'NZD' | 'JPY' | 'KWD' | 'AED';
type Rates = Record<CurrencyCode, number>;

const DEFAULT_RATES: Rates = {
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


export default function FeeCalculator({ canBeRedirected = true, ssrRates }: FeeCalculatorProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data: rates = DEFAULT_RATES, isLoading } = useExchangeRates({
    enabled: !ssrRates, // don't fetch if SSR data is already available
  });

  const finalRates = {
    ...DEFAULT_RATES,
    ...(ssrRates || rates),
  };
  const [isFeeCalculatorVisible, setIsFeeCalculatorVisible] = useState<boolean>(true);
  const [amount, setAmount] = useState<number>(() => {
    const amountParam = searchParams?.get("amount");
    return amountParam ? parseFloat(amountParam) : 10000;
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>({
    code: "USD",
    flag: "us",
    name: "USD",
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const feePercentage = 0.005;
  const bankMargin = 0.03; // 3% bank FX margin
  const bankFixedFee = 25; // $25 SWIFT fee

  // Add effect to sync with URL amount parameter
  useEffect(() => {
    const amountParam = searchParams?.get("amount");
    if (amountParam) {
      setAmount(parseFloat(amountParam));
    }

    // Check for currency in URL path
    const match = pathname.match(/\/([a-z]{3})-to-inr/i);
    if (match) {
      const currencyCode = match[1].toUpperCase() as CurrencyCode;
      const currency = currencies.find((c) => c.code === currencyCode);
      if (currency) {
        setSelectedCurrency(currency);
      }
    }
  }, [searchParams, pathname]);

  const currencies: Currency[] = [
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Removed IntersectionObserver and auto-focus to prevent flickering

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove currency symbols and formatting, then extract only numbers
    let value = e.target.value;
    
    // Remove currency symbols (including Arabic symbols for AED)
    const symbols = {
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
    const currencySymbols = Object.values(symbols);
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
      setAmount(newAmount);
      // Update URL with new amount without scrolling
      const params = new URLSearchParams(searchParams?.toString() || "");
      params.set("amount", newAmount.toString());
      // window.location.replace(`${pathname}?${params.toString()}`)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  };

  const handleCurrencySelect = (currency: Currency) => {
    setSelectedCurrency(currency);
    if (canBeRedirected) {
      const newUrl = `/currency-converter/${currency.code.toLowerCase()}-to-inr?amount=${amount}`;
      // window.location.replace(newUrl,)
      router.replace(newUrl, { scroll: false });
    }
  };

  const getCurrencySymbol = (currencyCode: string) => {
    const symbols: { [key: string]: string } = {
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
    return symbols[currencyCode] || currencyCode;
  };

  const calculateAmounts = () => {
    const baseAmount = amount || 0;
    const rate = finalRates[selectedCurrency.code as CurrencyCode] || 0;
    const convertedAmount = baseAmount * (1 / rate);
    const fees = convertedAmount * feePercentage;

    // Calculate bank amount
    const bankConvertedAmount = baseAmount * (1 / rate) * (1 - bankMargin);
    const bankFees = bankFixedFee * (1 / rate); // Convert $25 to INR
    const bankFinalAmount = bankConvertedAmount - bankFees;

    // Calculate final amounts
    const finalAmount = convertedAmount - fees;
    const savings = bankFinalAmount - finalAmount;

    return {
      convertedAmount: convertedAmount.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      }),
      fees: fees.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      }),
      finalAmount: finalAmount.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      }),
      savings: Math.abs(savings).toLocaleString("en-IN", {
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }),
      currentRate: rate ? (1 / rate).toFixed(2) : "0.00",
    };
  };

  const { convertedAmount, fees, finalAmount, savings, currentRate } =
    calculateAmounts();

  return (
    <>
      <style jsx>{`
        .card {
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #d8e0ff 45%,
            #ffd6f3 100%
          );
          border-radius: 12px;
          padding: 20px 16px;
          width: 100%;
          min-width: 280px;
          max-width: 600px;
        }

        @media (min-width: 640px) {
          .card {
            padding: 40px 32px;
          }
        }

        .section {
          margin: 16px 0;
        }

        @media (min-width: 640px) {
          .section {
            margin: 20px 0;
          }
        }

        .label {
          color: #666;
          fontfamily: "Geist, sans-serif";
          font-size: 13px;
          margin-bottom: 6px;
        }

        @media (min-width: 640px) {
          .label {
            font-size: 14px;
          }
        }

        .Textlabel {
          color: #666;
          fontfamily: "Geist, sans-serif";
          font-size: 13px;
          margin-bottom: 8px;
        }

        @media (min-width: 640px) {
          .Textlabel {
            font-size: 14px;
          }
        }

        .amount-input {
          display: flex;
          align-items: center;
          fontfamily: "Inter, sans-serif" !important;
          font-size: 16px;
          font-weight: 550;
        }

        @media (min-width: 640px) {
          .amount-input {
            font-size: 20px;
          }
        }

        .input {
          border: none;
          fontfamily: "Inter, sans-serif" !important;
          font-size: 16px;
          font-weight: 550;
          letterspacing: "-0.01em";
          width: 70%;
          min-width: 80px;
          max-width: 300px;
          outline: none;
        }

        .input:focus {
          outline: none;
          box-shadow: none;
        }

        @media (min-width: 640px) {
          .input {
            font-size: 20px;
            min-width: 100px;
          }
        }

        .currency-symbol {
          margin-right: 4px;
        }

        .currency {
          display: flex;
          fontfamily: "Inter, sans-serif";
          align-items: center;
          margin-left: auto;
          font-size: 18px;
          font-weight: 600;
        }

        .flag-icon {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          object-fit: cover;
          margin-right: 8px;
          overflow: hidden;
        }

        .rate-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin: 16px 0;
          padding: 0px 4px;
          color: #666;
          flex-wrap: wrap;
        }

        @media (min-width: 640px) {
          .rate-row {
            gap: 8px;
            margin: 24px 0;
          }
        }

        .rate-info {
          display: flex;
          fontfamily: "Inter, sans-serif";
          align-items: center;
          gap: 8px;
          color: #333;
          margin-right: auto;
        }

        .rate-value {
          font-size: 14px;
          font-weight: 500;
        }

        .rate-badge {
          background: #5b8bed;
          fontfamily: "Inter, sans-serif";
          color: #ffffff;
          font-weight: 500;
          padding: 6px 8px;
          border-radius: 20px;
          font-size: 10px;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
        }

        @media (min-width: 640px) {
          .rate-badge {
            padding: 8px 8px;
            font-size: 11px;
          }
        }

        .calculation-row {
          display: flex;
          align-items: center;
          padding: 0px 4px;
          gap: 6px;
          margin: 16px 0;
          color: #666;
        }

        @media (min-width: 640px) {
          .calculation-row {
            gap: 8px;
            margin: 24px 0;
          }
        }

        .calculation-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-grow: 1;
        }

        .amount {
          font-weight: 500;
          color: #191b1f;
          fontfamily: "Inter, sans-serif";
          text-align: left;
          font-size: 13px;
        }

        @media (min-width: 640px) {
          .amount {
            font-size: 14px;
          }
        }

        .final-amount {
          font-weight: 600;
          color: #191b1f;
          fontfamily: "Inter, sans-serif";
        }

        .savings-note {
          color: #128807;
          margin-top: 16px;
          font-weight: 400;
          font-size: 12px;
          fontfamily: "Inter, sans-serif";
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        @media (min-width: 640px) {
          .savings-note {
            margin-top: 24px;
            font-size: 13px;
          }
        }

        .savings-note img {
          vertical-align: middle;
        }

        .savings-text {
          text-align: left;
        }

        @media (max-width: 420px) {
          .savings-note img {
            margin-bottom: 14px !important;
          }
        }

        .amount-box {
          background: white;
          border-radius: 8px;
          padding: 12px 24px;
        }

        .operation-circle {
          width: 24px;
          height: 24px;
          background: #e0e0e0;
          fontfamily: "Inter, sans-serif";
          font-size: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #191b1f;
          font-weight: 400;
        }

        .header-box {
          background: white;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .header-box .label {
          margin-bottom: 0;
        }

        .label-stack {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .label-small {
          font-size: 12px;
          color: #666;
        }

        .divider {
          height: 1.5px;
          background-color: #d3d7df;
          margin: 24px 0;
          padding: 0px 6px;
        }

        .currency-dropdown {
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .currency-dropdown-content {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          z-index: 9999;
          max-height: 300px;
          overflow-y: auto;
          width: 180px;
          border: 1px solid #e0e0e0;
        }

        @media (min-width: 640px) {
          .currency-dropdown-content {
            width: 200px;
          }
        }

        .currency-option {
          display: flex;
          align-items: center;
          padding: 10px 12px;
          gap: 12px;
          cursor: pointer;
          transition: background-color 0.2s;
          height: 48px;
          box-sizing: border-box;
        }

        @media (min-width: 640px) {
          .currency-option {
            padding: 12px 16px;
            height: 56px;
          }
        }

        .currency-option:hover {
          background-color: #f8f9fa;
        }

        .currency-option img {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          object-fit: cover;
        }

        @media (min-width: 640px) {
          .currency-option img {
            width: 28px;
            height: 28px;
          }
        }

        .currency-option span {
          font-size: 14px;
          color: #191b1f;
          font-family: "Inter", sans-serif;
        }

        .currency-option .currency-code {
          margin-left: auto;
          color: #666;
          font-weight: 500;
        }

        .currency-option .currency-name {
          color: #666;
          font-size: 13px;
        }
      `}</style>

      <div className="card" id='fee-calculator'>
        <div className="section">
          <div className="amount-box">
            <div className="label">Client sends</div>
            <div className="amount-input">
              <span className="currency-symbol">
                {getCurrencySymbol(selectedCurrency.code)}
              </span>
              <input
                className="input"
                type="text"
                value={formatNumberWithCommas(amount)}
                onChange={handleAmountChange}
                ref={inputRef}
              />
              <div
                className="currency currency-dropdown"
                ref={dropdownRef}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <Image
                  src={
                    selectedCurrency.code === "USD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newUSD.svg"
                      : selectedCurrency.code === "GBP"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newGBP.svg"
                      : selectedCurrency.code === "EUR"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newEUR.svg"
                      : selectedCurrency.code === "CAD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newCAD.svg"
                      : selectedCurrency.code === "SGD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newSGD.svg"
                      : selectedCurrency.code === "AUD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAUD.svg"
                      : selectedCurrency.code === "NZD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newNZD.svg"
                      : selectedCurrency.code === "JPY"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newJPY.svg"
                      : selectedCurrency.code === "KWD"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newKWD.svg"
                      : selectedCurrency.code === "AED"
                      ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAED.svg"
                      : `https://flagcdn.com/w40/${selectedCurrency.flag}.png`
                  }
                  alt={`${selectedCurrency.code} flag`}
                  width={28}
                  height={28}
                  className="rounded-full w-7 h-7 object-cover border border-gray-300"
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>
                    {selectedCurrency.code}
                  </span>
                </div>
                <span
                  style={{
                    marginLeft: "4px",
                    transition: "transform 0.2s ease",
                    fontSize: "12px",
                    color: "#666",
                  }}
                >
                  ▼
                </span>
                {isDropdownOpen && (
                  <div className="currency-dropdown-content">
                    {currencies.map((currency) => (
                      <div
                        key={currency.code}
                        className="currency-option"
                        onClick={() => handleCurrencySelect(currency)}
                      >
                        <Image
                          src={
                            currency.code === "USD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newUSD.svg"
                              : currency.code === "GBP"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newGBP.svg"
                              : currency.code === "EUR"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newEUR.svg"
                              : currency.code === "CAD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newCAD.svg"
                              : currency.code === "SGD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newSGD.svg"
                              : currency.code === "AUD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAUD.svg"
                              : currency.code === "NZD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newNZD.svg"
                              : currency.code === "JPY"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newJPY.svg"
                              : currency.code === "KWD"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newKWD.svg"
                              : currency.code === "AED"
                              ? "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAED.svg"
                              : `https://flagcdn.com/w40/${currency.flag}.png`
                          }
                          alt={`${currency.code} flag`}
                          width={28}
                          height={28}
                          className="rounded-full border border-gray-300"
                        />
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                          }}
                        >
                          <span
                            style={{
                              fontWeight: 600,
                            }}
                          >
                            {currency.code}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="rate-row">
          <div className="rate-info">
            <div className="operation-circle">×</div>
            <span className="rate-value">INR {currentRate}</span>
          </div>
          <span className="rate-badge">
            <span
              style={{
                width: "4px",
                height: "4px",
                background: "white",
                borderRadius: "50%",
                display: "inline-block",
              }}
            />
            Live Fx. No markup
          </span>
        </div>

        <div className="divider"></div>

        <div className="calculation-row">
          <div className="operation-circle">=</div>
          <div className="calculation-details">
            <div className="amount">{convertedAmount} INR</div>
            <div className="Textlabel">Converted amount</div>
          </div>
        </div>

        <div className="calculation-row">
          <div className="operation-circle">−</div>
          <div className="calculation-details">
            <div className="amount">{fees} INR</div>
            <div className="label-stack">
              <div className="Textlabel">
                0.5% Transaction fee <br /> (GST inclusive)
              </div>
            </div>
          </div>
        </div>

        <div className="section">
          <div className="amount-box">
            <div className="label">You receive</div>
            <div className="amount-input">
              <span className="currency-symbol">₹</span>
              <div className="input">{finalAmount}</div>
              <div className="currency flex items-center gap-2">
                <Image
                  className="rounded-full w-7 h-7 object-cover border border-gray-300"
                  src="https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
                  alt="INR flag"
                  width={24}
                  height={24}
                />
                INR
              </div>
            </div>
          </div>
        </div>

        <div className="savings-note">
          <Image
            src="https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/fluent_sparkle-16-filled.svg"
            alt="sparkle"
            width={16}
            height={16}
          />
          <div className="savings-text">
            <span>
              You will save ₹{calculateAmounts().savings} with infinity compared
              to banks
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
