import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  CreditCard, 
  Smartphone, 
  ShieldCheck, 
  Upload, 
  ArrowRight, 
  Zap, 
  Lock, 
  HelpCircle,
  FileCheck,
  Building2,
  Copy,
  Check,
  Clock,
  Sparkles,
  X
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useBrand } from '../context/BrandContext';
import { useCurrency } from '../context/CurrencyContext';
import { DEFAULT_API_PLANS, apiPlatformService } from '../services/apiPlatformService';
import { ApiPlan, PaymentMethod } from '../types/apiPlatform';
import { largeFileUploadService } from '../services/largeFileUploadService';

export const DeveloperPricingPage: React.FC = () => {
  const { brand } = useBrand();
  const { formatCurrency } = useCurrency();
  const [selectedPlan, setSelectedPlan] = useState<ApiPlan>(DEFAULT_API_PLANS[1]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Checkout form
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MTN_MOMO');
  const [transactionRef, setTransactionRef] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const getMerchantNumber = () => {
    switch (paymentMethod) {
      case 'MTN_MOMO':
        return '+237 671 063 511';
      case 'ORANGE_MONEY':
        return '+237 689 115 595';
      case 'BANK_TRANSFER':
        return 'CM21 10005 00001 02458912301 44 (Afriland First Bank)';
      default:
        return '+237 683 316 486';
    }
  };

  const getMerchantName = () => {
    return 'KASAH RODRICK REBOYA / KRR GROUP EPC';
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPhone(text);
    setTimeout(() => setCopiedPhone(null), 2500);
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !payerPhone || !transactionRef) {
      alert('Please fill out all required payment details.');
      return;
    }

    setIsSubmitting(true);
    let receiptUrl = '';

    try {
      if (receiptFile) {
        const uploadResult = await largeFileUploadService.upload(receiptFile, {
          folder: 'receipts',
          provider: 'cloudinary'
        });
        receiptUrl = uploadResult.downloadUrl;
      }

      const proof = await apiPlatformService.submitPaymentProof({
        customerId: `cust_${customerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        customerName,
        customerEmail,
        payerName: customerName,
        payerPhone,
        paymentDate: new Date().toISOString().split('T')[0],
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amount: selectedPlan.price,
        currency: selectedPlan.currency,
        paymentMethod,
        transactionReference: transactionRef,
        receiptUrl
      });

      setSubmissionSuccess(proof.id);
      setIsSubmitting(false);
    } catch (err: any) {
      console.error('Proof submission error:', err);
      alert('Failed to submit proof. Please try again or contact support.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-24 pb-20">
      <Helmet>
        <title>Developer API Pricing & Plans - {brand.companyName}</title>
        <meta name="description" content="Transparent, predictable pricing for KRR Group Civil Engineering APIs. Instant Mobile Money and Orange Money payments with automated API key provisioning." />
      </Helmet>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-16 text-center">
        <span className="text-xs font-mono uppercase tracking-widest text-[#F26A36] font-bold">Predictable SaaS Pricing</span>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white mt-2">
          API Subscription Plans
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto mt-3">
          Deploy civil calculations directly into your applications. Pay locally in Central Africa (XAF) via MTN MoMo, Orange Money, or International Cards.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {DEFAULT_API_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`bg-[#161920] rounded-3xl p-8 border flex flex-col justify-between relative transition-all ${
              plan.isPopular
                ? 'border-[#F26A36] shadow-2xl shadow-[#F26A36]/15'
                : 'border-[#262B37] hover:border-slate-600'
            }`}
          >
            {plan.isPopular && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#F26A36] text-white text-[10px] font-mono font-bold uppercase tracking-widest px-4 py-1 rounded-full shadow-lg">
                Most Popular
              </span>
            )}

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black uppercase text-white">{plan.name}</h3>
                <span className="text-xs font-mono text-[#F26A36] bg-[#0D0F12] px-2.5 py-1 rounded-lg border border-[#262B37]">
                  {plan.rateLimitPerMin} req/min
                </span>
              </div>

              <p className="text-xs text-slate-400 mt-2">{plan.tagline}</p>

              <div className="my-6 pb-6 border-b border-[#262B37]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-white">
                    {formatCurrency(plan.price, plan.currency)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono"> / month</span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-slate-300">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#262B37]">
              <button
                onClick={() => {
                  setSelectedPlan(plan);
                  setIsCheckoutOpen(true);
                  setSubmissionSuccess(null);
                }}
                className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  plan.isPopular
                    ? 'bg-[#F26A36] hover:bg-[#ff7b47] text-white shadow-lg shadow-[#F26A36]/25'
                    : 'bg-[#262B37] hover:bg-[#323847] text-white'
                }`}
              >
                <span>Subscribe with MoMo / Card</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout / Payment Modal */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-4">
                <div>
                  <span className="text-xs font-mono uppercase text-[#F26A36] font-bold">Step 2 of 2: Payment Confirmation</span>
                  <h3 className="text-lg font-black uppercase text-white">
                    Subscribe: {selectedPlan.name} Plan
                  </h3>
                </div>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {submissionSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <h4 className="text-lg font-black uppercase text-white">Payment Proof Submitted!</h4>
                  <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="text-white font-bold">{customerName}</span>. Your proof has been logged under reference <span className="font-mono text-[#F26A36] font-bold">{submissionSuccess}</span>.
                  </p>
                  <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] text-xs text-slate-400 text-left space-y-2 font-mono">
                    <p>• Automated verification dispatch sent to <span className="text-emerald-400">{brand.primaryEmail}</span></p>
                    <p>• Once verified, your production API key and entitlement token will be activated immediately.</p>
                  </div>
                  <button
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-full py-3 bg-[#F26A36] text-white font-bold text-xs uppercase tracking-wider rounded-xl"
                  >
                    Return to Developer Portal
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitProof} className="space-y-4 text-xs">
                  {/* Payment Method Selector */}
                  <div>
                    <label className="text-slate-400 font-bold uppercase block mb-2">Select Payment Method</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('MTN_MOMO')}
                        className={`p-3 rounded-xl border text-center font-bold transition-all ${
                          paymentMethod === 'MTN_MOMO'
                            ? 'bg-[#F26A36]/10 border-[#F26A36] text-white'
                            : 'bg-[#0D0F12] border-[#262B37] text-slate-400'
                        }`}
                      >
                        MTN MoMo
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('ORANGE_MONEY')}
                        className={`p-3 rounded-xl border text-center font-bold transition-all ${
                          paymentMethod === 'ORANGE_MONEY'
                            ? 'bg-[#F26A36]/10 border-[#F26A36] text-white'
                            : 'bg-[#0D0F12] border-[#262B37] text-slate-400'
                        }`}
                      >
                        Orange Money
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('BANK_TRANSFER')}
                        className={`p-3 rounded-xl border text-center font-bold transition-all ${
                          paymentMethod === 'BANK_TRANSFER'
                            ? 'bg-[#F26A36]/10 border-[#F26A36] text-white'
                            : 'bg-[#0D0F12] border-[#262B37] text-slate-400'
                        }`}
                      >
                        Bank Transfer
                      </button>
                    </div>
                  </div>

                  {/* Merchant Instructions Box */}
                  <div className="p-4 bg-[#0D0F12] rounded-2xl border border-[#262B37] space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">Transfer Exactly:</span>
                    <div className="text-xl font-black text-emerald-400 font-mono">
                      {formatCurrency(selectedPlan.price, selectedPlan.currency)}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#262B37]">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Merchant Account / Phone:</span>
                        <span className="font-mono text-xs font-bold text-white">{getMerchantNumber()}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(getMerchantNumber())}
                        className="px-2.5 py-1.5 bg-[#161920] hover:bg-[#262B37] text-slate-300 rounded-lg flex items-center gap-1 text-[11px]"
                      >
                        {copiedPhone === getMerchantNumber() ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        <span>Copy</span>
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Account Name: <span className="text-white font-bold">{getMerchantName()}</span>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">Your Full Name / Entity</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Jean-Paul Mbarga"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">Developer Email</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. dev@company.cm"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">Payer Telephone Number</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. +237 671 000 000"
                        value={payerPhone}
                        onChange={(e) => setPayerPhone(e.target.value)}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">MoMo / Bank Transaction ID</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. MP260901.1204.A981"
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 font-mono text-white focus:outline-none focus:border-[#F26A36]"
                      />
                    </div>
                  </div>

                  {/* Screenshot Upload */}
                  <div>
                    <label className="text-slate-400 font-bold uppercase block mb-1">Attach Receipt / SMS Screenshot (Optional)</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                      className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-slate-400 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#262B37] file:text-white hover:file:bg-[#323847]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Verifying & Submitting Proof...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Submit Payment Proof & Request API Access</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
