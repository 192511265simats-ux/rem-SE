import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowLeft, ShieldCheck, Sparkles, Save, Clock } from 'lucide-react';
import { api } from '../../services/api';

export const CommissionManagementPage = () => {
  const [currentRate, setCurrentRate] = useState(5.0);
  const [history, setHistory] = useState([]);
  const [newRate, setNewRate] = useState('5.0');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testAmount, setTestAmount] = useState(1000);

  const fetchConfig = async () => {
    try {
      const res = await api.get('/admin/commission');
      if (res.success) {
        setCurrentRate(res.currentRate);
        setNewRate(String(res.currentRate));
        setHistory(res.history || []);
      }
    } catch (err) {
      console.error('Failed to load commission config:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/admin/commission', {
        rate_percentage: parseFloat(newRate),
        description: description || `Updated platform fee to ${newRate}% by cooperative administration`
      });
      if (res.success) {
        alert(res.message);
        setDescription('');
        fetchConfig();
      }
    } catch (err) {
      alert(err.message || 'Failed to update commission rate.');
    } finally {
      setSaving(false);
    }
  };

  const simCoopFee = ((testAmount * parseFloat(newRate || currentRate)) / 100).toFixed(2);
  const simArtisanPayout = (testAmount - simCoopFee).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Transparent Commission & Fair Settlement Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure platform operational rates in compliance with SDG 8 decent rural livelihoods
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Rate Setting Form */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award size={18} className="text-rural-700" />
            <h2 className="font-extrabold text-base text-slate-900">
              Configure Cooperative Platform Fee
            </h2>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Platform Commission Percentage (%) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="25"
                  required
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:border-forest-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Effective Date</label>
                <input
                  type="text"
                  readOnly
                  value="Immediate (Today)"
                  className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 cursor-default"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Policy Note / Amendment Reason</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="State the rationale for commission adjustment, e.g. expanded logistics subsidy, village cold-storage fund..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-forest-700 hover:bg-forest-800 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Save size={16} />
              {saving ? 'Updating...' : 'Publish Rate Policy'}
            </button>
          </form>
        </div>

        {/* Live Formula Calculator */}
        <div className="bg-forest-50 p-6 rounded-3xl border border-forest-200 space-y-4 text-xs">
          <div className="flex items-center gap-1.5 font-extrabold text-forest-900">
            <Sparkles size={16} className="text-forest-600" />
            Transparent Settlement Formula
          </div>

          <div className="p-3 bg-white rounded-2xl border border-forest-200 font-mono text-center text-xs text-forest-900 font-bold">
            Gross Order - {newRate || currentRate}% Fee = Net Payout
          </div>

          <div className="space-y-2 pt-2">
            <label className="font-bold text-slate-700 block">Test Simulation Amount (₹):</label>
            <input
              type="number"
              value={testAmount}
              onChange={(e) => setTestAmount(parseFloat(e.target.value) || 0)}
              className="w-full p-2 rounded-xl border border-forest-300 text-xs font-bold bg-white"
            />
          </div>

          <div className="space-y-1.5 text-forest-800 pt-2 border-t border-forest-200">
            <div className="flex justify-between">
              <span>Gross Order:</span>
              <span className="font-bold">₹{testAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-forest-700">
              <span>Cooperative Fee ({newRate}%):</span>
              <span>- ₹{simCoopFee}</span>
            </div>
            <div className="pt-2 border-t border-forest-200 flex justify-between font-black text-sm text-forest-950">
              <span>Net Producer Wire Payout:</span>
              <span className="text-base text-forest-800">₹{simArtisanPayout}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Audit Log */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-4">
        <h3 className="font-extrabold text-base text-slate-900">Commission Policy History</h3>
        <div className="divide-y divide-slate-100">
          {history.map((c) => (
            <div key={c.id} className="py-3 flex items-center justify-between text-xs gap-4">
              <div>
                <span className="font-black text-forest-700 text-sm">{c.rate_percentage}%</span>
                <p className="text-slate-600 text-xs mt-0.5">{c.description || 'Standard Platform Fee'}</p>
              </div>
              <div className="text-right text-[11px] text-slate-400 font-mono">
                {c.effective_date} • By {c.created_by_email || 'Admin'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
