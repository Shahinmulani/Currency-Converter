# Currency-Converter

# 💱 CurrencyConverter - Multi-Currency Exchange Rate Platform

A modern, production-ready currency conversion platform built with Next.js 15, React 19, and TypeScript. Convert between 10+ major currencies with real-time exchange rates, fee calculations, and comprehensive price comparisons.

## ✨ Features

### 🔄 Core Currency Conversion
- **Multi-Currency Support**: Convert between USD, EUR, GBP, CAD, AUD, SGD, NZD, JPY, KWD, and AED
- **Real-Time Exchange Rates**: Live currency rates updated every 5 minutes
- **Smart Defaults**: Pre-filled with common conversion amounts (₹10,000)
- **URL-Based Sharing**: Share specific conversions via URL parameters

### 💰 Fee Calculator
- **Transaction Fee Calculation**: 0.5% variable fee structure
- **Bank Margin Analysis**: Compare with traditional 3% bank FX margins
- **SWIFT Fee Comparison**: $25 fixed SWIFT fee calculations
- **Total Cost Breakdown**: Complete transparency in conversion costs

### �� Price Comparison
- **Competitive Analysis**: Compare with major platforms:
  - **INFINITY**: 0.5% fee + Mid-market rates
  - **Traditional Banks**: ~$25 SWIFT + 1.5-3% FX margin
  - **PayPal**: ~4% variable fee + 2.5% FX margin
  - **Payoneer**: ~3% + $30 fixed fee
  - **Wise**: ~2% variable fee + Mid-market rates
- **Cost Savings Calculator**: See how much you save with INFINITY

### �� Specialized Tools
- **Common Denomination Converter**: Convert to standard amounts
- **Reverse Conversion**: INR to foreign currency conversion
- **Convert to INR**: Specialized INR conversion with local formatting

## �� Technology Stack

### Frontend
- **Next.js 15**: Latest version with App Router and SSR
- **React 19**: Modern React with enhanced hooks and performance
- **TypeScript**: Full type safety and better developer experience
- **Tailwind CSS**: Utility-first CSS framework for responsive design

### State Management & Data
- **React Query (TanStack Query)**: Efficient API state management
- **Custom Hooks**: Reusable logic for exchange rates and conversions
- **Zustand**: Lightweight state management for global state

### Performance & SEO
- **Server-Side Rendering (SSR)**: SEO-optimized pages with fast initial load
- **Static Generation**: Pre-built pages for better performance
- **Image Optimization**: Next.js Image component for optimized assets
- **Responsive Design**: Mobile-first approach with Tailwind CSS

## 📁 Project Structure
