'use client'

import React, { useState, useEffect } from "react"
import Image from 'next/image'
import { useExchangeRates } from "../../hooks/useExchangeRates";
import { Rates } from "../../../lib/exchangeRates";

interface ComparisonItem {
    name: string
    logo: string
    isCheapest?: boolean
    transferFee: {
        amount: string
        type: string
        percentage?: number
        fixed?: number
    }
    exchangeRate: {
        rate: number
        type: string
        margin?: number
    }
    recipientAmount?: {
        amount: string
        difference: string
        isPositive: boolean
    }
}

const COMPARISON_ITEMS: ComparisonItem[] = [
    {
        name: "INFINITY",
        logo: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/InfinityNameWithLogo.png",
        transferFee: { amount: "0.5%", type: "Variable fee", percentage: 0.005 },
        exchangeRate: { rate: 0, type: "Mid market rate" },
    },
    {
        name: "Bank",
        logo: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/bankLogo.svg",
        transferFee: { amount: "~$25", type: "Fixed SWIFT fee", fixed: 25 },
        exchangeRate: { rate: 0, type: "~1.5-3% FX Margin", margin: 0.03 },
    },
    {
        name: "PayPal",
        logo: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/paypalLogo.svg",
        transferFee: { amount: "~4%", type: "Variable fee", percentage: 0.04 },
        exchangeRate: { rate: 0, type: "~2.5% FX Margin", margin: 0.025 },
    },
    {
        name: "Payoneer",
        logo: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/payoneerLogo.svg",
        transferFee: { amount: "~3% + $30", type: "Fixed+variable fee", percentage: 0.03, fixed: 30 },
        exchangeRate: { rate: 0, type: "Mid market rate" },
    },
    {
        name: "Wise",
        logo: "https://d2pldvnlcmq63z.cloudfront.net/FE-Asset/Bundle%20Asset/MWiseLogo.svg",
        transferFee: { amount: "~2%", type: "Variable fee", percentage: 0.02 },
        exchangeRate: { rate: 0, type: "Mid market rate" },
    },
]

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

const formatCurrency = (amount: number, currency: string = "INR") => 
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
    }).format(amount);

const getDisplayRate = (rate: number, name: string) => 
    name === "Bank" ? rate * 0.97 : name === "PayPal" ? rate * 0.975 : rate;

const getColorClass = (name: string, isPositive: boolean) => 
    name === "INFINITY" ? "text-[#128807]" : isPositive ? "text-[#128807]" : "text-[#ef4444]";

interface PriceComparisonProps {
  initialAmount?: number;
  ssrRates?: Rates;
}

