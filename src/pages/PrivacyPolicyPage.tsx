import React from 'react';
import { useBrand } from '../context/BrandContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { brand } = useBrand();

  return (
    <div className="pt-32 pb-20 px-6 container mx-auto max-w-4xl">
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-8">{brand.companyName} Privacy Policy</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-sm text-slate-600 dark:text-slate-400 font-medium tracking-tight uppercase leading-relaxed">
        <p>Effective Date: {brand.foundedYear} - Present</p>
        
        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">1. Data Collection</h2>
          <p>{brand.companyName} collects information relevant to project management, tender participation, and recruitment. This includes names, emails, phone numbers, and technical specifications when you submit an inquiry or bid through our portal.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">2. Use of Information</h2>
          <p>The information collected is used solely to respond to inquiries, generate parametric cost models, process bids, and manage active client relationships. We do not sell or lease your personal or corporate data to third parties.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">3. Data Security</h2>
          <p>We utilize the {brand.shortName} Executive Command System, a hardened enterprise terminal, to secure all communication and project telemetry. We maintain rigorous encryption standards across all digital nodes.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">4. Cookies &amp; Preferences</h2>
          <p>Our web platform uses local storage and minimal cookies to store interface preferences (such as Dark/Light theme, chosen display currency, and language). You can clear this cache in your browser settings at any time.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">5. Contact Data Protection Officer</h2>
          <p>If you have any questions regarding your data privacy, please contact our Data Protection Officer at <span id="privacy-email" className="font-black" style={{ color: brand.primaryColor }}>{brand.primaryEmail}</span> or call <span className="font-mono">{brand.phone1}</span>.</p>
        </section>
      </div>
    </div>
  );
};
