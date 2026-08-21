import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-3xl p-8 text-center border border-slate-100 shadow-soft space-y-4">
        <div className="w-16 h-16 bg-rural-100 text-rural-700 rounded-full flex items-center justify-center mx-auto text-2xl">
          🌾
        </div>
        <h1 className="text-4xl font-black text-slate-900">404</h1>
        <h2 className="text-base font-bold text-slate-800">Page Not Found</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          The village lane you are trying to reach does not exist or has moved.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rural-600 hover:bg-rural-700 text-white text-xs font-bold rounded-xl shadow"
          >
            <ArrowLeft size={16} /> Return to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
};
