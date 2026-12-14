import React from 'react';
import { useBrand } from '../context/BrandContext';

export const TermsPage: React.FC = () => {
  const { brand } = useBrand();

  return (
    <div className="pt-32 pb-20 px-6 container mx-auto max-w-4xl">
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-8">{brand.companyName} Terms of Service</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-sm text-slate-600 dark:text-slate-400 font-medium tracking-tight uppercase leading-relaxed">
        <p>Effective Date: {brand.foundedYear} - Present</p>
        
        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">1. Acceptance of Terms</h2>
          <p>By accessing the {brand.companyName} digital portal, you agree to comply with these terms. Our operations involve high-stakes {brand.industryCategory} and project management. All technical specifications provided on this site are for informational purposes until a formal contract is ratified.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">2. Intellectual Property</h2>
          <p>All structural designs, engineering specifications, BIM models, and architectural concepts displayed are the exclusive property of {brand.companyName}. Unauthorized reproduction or commercial deployment is strictly prohibited.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">3. Limitation of Liability</h2>
          <p>{brand.companyName} is not liable for structural failures resulting from unauthorized modifications to our designs by third-party contractors not under our direct engineering supervision.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">4. Governing Law</h2>
          <p>These terms are governed by the commercial laws of {brand.country}. Any disputes shall be resolved in the competent commercial tribunals of {brand.city}.</p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">5. Modifications</h2>
          <p>We reserve the right to update these terms to reflect evolving technical regulations, international FIDIC guidelines, and digital security standards.</p>
        </section>
      </div>
    </div>
  );
};
