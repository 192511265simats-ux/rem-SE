import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const UnauthorizedPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-3xl p-8 text-center border border-slate-100 shadow-soft space-y-4">
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert size={32} />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">Access Restricted</h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          You do not have the required role credentials to access this protected area.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rural-600 hover:bg-rural-700 text-white text-xs font-bold rounded-xl shadow"
          >
            <ArrowLeft size={16} /> Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};
