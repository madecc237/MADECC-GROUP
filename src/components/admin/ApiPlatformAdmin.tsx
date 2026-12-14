import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code, 
  Layers, 
  Key, 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  FileText, 
  ShieldCheck, 
  Clock, 
  ExternalLink,
  DollarSign,
  Activity,
  Zap,
  Lock,
  Copy,
  Check,
  X
} from 'lucide-react';
import { apiPlatformService } from '../../services/apiPlatformService';
import { ApiProduct, ApiPlan, PaymentProof, ApiEntitlement, ApiKeyRecord } from '../../types/apiPlatform';
import { useCurrency } from '../../context/CurrencyContext';

type TabType = 'products' | 'plans' | 'payments' | 'keys' | 'telemetry';

export const ApiPlatformAdmin: React.FC<{ sessionKey?: string }> = ({ sessionKey }) => {
  const { formatCurrency } = useCurrency();
  const [activeTab, setActiveTab] = useState<TabType>('payments');
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [plans, setPlans] = useState<ApiPlan[]>([]);
  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>([]);
  const [selectedProof, setSelectedProof] = useState<PaymentProof | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [approvalResult, setApprovalResult] = useState<{
    keyPrefix: string;
    plaintextSecret: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const prods = await apiPlatformService.getProducts();
    const plns = await apiPlatformService.getPlans();
    const proofs = await apiPlatformService.getPaymentProofs(sessionKey);
    setProducts(prods);
    setPlans(plns);
    setPaymentProofs(proofs);
  };

  const handleApproveProof = async (proofId: string) => {
    setIsProcessing(true);
    try {
      const result = await apiPlatformService.approvePaymentProof(proofId, reviewNotes || 'Approved by Executive Clearance', sessionKey);
      setApprovalResult(result.generatedApiKey);
      await loadData();
      setIsProcessing(false);
    } catch (e: any) {
      alert(e?.message || 'Error approving proof');
      setIsProcessing(false);
    }
  };

  const handleRejectProof = async (proofId: string) => {
    if (!rejectionReason) {
      alert('Please specify a rejection reason.');
      return;
    }
    setIsProcessing(true);
    try {
      await apiPlatformService.rejectPaymentProof(proofId, rejectionReason, sessionKey);
      await loadData();
      setSelectedProof(null);
      setIsProcessing(false);
    } catch (e: any) {
      alert(e?.message || 'Error rejecting proof');
      setIsProcessing(false);
    }
  };

  const pendingCount = paymentProofs.filter(p => p.status === 'UNDER_REVIEW' || p.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Code size={14} />
            <span>KRR Paid API Ecosystem</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">API Products, Pricing & Payment Approvals</h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage commercial API products, rate limit quotas, and approve Mobile Money / Orange Money developer payments.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#0D0F12] p-1.5 rounded-xl border border-[#262B37]">
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'payments' ? 'bg-[#F26A36] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={14} />
            <span>Payments</span>
            {pendingCount > 0 && (
              <span className="w-5 h-5 bg-amber-500 text-black font-black text-[10px] rounded-full flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'products' ? 'bg-[#F26A36] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap size={14} />
            <span>API Products</span>
          </button>

          <button
            onClick={() => setActiveTab('plans')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'plans' ? 'bg-[#F26A36] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers size={14} />
            <span>Plans & Pricing</span>
          </button>

          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'telemetry' ? 'bg-[#F26A36] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity size={14} />
            <span>Telemetry</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PAYMENTS & PROOF APPROVALS */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
            <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 mb-4">
              <CreditCard size={16} className="text-[#F26A36]" />
              Developer Subscriptions & Mobile Money Proof Submissions
            </h3>

            {paymentProofs.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <FileText size={36} className="mx-auto mb-2 text-slate-600" />
                <p className="text-xs">No payment proofs received yet. Developer payments via MTN MoMo / Orange Money will appear here for verification.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#262B37] text-slate-400 font-mono uppercase">
                      <th className="pb-3">Proof ID</th>
                      <th className="pb-3">Developer / Customer</th>
                      <th className="pb-3">Plan / Product</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Method & Tx Ref</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262B37]/60 text-slate-300 font-sans">
                    {paymentProofs.map((proof) => (
                      <tr key={proof.id} className="hover:bg-[#0D0F12]/50">
                        <td className="py-3 font-mono text-[#F26A36] font-bold">{proof.id}</td>
                        <td className="py-3">
                          <div className="font-bold text-white">{proof.customerName}</div>
                          <div className="text-[11px] text-slate-400">{proof.customerEmail}</div>
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded bg-[#0D0F12] border border-[#262B37] text-white font-bold">
                            {proof.planName}
                          </span>
                        </td>
                        <td className="py-3 font-bold text-emerald-400">
                          {formatCurrency(proof.amount, proof.currency)}
                        </td>
                        <td className="py-3">
                          <div className="font-bold uppercase text-white">{proof.paymentMethod.replace('_', ' ')}</div>
                          <div className="font-mono text-[10px] text-slate-400">{proof.transactionReference}</div>
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            proof.status === 'APPROVED' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : proof.status === 'REJECTED'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                          }`}>
                            {proof.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedProof(proof);
                              setReviewNotes('');
                              setRejectionReason('');
                            }}
                            className="px-3 py-1.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase rounded-lg"
                          >
                            Inspect & Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {products.map((prod) => (
            <div key={prod.id} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#F26A36] bg-[#0D0F12] px-2 py-0.5 rounded border border-[#262B37]">
                    {prod.category}
                  </span>
                  <h4 className="text-base font-black text-white mt-2">{prod.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">{prod.description}</p>
                </div>
                <span className="text-sm font-black text-emerald-400 font-mono">
                  {formatCurrency(prod.basePrice, prod.currency)} / mo
                </span>
              </div>

              <div className="p-3 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-1 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Endpoint Prefix:</span>
                  <span className="text-[#F26A36]">{prod.endpointPrefix}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Rate Limit:</span>
                  <span className="text-white">{prod.defaultRateLimitPerMin} req/min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Monthly Quota:</span>
                  <span className="text-white">{prod.monthlyQuota.toLocaleString()} calls</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: PLANS */}
      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center">
                  <h4 className="text-base font-black uppercase text-white">{plan.name}</h4>
                  {plan.isPopular && (
                    <span className="text-[10px] uppercase font-bold bg-[#F26A36] text-white px-2 py-0.5 rounded-full">
                      Popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">{plan.tagline}</p>
                
                <div className="my-4 pb-4 border-b border-[#262B37]">
                  <span className="text-2xl font-black text-white">{formatCurrency(plan.price, plan.currency)}</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-300">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#262B37] text-xs text-slate-400 flex justify-between font-mono">
                <span>Max API Keys: {plan.maxApiKeys}</span>
                <span className="text-emerald-400">{plan.rateLimitPerMin} req/min</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: TELEMETRY & LIVE CALLS */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 font-bold uppercase">Requests Today</span>
              <h3 className="text-2xl font-black text-white mt-1">14,892</h3>
              <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp size={12} /> +18.4% vs last week
              </p>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 font-bold uppercase">Average Latency</span>
              <h3 className="text-2xl font-black text-emerald-400 mt-1">42 ms</h3>
              <p className="text-[10px] text-slate-400 mt-1">Central Africa edge cluster</p>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 font-bold uppercase">Active API Keys</span>
              <h3 className="text-2xl font-black text-[#F26A36] mt-1">84</h3>
              <p className="text-[10px] text-slate-400 mt-1">Encrypted SHA-256 tokens</p>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 font-bold uppercase">Platform Uptime</span>
              <h3 className="text-2xl font-black text-white mt-1">99.98%</h3>
              <p className="text-[10px] text-emerald-400 mt-1">Zero downtime recorded</p>
            </div>
          </div>
        </div>
      )}

      {/* Inspect & Review Proof Modal */}
      <AnimatePresence>
        {selectedProof && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-black uppercase text-white">
                  Payment Verification: {selectedProof.id}
                </h3>
                <button onClick={() => setSelectedProof(null)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-[#0D0F12] p-4 rounded-xl border border-[#262B37]">
                <div>
                  <span className="text-slate-500 block">Developer Name:</span>
                  <span className="font-bold text-white">{selectedProof.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Customer Email:</span>
                  <span className="font-mono text-slate-300">{selectedProof.customerEmail}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Subscribed Plan:</span>
                  <span className="font-bold text-[#F26A36]">{selectedProof.planName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Amount Paid:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {formatCurrency(selectedProof.amount, selectedProof.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Payment Method:</span>
                  <span className="uppercase font-bold text-white">{selectedProof.paymentMethod.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Transaction Reference:</span>
                  <span className="font-mono text-amber-400 font-bold">{selectedProof.transactionReference}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Payer Phone Number:</span>
                  <span className="font-mono text-white">{selectedProof.payerPhone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Date & Time:</span>
                  <span className="text-slate-300">{selectedProof.paymentDate}</span>
                </div>
              </div>

              {selectedProof.receiptUrl && (
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Attached Receipt Screenshot</span>
                  <div className="rounded-xl overflow-hidden border border-[#262B37] max-h-60 flex items-center justify-center bg-black">
                    <img
                      src={selectedProof.receiptUrl}
                      alt="Receipt"
                      className="max-h-60 w-auto object-contain"
                    />
                  </div>
                </div>
              )}

              {selectedProof.status === 'UNDER_REVIEW' || selectedProof.status === 'PENDING' ? (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs text-slate-400 font-bold uppercase block mb-1">Reviewer Executive Note</label>
                    <input
                      type="text"
                      placeholder="e.g. Verified against MTN MoMo statement +237 671 063 511"
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproveProof(selectedProof.id)}
                      disabled={isProcessing}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} />
                      <span>Approve & Issue Live API Key</span>
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Enter rejection reason:');
                        if (reason) {
                          setRejectionReason(reason);
                          handleRejectProof(selectedProof.id);
                        }
                      }}
                      disabled={isProcessing}
                      className="px-4 py-2.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 font-bold text-xs uppercase tracking-wider rounded-xl border border-rose-500/30 transition-all"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-[#0D0F12] rounded-xl border border-[#262B37] text-xs">
                  <span className="text-slate-500">Status: </span>
                  <span className="font-bold text-white uppercase">{selectedProof.status}</span>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Key Generation Success Modal */}
      <AnimatePresence>
        {approvalResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-emerald-500/40 rounded-2xl max-w-lg w-full p-6 space-y-4"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>

              <div className="text-center">
                <h3 className="text-base font-black uppercase text-white">Payment Approved & API Key Provisioned</h3>
                <p className="text-xs text-slate-400 mt-1">
                  The entitlement has been activated. Copy and securely transmit this API Key to the developer.
                </p>
              </div>

              <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">Live Cryptographic API Secret:</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-emerald-400 break-all select-all font-bold">
                    {approvalResult.plaintextSecret}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(approvalResult.plaintextSecret);
                      setCopiedKey(true);
                      setTimeout(() => setCopiedKey(false), 3000);
                    }}
                    className="p-2 bg-[#262B37] hover:bg-[#323847] text-white rounded-lg shrink-0"
                  >
                    {copiedKey ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setApprovalResult(null);
                  setSelectedProof(null);
                }}
                className="w-full py-2.5 bg-[#F26A36] text-white font-bold text-xs uppercase tracking-wider rounded-xl"
              >
                Close & Finish
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
