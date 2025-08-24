"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useExchangeRates } from "../../hooks/useExchangeRates";

interface CurrencyPair {
  from: string;
  to: string;
  fromImage: string;
  toImage: string;
}

const currencyPairs: CurrencyPair[] = [
  {
    from: "INR",
    to: "USD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newUSD.svg"
  },
  {
    from: "INR",
    to: "EUR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newEUR.svg"
  },
  {
    from: "INR",
    to: "GBP",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newGBP.svg"
  },
  {
    from: "INR",
    to: "AUD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAUD.svg"
  },
  {
    from: "INR",
    to: "CAD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newCAD.svg"
  },
  {
    from: "INR",
    to: "SGD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newSGD.svg"
  },
  {
    from: "INR",
    to: "NZD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newNZD.svg"
  },
  {
    from: "INR",
    to: "JPY",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newJPY.svg"
  },
  {
    from: "INR",
    to: "KWD",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newKWD.svg"
  },
  {
    from: "INR",
    to: "AED",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAED.svg"
  }
];

// Fallback rates if API doesn't return rate
const fallbackRates: Record<string, number> = {
  'INR-USD': 0.012,
  'INR-EUR': 0.011,
  'INR-GBP': 0.009,
  'INR-AUD': 0.018,
  'INR-CAD': 0.016,
  'INR-SGD': 0.015,
  'INR-NZD': 0.020,
  'INR-JPY': 1.72,
  'INR-KWD': 0.0036,
  'INR-AED': 0.043
};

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

interface CommonDenominationReverseProps {
  ssrRates?: Rates;
}

export default function CommonDenominationReverse({ ssrRates }: CommonDenominationReverseProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedPair, setSelectedPair] = useState<CurrencyPair>(currencyPairs[0]);
  
  const { data: rates = DEFAULT_RATES, isLoading } = useExchangeRates({
    enabled: !ssrRates, // don't fetch if SSR data is already available
  });

  const finalRates = {
    ...DEFAULT_RATES,
    ...(ssrRates || rates),
  };

  useEffect(() => {
    // Check for currency in URL path
    const match = pathname.match(/\/([a-z]{3})-to-inr/i);
    if (match) {
      const currencyCode = match[1].toUpperCase() as CurrencyCode;
      const pair = currencyPairs.find(p => p.to === currencyCode);
      if (pair) {
        setSelectedPair(pair);
      }
    }
  }, [pathname]);

  const handleCurrencyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedIndex = parseInt(event.target.value);
    const newPair = currencyPairs[selectedIndex];
    setSelectedPair(newPair);
    
    // Update URL with new currency
    const searchParams = new URLSearchParams(window.location.search);
    const amount = searchParams.get('amount') || '10000';
    router.push(`/currency-converter/${newPair.to.toLowerCase()}-to-inr?amount=${amount}`);
  };

  const currentRate = finalRates[selectedPair.to as CurrencyCode] || 0;

  return (
    <div className="wrapper">
      <div className="converter-container">
        <div className="header">
          <div className="currency-group">
            <div className="flex items-center gap-2">
              <Image
                src={selectedPair.fromImage}
                alt={selectedPair.from}
                width={24}
                height={24}
                className="w-6 h-6 rounded-full border border-gray-300"
              />
              <span className="text-lg font-semibold">{selectedPair.from}</span>
            </div>
          </div>
          <div className="currency-group right">
            <div className="flex items-center gap-2">
              <Image
                src={selectedPair.toImage}
                alt={selectedPair.to}
                width={24}
                height={24}
                className="w-6 h-6 rounded-full border border-gray-300"
              />
              <span className="text-lg font-semibold">{selectedPair.to}</span>
            </div>
          </div>
        </div>

        <div className="rows-container">
          <div className="row">
            <span className="amount">1 {selectedPair.from}</span>
            <span className="amount">{(1 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount">5 {selectedPair.from}</span>
            <span className="amount">{(5 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount">10 {selectedPair.from}</span>
            <span className="amount">{(10 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount">25 {selectedPair.from}</span>
            <span className="amount">{(25 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount">50 {selectedPair.from}</span>
            <span className="amount">{(50 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount">100 {selectedPair.from}</span>
            <span className="amount">
              {(100 * currentRate).toFixed(4)} {selectedPair.to}
            </span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .wrapper {
          height: 100%;
          width: 100%;
          display: flex;
          align-items: stretch;
        }

        .converter-container {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .header {
          display: flex;
          justify-content: space-between;
          padding: 12px 16px;
          background: #d9e5fc;
        }

        .currency-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .currency-group.right {
          margin-left: auto;
        }

        .currency-selector {
          padding: 8px 16px;
          background: #f5f5f5;
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }

        .currency-dropdown {
          width: 100%;
          padding: 8px;
          border: 1px solid #d9e5fc;
          border-radius: 4px;
          background: white;
          font-size: 14px;
          color: #191b1f;
          cursor: pointer;
          outline: none;
        }

        .currency-dropdown:focus {
          border-color: #4a90e2;
        }

        .flag {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          object-fit: cover;
        }

        .currency-text {
          font-size: 14px;
          font-weight: 500;
          color: #191b1f;
        }

        .rows-container {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .row {
          flex: 1;
          display: flex;
          justify-content: space-between;
          padding: 18px 20px;
          align-items: center;
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }

        .amount {
          font-size: 14px;
          color: #191b1f;
          font-weight: 400;
        }

        .row:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}
