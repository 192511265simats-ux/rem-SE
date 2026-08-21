import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Users, CheckCircle2, ShieldCheck, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const RegisterPage = () => {
  const { registerBuyer, registerProducer } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('buyer'); // 'buyer' | 'producer'
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [producerSuccess, setProducerSuccess] = useState(false);

  // Buyer Form State
  const [buyerData, setBuyerData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    address: '',
    city: '',
    state: 'Tamil Nadu',
    pincode: '',
    acceptTerms: true
  });

  // Producer Form State
  const [producerData, setProducerData] = useState({
    full_name: '',
    business_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    product_category_id: '1',
    village: '',
    district: '',
    state: 'Tamil Nadu',
    pincode: '',
    coop_member_id: '',
    description: '',
    profile_image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
    acceptTerms: true
  });

  // Buyer Submit
  const handleBuyerSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (buyerData.password !== buyerData.confirm_password) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (buyerData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerBuyer(buyerData);
      if (res.success) {
        navigate('/buyer/dashboard');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Producer Submit
  const handleProducerSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (producerData.password !== producerData.confirm_password) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (producerData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (!producerData.coop_member_id.trim()) {
      setErrorMessage('Please provide your Cooperative Member ID for verification.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerProducer(producerData);
      if (res.success) {
        setProducerSuccess(true);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Producer registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-100 shadow-elevated space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center text-2xl mx-auto">
            🌾
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Create an Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Join the cooperative direct trade movement
          </p>
        </div>

        {/* Role Choice Switcher */}
        {!producerSuccess && (
          <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => { setRoleTab('buyer'); setErrorMessage(''); }}
              className={`py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                roleTab === 'buyer'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <ShoppingBag size={16} className="text-rural-600" />
              Register as Buyer
            </button>
            <button
              type="button"
              onClick={() => { setRoleTab('producer'); setErrorMessage(''); }}
              className={`py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                roleTab === 'producer'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Users size={16} className="text-forest-600" />
              Register as Rural Producer
            </button>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* PRODUCER SUCCESS CONFIRMATION MODAL STATE */}
        {producerSuccess ? (
          <div className="p-8 bg-amber-50 rounded-3xl border border-amber-200 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center text-3xl mx-auto font-bold">
              ⏳
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Registration Submitted Successfully!</h2>
            <p className="text-xs sm:text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
              Your account is waiting for cooperative verification. An administrator will review your Cooperative Member ID (<strong>{producerData.coop_member_id}</strong>) and activate your product listing capabilities shortly.
            </p>
            <div className="p-3 bg-white rounded-2xl border border-amber-200 text-xs font-bold text-amber-900 inline-block">
              Account Status: PENDING COOPERATIVE VERIFICATION
            </div>
            <div className="pt-4 flex justify-center gap-3">
              <Link
                to="/producer/dashboard"
                className="px-6 py-2.5 bg-rural-700 hover:bg-rural-800 text-white text-xs font-bold rounded-xl shadow"
              >
                Go to Producer Dashboard
              </Link>
            </div>
          </div>
        ) : roleTab === 'buyer' ? (
          /* ========================================================
             BUYER REGISTRATION FORM
             ======================================================== */
          <form onSubmit={handleBuyerSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={buyerData.full_name}
                  onChange={(e) => setBuyerData({ ...buyerData, full_name: e.target.value })}
                  placeholder="e.g. Priya Sundaram"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={buyerData.email}
                  onChange={(e) => setBuyerData({ ...buyerData, email: e.target.value })}
                  placeholder="buyer@example.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={buyerData.phone}
                  onChange={(e) => setBuyerData({ ...buyerData, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Delivery Address</label>
                <input
                  type="text"
                  value={buyerData.address}
                  onChange={(e) => setBuyerData({ ...buyerData, address: e.target.value })}
                  placeholder="Street / Flat / Area"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">City</label>
                <input
                  type="text"
                  value={buyerData.city}
                  onChange={(e) => setBuyerData({ ...buyerData, city: e.target.value })}
                  placeholder="e.g. Chennai"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Pincode</label>
                <input
                  type="text"
                  value={buyerData.pincode}
                  onChange={(e) => setBuyerData({ ...buyerData, pincode: e.target.value })}
                  placeholder="e.g. 600040"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  value={buyerData.password}
                  onChange={(e) => setBuyerData({ ...buyerData, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Confirm Password *</label>
                <input
                  type="password"
                  required
                  value={buyerData.confirm_password}
                  onChange={(e) => setBuyerData({ ...buyerData, confirm_password: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  required
                  checked={buyerData.acceptTerms}
                  onChange={(e) => setBuyerData({ ...buyerData, acceptTerms: e.target.checked })}
                  className="w-4 h-4 text-rural-600 rounded"
                />
                I agree to the Terms of Service & Cooperative Fair Trade Charter
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-rural-600 hover:bg-rural-700 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Creating Buyer Account...' : 'Create Buyer Account'}
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          /* ========================================================
             PRODUCER REGISTRATION FORM
             ======================================================== */
          <form onSubmit={handleProducerSubmit} className="space-y-4">
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <ShieldCheck size={16} className="shrink-0 text-amber-600" />
              <span>
                Producer accounts require cooperative member verification before live product activation.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Full Name (Lead Artisan/Farmer) *</label>
                <input
                  type="text"
                  required
                  value={producerData.full_name}
                  onChange={(e) => setProducerData({ ...producerData, full_name: e.target.value })}
                  placeholder="e.g. Lakshmi Ramasamy"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Business / Guild Name *</label>
                <input
                  type="text"
                  required
                  value={producerData.business_name}
                  onChange={(e) => setProducerData({ ...producerData, business_name: e.target.value })}
                  placeholder="e.g. Lakshmi Organic Farms"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Cooperative Member ID *</label>
                <input
                  type="text"
                  required
                  value={producerData.coop_member_id}
                  onChange={(e) => setProducerData({ ...producerData, coop_member_id: e.target.value })}
                  placeholder="e.g. TN-THN-COOP-089"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Primary Category *</label>
                <select
                  value={producerData.product_category_id}
                  onChange={(e) => setProducerData({ ...producerData, product_category_id: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500 font-medium"
                >
                  <option value="1">Fresh Produce</option>
                  <option value="2">Handicrafts</option>
                  <option value="3">Handloom & Textiles</option>
                  <option value="4">Organic Products</option>
                  <option value="5">Handmade Foods</option>
                  <option value="6">Traditional Products</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={producerData.email}
                  onChange={(e) => setProducerData({ ...producerData, email: e.target.value })}
                  placeholder="producer@ruralcoop.org"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={producerData.phone}
                  onChange={(e) => setProducerData({ ...producerData, phone: e.target.value })}
                  placeholder="+91 9842100000"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Village / Hamlet *</label>
                <input
                  type="text"
                  required
                  value={producerData.village}
                  onChange={(e) => setProducerData({ ...producerData, village: e.target.value })}
                  placeholder="e.g. Chinna Manur"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">District *</label>
                <input
                  type="text"
                  required
                  value={producerData.district}
                  onChange={(e) => setProducerData({ ...producerData, district: e.target.value })}
                  placeholder="e.g. Theni"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">State *</label>
                <input
                  type="text"
                  required
                  value={producerData.state}
                  onChange={(e) => setProducerData({ ...producerData, state: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Pincode *</label>
                <input
                  type="text"
                  required
                  value={producerData.pincode}
                  onChange={(e) => setProducerData({ ...producerData, pincode: e.target.value })}
                  placeholder="625515"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  value={producerData.password}
                  onChange={(e) => setProducerData({ ...producerData, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Confirm Password *</label>
                <input
                  type="password"
                  required
                  value={producerData.confirm_password}
                  onChange={(e) => setProducerData({ ...producerData, confirm_password: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">About your craft / agriculture practice</label>
              <textarea
                rows={3}
                value={producerData.description}
                onChange={(e) => setProducerData({ ...producerData, description: e.target.value })}
                placeholder="Describe your organic cultivation methods, weaving history, or handicraft background..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-forest-700 hover:bg-forest-800 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Submitting Registration...' : 'Submit for Cooperative Verification'}
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Existing account footer */}
        <p className="text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-rural-700 hover:underline">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
};
