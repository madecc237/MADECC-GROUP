import React from 'react';
import companyLogoImg from '../assets/images/krr_company_logo_1787938169262.jpg';
import { useBrand } from '../context/BrandContext';

interface CompanyLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  className?: string;
  variant?: 'full' | 'icon' | 'badge';
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
  variant = 'full'
}) => {
  const { brand } = useBrand();

  const iconSizeClass = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  }[size];

  const titleSizeClass = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl'
  }[size];

  const subtitleSizeClass = {
    sm: 'text-[8px]',
    md: 'text-[9px]',
    lg: 'text-[10px]',
    xl: 'text-xs'
  }[size];

  const activeLogoSrc = brand.logoUrl || companyLogoImg;

  // Split company name into first word and remaining
  const words = (brand.companyName || 'KRR GROUP').split(' ');
  const firstWord = words[0] || 'KRR';
  const remainingWords = words.slice(1).join(' ') || 'GROUP';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div 
        className={`relative overflow-hidden rounded-xl bg-[#0D0F12] border shadow-md shrink-0 flex items-center justify-center ${iconSizeClass}`}
        style={{ borderColor: `${brand.primaryColor}55`, boxShadow: `0 4px 14px ${brand.primaryColor}25` }}
      >
        <img
          src={activeLogoSrc}
          alt={`${brand.companyName} Official Emblem`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-xl transform hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            // Fallback to default asset if custom URL fails to load
            (e.target as HTMLImageElement).src = companyLogoImg;
          }}
        />
      </div>

      {variant !== 'icon' && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-black tracking-tighter text-slate-900 dark:text-white ${titleSizeClass}`}>
              {firstWord}{' '}
              <span style={{ color: brand.primaryColor }}>{remainingWords}</span>
            </span>
          </div>
          {showSubtitle && (
            <span className={`font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mt-0.5 ${subtitleSizeClass}`}>
              {brand.subtitle || `${brand.industryCategory} • ${brand.city}`}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
