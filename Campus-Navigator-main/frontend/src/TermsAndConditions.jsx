import React from 'react';
import { FileText } from 'lucide-react';

export default function TermsAndConditions() {
  return (
    <div className="animate-fadeIn max-w-4xl mx-auto space-y-6">
      <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl text-emerald-600 dark:text-emerald-400">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Terms & Conditions</h1>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mt-1">Effective Date: July 2026</p>
          </div>
        </div>

        <div className="space-y-6 text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">1. Acceptance of Terms</h2>
            <p>By accessing and using Campus Navigator, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">2. Use of Service</h2>
            <p>You agree to use the 3D Campus Map and related features exclusively for educational and navigational purposes. You may not attempt to reverse engineer the 3D models or use automated scraping tools to extract room availability data.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">3. User Accounts</h2>
            <p>If you create an account on the application, you are responsible for maintaining the security of your account and you are fully responsible for all activities that occur under the account.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">4. Modifications to Service</h2>
            <p>Campus Navigator reserves the right at any time and from time to time to modify or discontinue, temporarily or permanently, the Service (or any part thereof) with or without notice.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">5. Disclaimer of Warranties</h2>
            <p>The Service is provided on an "as is" and "as available" basis. Room availability data is estimated and may not reflect last-minute real-world changes. We make no warranty that the Service will meet your specific requirements.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
