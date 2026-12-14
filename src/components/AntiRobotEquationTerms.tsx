import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertCircle, CheckCircle, Calculator, Lock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBrand } from '../context/BrandContext';

interface AntiRobotEquationTermsProps {
  onValidityChange?: (isValid: boolean, details: { equationPassed: boolean; termsPassed: boolean }) => void;
  className?: string;
  idPrefix?: string;
}

export function isAntiRobotEquationSolved(input: string, expectedSolution: string = '2'): boolean {
  if (!input) return false;
  const clean = input.trim().toLowerCase().replace(/\s+/g, '');
  const exp = expectedSolution.trim().toLowerCase().replace(/\s+/g, '');
  return clean === exp || clean === `x=${exp}` || clean === `+${exp}` || clean === 'two';
}

export const AntiRobotEquationTerms: React.FC<AntiRobotEquationTermsProps> = ({
  onValidityChange,
  className = '',
  idPrefix = 'form'
}) => {
  const { brand } = useBrand();
  const [equationAnswer, setEquationAnswer] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [touched, setTouched] = useState(false);

  const formula = brand.securityEquationFormula || '2x + 8x - 8 = 12';
  const solution = brand.securityEquationSolution || '2';

  const isEquationCorrect = isAntiRobotEquationSolved(equationAnswer, solution);
  const isValid = isEquationCorrect && termsAgreed;

  useEffect(() => {
    if (onValidityChange) {
      onValidityChange(isValid, {
        equationPassed: isEquationCorrect,
        termsPassed: termsAgreed
      });
    }
  }, [isValid, isEquationCorrect, termsAgreed, onValidityChange]);

  return (
    <div className={`p-5 md:p-6 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-2xl space-y-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#262B37] pb-3">
        <div className="flex items-center gap-2">
          <div 
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
          >
            <ShieldCheck size={16} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Anti-Robot Security & Compliance
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              Human identity verification required for {brand.companyName} dispatch
            </p>
          </div>
        </div>

        {isValid ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle size={12} /> Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
            <Lock size={12} /> Pending
          </span>
        )}
      </div>

      {/* Math Anti-Robot Challenge */}
      <div>
        <label 
          htmlFor={`${idPrefix}-equation-answer`}
          className="block text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
        >
          <span style={{ color: brand.primaryColor }} className="mr-1">Human Gate:</span> Solve the algebraic equation for <code className="font-mono px-1 py-0.5 bg-slate-200 dark:bg-[#161920] rounded text-xs" style={{ color: brand.primaryColor }}>x</code>:
        </label>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-[#161920] border border-slate-300 dark:border-[#262B37] px-4 py-2.5 rounded-xl font-mono text-sm text-slate-900 dark:text-white shrink-0 shadow-inner">
            <Calculator size={15} style={{ color: brand.primaryColor }} />
            <span className="font-bold tracking-wider">{formula}</span>
          </div>

          <div className="flex-1 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono">x =</span>
            <input
              id={`${idPrefix}-equation-answer`}
              type="text"
              value={equationAnswer}
              onChange={(e) => {
                setEquationAnswer(e.target.value);
                setTouched(true);
              }}
              onBlur={() => setTouched(true)}
              placeholder="Enter value of x"
              className={`w-full px-4 py-2.5 bg-white dark:bg-[#161920] border ${
                touched && !isEquationCorrect 
                  ? 'border-rose-500 focus:ring-rose-500/20' 
                  : isEquationCorrect 
                  ? 'border-emerald-500 focus:ring-emerald-500/20' 
                  : 'border-slate-300 dark:border-[#262B37]'
              } rounded-xl text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2`}
              required
            />
          </div>
        </div>

        {touched && !isEquationCorrect && (
          <p className="text-[10px] text-rose-500 font-bold flex items-center gap-1 mt-1.5 animate-in fade-in">
            <AlertCircle size={12} /> Hint: 10x - 8 = 12 → 10x = 20 → x = {solution}
          </p>
        )}
        {isEquationCorrect && (
          <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1.5 animate-in fade-in">
            <CheckCircle size={12} /> Equation solved correctly (x = {solution}).
          </p>
        )}
      </div>

      {/* Terms Agreement */}
      <div className="pt-2 border-t border-slate-200 dark:border-[#262B37]">
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            id={`${idPrefix}-terms-checkbox`}
            type="checkbox"
            checked={termsAgreed}
            onChange={(e) => setTermsAgreed(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-slate-300 shrink-0 cursor-pointer"
            style={{ accentColor: brand.primaryColor }}
            required
          />
          <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed select-none">
            I confirm that I am authorized to submit this communication and I explicitly agree to the{' '}
            <Link 
              to="/terms" 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-bold underline inline-flex items-center gap-0.5"
              style={{ color: brand.primaryColor }}
            >
              {brand.companyName} TERMS &amp; Conditions
              <ExternalLink size={10} className="inline" />
            </Link>{' '}
            and{' '}
            <Link 
              to="/privacy" 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-bold underline inline-flex items-center gap-0.5"
              style={{ color: brand.primaryColor }}
            >
              Privacy Policy
              <ExternalLink size={10} className="inline" />
            </Link>
            .
          </span>
        </label>
      </div>
    </div>
  );
};