export default function PriceComparison({ initialAmount = 15000, ssrRates }: PriceComparisonProps) {
    const [sendAmount] = useState<number>(initialAmount)
    const { data: rates = DEFAULT_RATES, isLoading } = useExchangeRates({
      enabled: !ssrRates, // don't fetch if SSR data is already available
    });
    
    const finalRates = {
      ...DEFAULT_RATES,
      ...(ssrRates || rates),
    };
    
    const exchangeRate = finalRates.USD ? 1 / finalRates.USD : 86.33;

    const formatExchangeRate = (rate: number, name: string) => (
        <div className="flex flex-col items-center gap-1">
            <div className="flex items-center justify-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${name === "Bank" || name === "PayPal" ? "bg-red-500" : "bg-green-600"}`} />
                <span>{formatCurrency(getDisplayRate(rate, name))}</span>
            </div>
            {name === "INFINITY" && (
                <span className="bg-[#4c7bff] text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-white rounded-full" />
                    Live Fx. Zero markup
                </span>
            )}
        </div>
    );

    const calculateItems = () => {
        const items = COMPARISON_ITEMS.map(item => ({
            ...item,
            exchangeRate: { ...item.exchangeRate, rate: exchangeRate }
        }));

        const calculatedItems = items.map(item => {
            const transferFeeAmount = (item.transferFee.percentage || 0) * sendAmount + (item.transferFee.fixed || 0);
            const effectiveRate = item.exchangeRate.rate * (1 - (item.exchangeRate.margin || 0));
            const recipientAmount = (sendAmount - transferFeeAmount) * effectiveRate;

            return {
                ...item,
                recipientAmount: {
                    amount: formatCurrency(recipientAmount),
                    difference: "0",
                    isPositive: false,
                },
            };
        });

        const wiseAmount = calculatedItems.find(item => item.name === "Wise")!;
        const wiseValue = parseFloat(wiseAmount.recipientAmount!.amount.replace(/[₹,]/g, ""));
        const maxAmount = Math.max(...calculatedItems.map(item => 
            parseFloat(item.recipientAmount!.amount.replace(/[₹,]/g, ""))
        ));

        return calculatedItems.map(item => {
            const currentAmount = parseFloat(item.recipientAmount!.amount.replace(/[₹,]/g, ""));
            const difference = item.name === "INFINITY" 
                ? Math.abs(wiseValue - currentAmount)
                : Math.abs(maxAmount - currentAmount);

            return {
                ...item,
                isCheapest: currentAmount === maxAmount,
                recipientAmount: {
                    ...item.recipientAmount!,
                    difference: formatCurrency(difference),
                    isPositive: item.name === "INFINITY" ? currentAmount === wiseValue : currentAmount === maxAmount,
                },
            };
        });
    };

    const finalItems = calculateItems();

    const getLogoSize = (name: string) => {
        if (name === "INFINITY") return { width: 96, height: 24 };
        return { width: 64, height: 16 };
    };

    return (
        <div className="bg-white p-4 sm:p-8 border-2 border-[#e0e0e0] rounded-lg">
            <div className="rounded-xl overflow-hidden">
                <div className="hidden sm:grid grid-cols-[2.2fr_1.2fr_1.2fr_1.2fr] gap-6 p-5 bg-white font-semibold">
                    <div>Client sends {formatCurrency(sendAmount, "USD")}</div>
                    <div className="text-center pl-0">Transfer fee</div>
                    <div className="text-center pr-5">Exchange rate</div>
                    <div className="text-right pr-5">You get</div>
                </div>

                <div className="flex justify-between sm:hidden px-4 py-3 font-medium text-base">
                    <div>Client sends {formatCurrency(sendAmount, "USD")}</div>
                    <div>You get</div>
                </div>

                {isLoading ? (
                    <div className="text-center p-5">Loading latest exchange rates...</div>
                ) : (
                    finalItems.map((item, index) => (
                        <div key={index} className={`${item.isCheapest ? 'bg-[#f0f7ff]' : 'bg-white'} ${index !== finalItems.length - 1 ? 'border-b border-[#f0f0f0]' : ''}`}>
                            <div className="flex sm:hidden justify-between items-start px-4 py-3">
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <Image 
                                            src={item.logo} 
                                            alt={item.name} 
                                            {...getLogoSize(item.name)}
                                            className={`${item.name === "INFINITY" ? "h-6" : "h-4"} w-auto`} 
                                        />
                                        {item.name === "Bank" && (
                                            <span className="text-xs text-gray-600 ml-1">Bank</span>
                                        )}
                                    </div>
                                    {item.isCheapest && (
                                        <span className="bg-[#128807] text-white px-3 py-1 rounded-full text-xs font-medium w-fit">✓ Cheapest</span>
                                    )}
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className="text-base font-medium">{item.recipientAmount.amount}</div>
                                    <div className={`text-sm ${getColorClass(item.name, item.recipientAmount.isPositive)}`}>
                                        {item.name === "INFINITY" ? "~ " : "▼ "}{item.recipientAmount.difference}
                                    </div>
                                </div>
                            </div>

                            <div className="hidden sm:grid sm:grid-cols-[2.2fr_1.2fr_1.2fr_1.2fr] gap-6 p-6">
                                <div className="flex items-center gap-3">
                                    <Image 
                                        src={item.logo} 
                                        alt={item.name} 
                                        {...getLogoSize(item.name)}
                                        className={`${item.name === "INFINITY" ? "h-8" : "h-6"} w-auto`} 
                                    />
                                    {item.name === "Bank" && (
                                        <span className="text-xs text-gray-600 ml-2">Bank</span>
                                    )}
                                    {item.isCheapest && (
                                        <span className="bg-[#128807] text-white px-3 py-1 rounded-full text-xs font-medium">✓ Cheapest</span>
                                    )}
                                </div>

                                <div className="text-center pl-0">
                                    <div className="text-base">{item.transferFee.amount}</div>
                                    <div className="text-sm text-gray-600 mt-1">{item.transferFee.type}</div>
                                </div>

                                <div className="text-center pr-5">
                                    <div className="text-base">{formatExchangeRate(item.exchangeRate.rate, item.name)}</div>
                                    {item.name !== "INFINITY" && (
                                        <div className="text-sm text-gray-600 mt-1">{item.exchangeRate.type}</div>
                                    )}
                                </div>

                                <div className="text-right pr-5">
                                    <div className="text-base">{item.recipientAmount.amount}</div>
                                    <div className={`text-sm mt-1 flex items-center justify-end gap-1 ${getColorClass(item.name, item.recipientAmount.isPositive)}`}>
                                        {item.name === "INFINITY" && "~ "}{item.recipientAmount.difference}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
} 