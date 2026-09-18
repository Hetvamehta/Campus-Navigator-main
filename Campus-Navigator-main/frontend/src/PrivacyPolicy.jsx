import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="animate-fadeIn max-w-4xl mx-auto space-y-6">
      <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Privacy Policy</h1>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mt-1">Last Updated: July 2026</p>
          </div>
        </div>

        <div className="space-y-6 text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">1. Information We Collect</h2>
            <p>Campus Navigator collects minimal personal data necessary to provide you with an optimal interactive experience. This includes basic account details (name, email) if you register, and anonymized usage data to help us improve the 3D map performance.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">2. How We Use Your Data</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To provide, operate, and maintain our web application.</li>
              <li>To improve, personalize, and expand the Campus Map experience.</li>
              <li>To understand and analyze how you use our platform.</li>
              <li>To communicate with you, either directly or through one of our partners, including for customer service.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">3. Third-Party Services</h2>
            <p>We do not share your personal information with third parties except as necessary to provide our services (such as cloud hosting) or when required by law.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">4. Security</h2>
            <p>We value your trust in providing us your Personal Information, thus we are striving to use commercially acceptable means of protecting it. However, remember that no method of transmission over the internet is 100% secure and reliable.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">5. Contact Us</h2>
            <p>If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us at privacy@campusnavigator.edu.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
