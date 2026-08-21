import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, User, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedRole, setSelectedRole] = useState('buyer'); // 'buyer' | 'producer' | 'admin'
  const [identifier, setIdentifier] = useState('buyer@gmail.com');
  const [password, setPassword] = useState('Buyer@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotModal, setForgotModal] = useState(false);

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await login(identifier, password, selectedRole);
      if (res.success) {
        if (from) {
          navigate(from, { replace: true });
        } else if (res.user.redirectPath) {
          navigate(res.user.redirectPath, { replace: true });
        } else if (res.user.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else if (res.user.role === 'producer') {
          navigate('/producer/dashboard', { replace: true });
        } else {
          navigate('/buyer/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = (role, email, pass) => {
    setSelectedRole(role);
    setIdentifier(email);
    setPassword(pass);
    setErrorMessage('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-elevated space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center text-2xl mx-auto shadow-sm">
            🌾
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Marketplace
          </h1>
          <p className="text-xs text-slate-500">
            Access your direct rural commerce account
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => handleFillDemo('buyer', 'buyer@gmail.com', 'Buyer@123')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              selectedRole === 'buyer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Buyer
          </button>
          <button
            type="button"
            onClick={() => handleFillDemo('producer', 'lakshmi@ruralcoop.org', 'Producer@123')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              selectedRole === 'producer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Producer
          </button>
          <button
            type="button"
            onClick={() => handleFillDemo('admin', 'admin@ruralcoop.org', 'Admin@123')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              selectedRole === 'admin'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Admin
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-start gap-2 animate-in fade-in">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block">Email or Phone Number</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3.5 text-slate-400" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@example.com or phone"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-rural-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 block">Password</label>
              <button
                type="button"
                onClick={() => setForgotModal(true)}
                className="text-[11px] text-rural-600 hover:underline font-semibold"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-rural-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-rural-600 focus:ring-0 cursor-pointer"
              />
              Remember me
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rural-600 hover:bg-rural-700 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Sign In as {selectedRole.toUpperCase()}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Test Buttons */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
            ⚡ 1-Click Evaluation Credentials
          </p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleFillDemo('buyer', 'buyer@gmail.com', 'Buyer@123')}
              className="p-2 bg-slate-50 hover:bg-rural-50 border border-slate-200 rounded-xl text-left font-semibold text-slate-700 transition-colors"
            >
              🛒 Buyer (Priya)
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('producer', 'lakshmi@ruralcoop.org', 'Producer@123')}
              className="p-2 bg-slate-50 hover:bg-rural-50 border border-slate-200 rounded-xl text-left font-semibold text-slate-700 transition-colors"
            >
              🌾 Producer (Lakshmi)
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('producer', 'meena@ruralcoop.org', 'Producer@123')}
              className="p-2 bg-slate-50 hover:bg-rural-50 border border-slate-200 rounded-xl text-left font-semibold text-slate-700 transition-colors"
            >
              🧵 Weaver (Meena)
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('admin', 'admin@ruralcoop.org', 'Admin@123')}
              className="p-2 bg-slate-50 hover:bg-rural-50 border border-slate-200 rounded-xl text-left font-semibold text-slate-700 transition-colors"
            >
              👑 Admin Console
            </button>
          </div>
        </div>

        {/* Register Link */}
        <p className="text-center text-xs text-slate-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-rural-700 hover:underline">
            Register Here
          </Link>
        </p>
      </div>

      {/* Forgot Password Demo Modal */}
      {forgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white max-w-sm w-full rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-slate-900">Reset Demo Password</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              For this academic prototype, default passwords for all seeded accounts are:
              <br />
              <strong className="font-mono text-rural-700">Admin@123</strong>, <strong className="font-mono text-rural-700">Producer@123</strong>, or <strong className="font-mono text-rural-700">Buyer@123</strong>.
            </p>
            <button
              onClick={() => setForgotModal(false)}
              className="w-full py-2 bg-rural-600 text-white text-xs font-bold rounded-xl"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
