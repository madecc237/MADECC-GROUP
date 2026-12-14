import React, { createContext, useContext, useState, useEffect } from 'react';

export type CurrencyCode = 'XAF' | 'USD' | 'NGN' | 'EUR' | 'XOF' | 'GBP' | 'CAD' | 'ZAR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateToXAF: number; // 1 Unit of this currency in XAF
  flag: string;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  XAF: {
    code: 'XAF',
    symbol: 'FCFA',
    name: 'Central African CFA Franc',
    rateToXAF: 1,
    flag: '🇨🇲',
    decimals: 0
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    rateToXAF: 615,
    flag: '🇺🇸',
    decimals: 2
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rateToXAF: 665,
    flag: '🇪🇺',
    decimals: 2
  },
  NGN: {
    code: 'NGN',
    symbol: '₦',
    name: 'Nigerian Naira',
    rateToXAF: 0.41, // 1 NGN = ~0.41 XAF (1 XAF = ~2.44 NGN)
    flag: '🇳🇬',
    decimals: 0
  },
  XOF: {
    code: 'XOF',
    symbol: 'CFA',
    name: 'West African CFA Franc',
    rateToXAF: 1, // Parity with XAF
    flag: '🇨🇮',
    decimals: 0
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    rateToXAF: 785,
    flag: '🇬🇧',
    decimals: 2
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    name: 'Canadian Dollar',
    rateToXAF: 450,
    flag: '🇨🇦',
    decimals: 2
  },
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    rateToXAF: 34,
    flag: '🇿🇦',
    decimals: 2
  }
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  convertFromXAF: (amountInXaf: number, targetCurrency?: CurrencyCode) => number;
  convertToXAF: (amount: number, fromCurrency?: CurrencyCode) => number;
  formatCurrency: (amountInXaf: number, targetCurrency?: CurrencyCode) => string;
  formatAmount: (amount: number, currencyCode?: CurrencyCode) => string;
  currencies: typeof CURRENCIES;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = (localStorage.getItem('krr-currency') || localStorage.getItem('madecc-currency')) as CurrencyCode;
    return saved && CURRENCIES[saved] ? saved : 'XAF';
  });

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem('krr-currency', code);
  };

  const convertFromXAF = (amountInXaf: number, targetCurrency?: CurrencyCode): number => {
    const target = targetCurrency || currency;
    const config = CURRENCIES[target];
    if (!config) return amountInXaf;
    return amountInXaf / config.rateToXAF;
  };

  const convertToXAF = (amount: number, fromCurrency?: CurrencyCode): number => {
    const from = fromCurrency || currency;
    const config = CURRENCIES[from];
    if (!config) return amount;
    return amount * config.rateToXAF;
  };

  const formatCurrency = (amountInXaf: number, targetCurrency?: CurrencyCode): string => {
    const target = targetCurrency || currency;
    const config = CURRENCIES[target];
    const converted = convertFromXAF(amountInXaf, target);
    return formatAmount(converted, target);
  };

  const formatAmount = (amount: number, currencyCode?: CurrencyCode): string => {
    const code = currencyCode || currency;
    const config = CURRENCIES[code] || CURRENCIES.XAF;
    
    const formattedNumber = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    }).format(amount);

    if (code === 'XAF' || code === 'XOF') {
      return `${formattedNumber} ${config.symbol}`;
    }
    return `${config.symbol}${formattedNumber}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        convertFromXAF,
        convertToXAF,
        formatCurrency,
        formatAmount,
        currencies: CURRENCIES,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

const defaultFallbackContext: CurrencyContextType = {
  currency: 'XAF',
  setCurrency: () => {},
  convertFromXAF: (amount) => amount,
  convertToXAF: (amount) => amount,
  formatCurrency: (amount) => `${new Intl.NumberFormat('en-US').format(amount)} FCFA`,
  formatAmount: (amount) => `${new Intl.NumberFormat('en-US').format(amount)} FCFA`,
  currencies: CURRENCIES,
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    return defaultFallbackContext;
  }
  return context;
};

export const CurrencySelector: React.FC<{ className?: string; compact?: boolean }> = ({ className = '', compact = false }) => {
  const { currency, setCurrency, currencies } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262B37] bg-white/80 dark:bg-[#161920]/80 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#F26A36] transition-all shadow-sm"
        title="Change Display Currency"
      >
        <span>{currencies[currency].flag}</span>
        <span>{currency}</span>
        <span className="text-[10px] text-slate-400 font-mono">({currencies[currency].symbol})</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-[#262B37]/50 mb-1">
              Select Currency
            </div>
            {(Object.keys(currencies) as CurrencyCode[]).map((code) => {
              const item = currencies[code];
              const isSelected = code === currency;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setCurrency(code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#F26A36]/10 text-[#F26A36] font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#202531]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{item.flag}</span>
                    <span>{code}</span>
                    {!compact && <span className="text-[10px] text-slate-400 font-normal truncate max-w-[90px]">{item.name}</span>}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{item.symbol}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
