import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Package,
  Boxes,
  ClipboardList,
  ShieldCheck,
  Users,
  ChevronDown,
  Sparkles,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { NotificationDropdown } from './NotificationDropdown';

export const Navbar = () => {
  const { user, isBuyer, isProducer, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileDropdownOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rural-200/70 shadow-sm transition-all">
      {/* Top Banner for SDG 8 */}
      <div className="bg-forest-800 text-white text-[11px] font-medium py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-slate-900 font-bold px-1.5 py-0.5 rounded text-[9px] tracking-wide uppercase">
              SDG 8
            </span>
            <span className="hidden sm:inline">
              Decent Work & Economic Growth • 100% Direct Farmer & Artisan Cooperative
            </span>
            <span className="sm:hidden">SDG 8 Decent Work & Direct Trade</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-forest-200 text-[11px] hidden md:inline">
              5% Low Transparent Cooperative Fee
            </span>
            <LanguageSelector />
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-rural-500 to-forest-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl font-black tracking-tight">🌾</span>
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 block leading-tight group-hover:text-rural-700 transition-colors">
                Rural Entrepreneurship
              </span>
              <span className="text-[11px] text-rural-600 font-medium block">
                Direct Cooperative Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              to="/"
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/')
                  ? 'text-rural-700 bg-rural-100/80'
                  : 'text-slate-600 hover:text-rural-700 hover:bg-rural-50'
              }`}
            >
              {t('home')}
            </Link>
            <Link
              to="/products"
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/products')
                  ? 'text-rural-700 bg-rural-100/80'
                  : 'text-slate-600 hover:text-rural-700 hover:bg-rural-50'
              }`}
            >
              {t('products')}
            </Link>
            <Link
              to="/about"
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/about')
                  ? 'text-rural-700 bg-rural-100/80'
                  : 'text-slate-600 hover:text-rural-700 hover:bg-rural-50'
              }`}
            >
              {t('about')}
            </Link>
            <Link
              to="/how-it-works"
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/how-it-works')
                  ? 'text-rural-700 bg-rural-100/80'
                  : 'text-slate-600 hover:text-rural-700 hover:bg-rural-50'
              }`}
            >
              {t('howItWorks')}
            </Link>

            {/* Quick Role Link if Logged in */}
            {user && (
              <Link
                to={user.redirectPath || (isAdmin ? '/admin/dashboard' : isProducer ? '/producer/dashboard' : '/buyer/dashboard')}
                className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-forest-50 text-forest-700 border border-forest-200 hover:bg-forest-100 transition-colors"
              >
                <LayoutDashboard size={14} />
                {isAdmin ? 'Admin Console' : isProducer ? 'Producer Hub' : 'My Dashboard'}
              </Link>
            )}
          </nav>

          {/* Right Header Utilities (Cart, Notifications, Auth) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Cart Icon (Active for all or buyer) */}
            <Link
              to="/cart"
              className="relative p-2 text-slate-700 hover:text-rural-700 hover:bg-rural-100/80 rounded-full transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rural-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Notifications Dropdown (If authenticated) */}
            {user && <NotificationDropdown />}

            {/* User Profile / Auth State */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-rural-300 hover:bg-rural-50 transition-colors focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-rural-100 text-rural-700 font-bold flex items-center justify-center text-xs overflow-hidden">
                    {user.profile?.profile_image ? (
                      <img src={user.profile.profile_image} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[110px]">
                      {user.name || user.email}
                    </p>
                    <span className="text-[10px] text-rural-600 font-semibold uppercase tracking-wider block">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded bg-rural-100 text-rural-800 uppercase">
                        {user.role}
                      </span>
                    </div>

                    {/* Dynamic Role Links */}
                    <div className="py-1">
                      {isBuyer && (
                        <>
                          <Link
                            to="/buyer/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <LayoutDashboard size={15} /> Buyer Dashboard
                          </Link>
                          <Link
                            to="/buyer/orders"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <ClipboardList size={15} /> My Orders
                          </Link>
                        </>
                      )}

                      {isProducer && (
                        <>
                          <Link
                            to="/producer/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <LayoutDashboard size={15} /> Producer Dashboard
                          </Link>
                          <Link
                            to="/producer/products"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <Package size={15} /> My Products
                          </Link>
                          <Link
                            to="/producer/inventory"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <Boxes size={15} /> Inventory
                          </Link>
                          <Link
                            to="/producer/orders"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <ClipboardList size={15} /> Incoming Orders
                          </Link>
                          <Link
                            to="/producer/settlements"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <Award size={15} /> Settlements & Payouts
                          </Link>
                        </>
                      )}

                      {isAdmin && (
                        <>
                          <Link
                            to="/admin/dashboard"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <LayoutDashboard size={15} /> Admin Dashboard
                          </Link>
                          <Link
                            to="/admin/producers"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <ShieldCheck size={15} /> Producer Verification
                          </Link>
                          <Link
                            to="/admin/users"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <Users size={15} /> User Management
                          </Link>
                          <Link
                            to="/admin/reports"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rural-50 hover:text-rural-700"
                          >
                            <Sparkles size={15} /> Reports & Analytics
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="pt-1 border-t border-slate-100">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-rural-700 hover:bg-rural-50 transition-colors"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rural-600 text-white hover:bg-rural-700 shadow-sm hover:shadow transition-all"
                >
                  {t('register')}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-rural-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3 shadow-lg">
          <div className="space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-rural-50"
            >
              {t('home')}
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-rural-50"
            >
              {t('products')}
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-rural-50"
            >
              {t('about')}
            </Link>
            <Link
              to="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-rural-50"
            >
              {t('howItWorks')}
            </Link>
          </div>

          {user ? (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="px-3 py-1">
                <p className="text-xs font-bold text-slate-900">{user.name}</p>
                <span className="text-[10px] text-rural-600 font-bold uppercase">{user.role}</span>
              </div>
              <Link
                to={user.redirectPath || '/'}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold bg-forest-50 text-forest-800"
              >
                Go to Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold bg-rural-600 text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
