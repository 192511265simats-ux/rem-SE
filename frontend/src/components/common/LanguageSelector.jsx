import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe } from 'lucide-react';

export const LanguageSelector = () => {
  const { lang, setLang } = useLanguage();

  return (
    <div className="relative inline-flex items-center gap-1 bg-white/90 border border-slate-200 rounded-full px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm hover:border-rural-400 transition-colors">
      <Globe size={14} className="text-forest-600" />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer pr-1"
        aria-label="Select Language"
      >
        <option value="en">English</option>
        <option value="ta">தமிழ் (Tamil)</option>
        <option value="hi">हिन्दी (Hindi)</option>
      </select>
    </div>
  );
};
