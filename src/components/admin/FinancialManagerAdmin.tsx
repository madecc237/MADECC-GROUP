import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  ShieldCheck,
  Building2,
  RefreshCw
} from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

interface ProjectBudgetVariance {
  projectName: string;
  allocatedXaf: number;
  spentXaf: number;
  progressPercent: number;
  varianceStatus: 'ON_TRACK' | 'UNDER_BUDGET' | 'NEARING_CAP';
}

const PROJECT_FINANCES: ProjectBudgetVariance[] = [
  { projectName: 'Bastos Twin Commercial Towers (Phase 1)', allocatedXaf: 850000000, spentXaf: 412000000, progressPercent: 52, varianceStatus: 'ON_TRACK' },
  { projectName: 'Yaoundé-Douala Expressway Bridges', allocatedXaf: 1450000000, spentXaf: 980000000, progressPercent: 68, varianceStatus: 'ON_TRACK' },
  { projectName: 'Kribi Deep Sea Port Logistics Hub', allocatedXaf: 620000000, spentXaf: 580000000, progressPercent: 91, varianceStatus: 'NEARING_CAP' },
  { projectName: 'Bonapriso Luxury Residential Villas', allocatedXaf: 320000000, spentXaf: 110000000, progressPercent: 35, varianceStatus: 'UNDER_BUDGET' },
];

export const FinancialManagerAdmin: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();

  const totalAllocatedXaf = PROJECT_FINANCES.reduce((s, p) => s + p.allocatedXaf, 0);
  const totalSpentXaf = PROJECT_FINANCES.reduce((s, p) => s + p.spentXaf, 0);
  const uncommittedCapitalXaf = totalAllocatedXaf - totalSpentXaf;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Corporate Financial Treasury & Capital Allocation
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time project cost variances, liquidity reserves, and multi-currency capital health.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20 text-xs font-mono font-bold">
          <ShieldCheck size={14} /> Solvency Rating: AAA (CEMAC Central Reserve)
        </div>
      </div>

      {/* Top Treasury KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase text-slate-400">Total Capital Commitments</span>
            <Wallet size={16} className="text-[#F26A36]" />
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(totalAllocatedXaf)}</p>
          <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5 mt-1">
            <ArrowUpRight size={12} /> +14.2% YoY Growth
          </span>
        </div>

        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase text-slate-400">Cumulative Outflows</span>
            <ArrowDownRight size={16} className="text-rose-500" />
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white font-mono">{formatCurrency(totalSpentXaf)}</p>
          <span className="text-[10px] text-slate-400 font-bold mt-1 block">
            {Math.round((totalSpentXaf / totalAllocatedXaf) * 100)}% of total allocated
          </span>
        </div>

        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase text-slate-400">Uncommitted Cash Runway</span>
            <DollarSign size={16} className="text-emerald-500" />
          </div>
          <p className="text-xl font-black text-emerald-500 font-mono">{formatCurrency(uncommittedCapitalXaf)}</p>
          <span className="text-[10px] text-slate-400 font-bold mt-1 block">
            Covers 14.5 months operational runway
          </span>
        </div>

        <div className="p-5 bg-gradient-to-br from-[#F26A36] to-[#d85523] text-white rounded-2xl shadow-xl shadow-[#F26A36]/20">
          <span className="text-[10px] font-black uppercase opacity-80">Active Treasury Base</span>
          <p className="text-xl font-black mt-1 font-mono">{currency}</p>
          <span className="text-[10px] opacity-90 block mt-1">Multi-currency exchange sync active</span>
        </div>
      </div>

      {/* Project Variance Table */}
      <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-[#262B37]">
          <h3 className="text-xs font-black uppercase text-slate-400">
            Project-Level Earned Value (EVM) & Budget Variance
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0D0F12] text-slate-400 font-bold uppercase">
              <tr>
                <th className="py-3 px-4">Project Mandate</th>
                <th className="py-3 px-4 text-right">Allocated Budget</th>
                <th className="py-3 px-4 text-right">Disbursed Outflows</th>
                <th className="py-3 px-4 text-right">Remaining Balance</th>
                <th className="py-3 px-4">Milestone Progress</th>
                <th className="py-3 px-4">Variance Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#262B37]">
              {PROJECT_FINANCES.map((p, idx) => {
                const remaining = p.allocatedXaf - p.spentXaf;
                return (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-[#1c202a]">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{p.projectName}</td>
                    <td className="py-3.5 px-4 text-right font-mono">{formatAmount(p.allocatedXaf)}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500">{formatAmount(p.spentXaf)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-500">{formatAmount(remaining)}</td>
                    <td className="py-3.5 px-4">
                      <div className="w-32">
                        <div className="flex justify-between text-[10px] font-bold mb-1">
                          <span>{p.progressPercent}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 dark:bg-[#0D0F12] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#F26A36] rounded-full"
                            style={{ width: `${p.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        p.varianceStatus === 'ON_TRACK' ? 'bg-emerald-500/10 text-emerald-500' :
                        p.varianceStatus === 'UNDER_BUDGET' ? 'bg-blue-500/10 text-blue-500' :
                        'bg-amber-500/10 text-amber-500'
                      }`}>
                        {p.varianceStatus.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
