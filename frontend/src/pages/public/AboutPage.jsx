import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, TrendingUp, Users, Sparkles, CheckCircle2, Award, Landmark } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-bold">
          <Sparkles size={14} className="text-amber-500" />
          SDG 8 Software Engineering Initiative
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Eliminating Middlemen. Empowering Village Creators.
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          The Rural Entrepreneurship Marketplace is a cooperative-owned online commerce ecosystem engineered to connect rural farmers, weavers, handicraft artisans, and women collectives directly with conscientious urban consumers.
        </p>
      </div>

      {/* The Middleman Problem vs Cooperative Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 bg-rose-50/60 rounded-3xl border border-rose-200/80 space-y-4">
          <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-bold">
            The Traditional Problem
          </span>
          <h2 className="text-xl font-bold text-slate-900">Why Rural Artisans Struggle in Conventional Supply Chains</h2>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <span className="text-rose-600 font-bold text-base">✕</span>
              <span><strong>Excessive Intermediary Siphon:</strong> Commercial middlemen take 30% to 50% cuts from the sale price, leaving artisans impoverished.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-600 font-bold text-base">✕</span>
              <span><strong>Delayed Delayed Payments:</strong> Producers often wait months for informal middlemen to settle dues.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-600 font-bold text-base">✕</span>
              <span><strong>No Brand Visibility:</strong> Village artisans remain anonymous while urban wholesale aggregators capture all brand equity.</span>
            </li>
          </ul>
        </div>

        <div className="p-8 bg-forest-50/60 rounded-3xl border border-forest-200/80 space-y-4">
          <span className="px-3 py-1 bg-forest-100 text-forest-800 rounded-full text-xs font-bold">
            Our Cooperative Solution
          </span>
          <h2 className="text-xl font-bold text-slate-900">How Rural Entrepreneurship Marketplace Solves It</h2>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={18} className="text-forest-600 shrink-0 mt-0.5" />
              <span><strong>Transparent 5% Flat Platform Fee:</strong> 95% of gross revenue is wired directly to the verified producer's bank account.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={18} className="text-forest-600 shrink-0 mt-0.5" />
              <span><strong>Fair Visibility Algorithm:</strong> Round-robin display ensures small and first-time village artisans get equal visibility without paid ads.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={18} className="text-forest-600 shrink-0 mt-0.5" />
              <span><strong>Cooperative Verification & Logistics:</strong> Doorstep rural pickup with full 7-stage order tracking.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* SDG 8 Alignment */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-14 space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="px-3 py-1 bg-amber-400 text-slate-900 text-xs font-black rounded-md uppercase">
            United Nations SDG 8 Focus
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Decent Work and Economic Growth
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            By digitizing rural commerce and removing extractive intermediaries, this platform helps build sustainable rural economies in alignment with SDG 8 core targets:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
            <h3 className="font-bold text-amber-400 text-sm">Target 8.2 • Productivity</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Achieve higher levels of economic productivity through technological modernization and accessible digital tools.
            </p>
          </div>

          <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
            <h3 className="font-bold text-amber-400 text-sm">Target 8.3 • Micro-Enterprises</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Promote development-oriented policies that foster formalization and growth of rural cottage industries and artisans.
            </p>
          </div>

          <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
            <h3 className="font-bold text-amber-400 text-sm">Target 8.5 • Fair Remuneration</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ensure full and productive employment and decent work with equal and transparent remuneration for rural creators.
            </p>
          </div>
        </div>
      </div>

      {/* Cooperative Federation Values */}
      <div className="text-center space-y-8">
        <h2 className="text-2xl font-extrabold text-slate-900">Cooperative Operational Principles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-3">
            <ShieldCheck size={28} className="text-forest-600 mx-auto" />
            <h3 className="font-bold text-sm text-slate-900">Strict Member Verification</h3>
            <p className="text-xs text-slate-600">Every producer is verified with registered Cooperative Member IDs.</p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-3">
            <Landmark size={28} className="text-rural-600 mx-auto" />
            <h3 className="font-bold text-sm text-slate-900">Direct Bank Settlements</h3>
            <p className="text-xs text-slate-600">Automated ledger records track every penny disbursed to producer bank accounts.</p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-3">
            <HeartHandshake size={28} className="text-amber-600 mx-auto" />
            <h3 className="font-bold text-sm text-slate-900">Dispute Mediation</h3>
            <p className="text-xs text-slate-600">Cooperative administration actively investigates quality inquiries and protects both parties.</p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-3">
            <TrendingUp size={28} className="text-indigo-600 mx-auto" />
            <h3 className="font-bold text-sm text-slate-900">Accessible Design</h3>
            <p className="text-xs text-slate-600">Simplified high-contrast forms designed specifically for first-time digital users.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
