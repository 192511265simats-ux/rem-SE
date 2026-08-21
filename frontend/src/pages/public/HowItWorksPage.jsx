import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Users, CheckCircle2, ArrowRight, ShieldCheck, Truck, Award, Sparkles } from 'lucide-react';

export const HowItWorksPage = () => {
  const [activeTab, setActiveTab] = useState('buyer'); // 'buyer' | 'producer'

  const buyerSteps = [
    {
      num: '01',
      title: 'Browse & Discover Direct',
      desc: 'Explore authentic agricultural harvests, native millets, handloom fabrics, pottery, and forest honey directly from village artisans with full origin transparency.',
      icon: '🌾'
    },
    {
      num: '02',
      title: 'Choose a Verified Rural Producer',
      desc: 'View artisan profiles, village origins, cooperative verification credentials, and reviews from past customers.',
      icon: '🛡️'
    },
    {
      num: '03',
      title: 'Place Order with Transparent Breakdown',
      desc: 'See exactly how much goes to the artisan (95%) and pay securely via UPI, Cards, or NetBanking.',
      icon: '💳'
    },
    {
      num: '04',
      title: 'Live 7-Stage Delivery Tracking',
      desc: 'Follow your shipment step-by-step from artisan packaging to rural courier dispatch right to your doorstep.',
      icon: '📦'
    },
    {
      num: '05',
      title: 'Rate & Support the Artisan Community',
      desc: 'Once delivered, leave verified reviews and 1-5 star ratings to boost the artisan’s reputation in the marketplace.',
      icon: '⭐'
    }
  ];

  const producerSteps = [
    {
      num: '01',
      title: 'Register as Rural Entrepreneur',
      desc: 'Submit your producer application with your Village, District, Business Name, and Cooperative Member ID.',
      icon: '📝'
    },
    {
      num: '02',
      title: 'Cooperative Admin Verification',
      desc: 'The Cooperative Administrator validates your member credentials and issues your verified producer badge.',
      icon: '✅'
    },
    {
      num: '03',
      title: 'Simple Image-First Product Listing',
      desc: 'Use our high-contrast, accessible form to upload product images, set prices, and specify available inventory in seconds.',
      icon: '📸'
    },
    {
      num: '04',
      title: 'Receive Instant Order Alerts',
      desc: 'Get alerted immediately on your producer dashboard when urban buyers purchase your items.',
      icon: '🔔'
    },
    {
      num: '05',
      title: 'Pack & Request Logistics Pickup',
      desc: 'Pack your goods in eco-friendly packaging and click 1 button to request cooperative courier collection.',
      icon: '🚚'
    },
    {
      num: '06',
      title: 'Receive Transparent Bank Settlement',
      desc: '95% of the total order value is disbursed directly to your bank account with complete ledger visibility.',
      icon: '💰'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-xs font-bold text-forest-700 uppercase tracking-widest">
          Transparent Cooperative Process
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          How Rural Entrepreneurship Marketplace Works
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          A seamless, direct link between rural producers and urban buyers with zero intermediaries.
        </p>

        {/* Tab Toggle */}
        <div className="inline-flex p-1.5 bg-rural-100 rounded-2xl border border-rural-200 mt-4">
          <button
            onClick={() => setActiveTab('buyer')}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'buyer'
                ? 'bg-white text-rural-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingBag size={16} /> For Buyers (5 Steps)
          </button>
          <button
            onClick={() => setActiveTab('producer')}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'producer'
                ? 'bg-white text-rural-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users size={16} /> For Rural Producers (6 Steps)
          </button>
        </div>
      </div>

      {/* Steps Content */}
      <div className="max-w-4xl mx-auto space-y-6">
        {activeTab === 'buyer' ? (
          <div className="space-y-4">
            {buyerSteps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft flex flex-col sm:flex-row items-start sm:items-center gap-6"
              >
                <div className="w-14 h-14 rounded-2xl bg-rural-50 border border-rural-200 text-rural-800 flex items-center justify-center text-2xl shrink-0 font-black">
                  {step.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-rural-600">STEP {step.num}</span>
                    <h3 className="font-extrabold text-base text-slate-900">{step.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}

            <div className="text-center pt-6">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                Start Shopping Products <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {producerSteps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft flex flex-col sm:flex-row items-start sm:items-center gap-6"
              >
                <div className="w-14 h-14 rounded-2xl bg-forest-50 border border-forest-200 text-forest-800 flex items-center justify-center text-2xl shrink-0 font-black">
                  {step.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-forest-600">STEP {step.num}</span>
                    <h3 className="font-extrabold text-base text-slate-900">{step.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}

            <div className="text-center pt-6">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                Register as Rural Producer <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
