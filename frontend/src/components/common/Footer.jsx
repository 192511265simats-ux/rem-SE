import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, ShieldCheck, Globe, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1 & 2: Branding & SDG 8 */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rural-500 to-forest-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
                🌾
              </div>
              <div>
                <h3 className="text-white font-extrabold text-lg tracking-tight">
                  Rural Entrepreneurship Marketplace
                </h3>
                <p className="text-xs text-rural-400 font-medium">
                  Cooperative Direct Rural Commerce
                </p>
              </div>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Empowering rural farmers, weavers, handicraft artisans, and women collectives with direct market access, 
              zero middleman exploitation, transparent 5% cooperative commission, and fair prices.
            </p>

            {/* SDG 8 Badge */}
            <div className="p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-2xl flex items-center gap-3.5 max-w-sm">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 font-black text-sm">
                8
              </div>
              <div className="text-xs">
                <p className="font-bold text-white leading-tight">UN Sustainable Development Goal 8</p>
                <p className="text-slate-400 text-[11px]">Decent Work and Inclusive Economic Growth</p>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-rural-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-rural-400 transition-colors">Shop Marketplace</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-rural-400 transition-colors">About the Cooperative</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-rural-400 transition-colors">How It Works</Link>
              </li>
            </ul>
          </div>

          {/* Col 4: For Producers & Buyers */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Market Access</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/register" className="hover:text-rural-400 transition-colors">Register as Producer</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-rural-400 transition-colors">Producer Portal Login</Link>
              </li>
              <li>
                <Link to="/buyer/orders" className="hover:text-rural-400 transition-colors">Track Orders</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-rural-400 transition-colors">Create Buyer Account</Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Support & Contact */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Cooperative Support</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin size={14} className="text-rural-400 shrink-0" />
                <span>Rural Cooperative Federation, Tamil Nadu</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-rural-400 shrink-0" />
                <span>support@ruralcoop.org</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-rural-400 shrink-0" />
                <span>1800-425-RURAL (Toll-Free)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Rural Entrepreneurship Marketplace. Academic Software Engineering Project (SDG 8).
          </p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms & Fair Trade Charter</span>
            <span>Cooperative Code of Conduct</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
