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
    from: "USD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newUSD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "EUR",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newEUR.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "GBP",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newGBP.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "AUD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAUD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "CAD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newCAD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "SGD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newSGD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "NZD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newNZD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "JPY",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newJPY.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "KWD",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newKWD.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  },
  {
    from: "AED",
    to: "INR",
    fromImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newAED.svg",
    toImage: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/newINR.svg"
  }
];

const fallbackRates: Record<string, number> = {
  'USD-INR': 83.33,
  'EUR-INR': 90.91,
  'GBP-INR': 111.11,
  'AUD-INR': 55.56,
  'CAD-INR': 62.50,
  'SGD-INR': 66.67,
  'NZD-INR': 50.00,
  'JPY-INR': 0.58,
  'KWD-INR': 277.78,
  'AED-INR': 23.26
};

interface CommonDenominationProps {
  ssrRates?: Record<string, number>;
}

export default function CommonDenomination({ ssrRates }: CommonDenominationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const { data: rates = fallbackRates, isLoading } = useExchangeRates({
    enabled: !ssrRates, // don't fetch if SSR data is already available
  });

  const finalRates = {
    ...fallbackRates,
    ...(ssrRates || rates),
  };

  const [selectedPair, setSelectedPair] = useState<CurrencyPair>(currencyPairs[0]);

  useEffect(() => {
    // Check for currency in URL path
    const match = pathname.match(/\/([a-z]{3})-to-inr/i);
    if (match) {
      const currencyCode = match[1].toUpperCase();
      const pair = currencyPairs.find(p => p.from === currencyCode);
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
    router.push(`/currency-converter/${newPair.from.toLowerCase()}-to-inr?amount=${amount}`);
  };

  const currentRate = finalRates[selectedPair.from] ? 1 / finalRates[selectedPair.from] : 0;

  const handleAmountClick = (amount: number) => {
    router.push(`/currency-converter/${selectedPair.from.toLowerCase()}-to-inr?amount=${amount}`);
  };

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
            <span className="amount clickable" onClick={() => handleAmountClick(1)}>
              1 {selectedPair.from}
            </span>
            <span className="amount">{currentRate.toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount clickable" onClick={() => handleAmountClick(5)}>
              5 {selectedPair.from}
            </span>
            <span className="amount">{(5 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount clickable" onClick={() => handleAmountClick(10)}>
              10 {selectedPair.from}
            </span>
            <span className="amount">{(10 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount clickable" onClick={() => handleAmountClick(25)}>
              25 {selectedPair.from}
            </span>
            <span className="amount">{(25 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount clickable" onClick={() => handleAmountClick(50)}>
              50 {selectedPair.from}
            </span>
            <span className="amount">{(50 * currentRate).toFixed(4)} {selectedPair.to}</span>
          </div>
          <div className="row">
            <span className="amount clickable" onClick={() => handleAmountClick(100)}>
              100 {selectedPair.from}
            </span>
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

        .amount.clickable {
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .amount.clickable:hover {
          color: #4a90e2;
          text-decoration: underline;
        }

        .row:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}
