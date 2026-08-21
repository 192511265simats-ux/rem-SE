import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  Package,
  ShoppingBag,
  TrendingUp,
  AlertCircle,
  Award,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      if (res.success) {
        setData(res.dashboard);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-rural-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const COLORS = ['#418B57', '#C85A32', '#D9822B', '#2563EB', '#7C3AED', '#059669'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full text-xs font-bold border border-amber-400/30">
            <Sparkles size={14} className="text-amber-400" />
            Cooperative Administration Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Marketplace Management & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            SDG 8 rural commerce monitoring: oversee verified producers, regulate low commissions, resolve disputes, and analyze fair settlements.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/producers"
            className="px-5 py-2.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2"
          >
            <ShieldCheck size={16} /> Verify Producers ({data?.pendingProducers?.length || 0})
          </Link>
          <Link
            to="/admin/reports"
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition-all"
          >
            View Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <Users size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Producers</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl sm:text-3xl font-black text-slate-900">{data?.producers?.total || 0}</p>
            <span className="text-xs font-bold text-emerald-700">{data?.producers?.approved || 0} verified</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Gross Sales Volume</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            ₹{data?.orders?.gross_sales?.toFixed(0) || '0'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Award size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Coop Fees Collected</p>
          <p className="text-2xl sm:text-3xl font-black text-rural-800">
            ₹{data?.orders?.commission_collected?.toFixed(0) || '0'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
            <AlertCircle size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Open Disputes</p>
          <p className="text-2xl sm:text-3xl font-black text-rose-700">
            {data?.disputes?.open_disputes || 0}
          </p>
        </div>
      </div>

      {/* Recharts Graphical Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Distribution Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-4">
          <h2 className="font-extrabold text-base text-slate-900">Category Sales & Product Distribution</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="product_count" fill="#418B57" name="Products Listed" radius={[6, 6, 0, 0]} />
                <Bar dataKey="total_sold" fill="#C85A32" name="Units Sold" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Producer Verifications Widget */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-base text-slate-900">Pending Producer Verifications</h2>
              <Link to="/admin/producers" className="text-xs font-bold text-rural-700 hover:underline">
                View All →
              </Link>
            </div>

            {!data?.pendingProducers || data.pendingProducers.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-8 text-center">
                All rural producers are up to date and verified!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.pendingProducers.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-xs text-slate-900">{p.business_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.full_name} • {p.village}, {p.district}
                      </p>
                      <p className="text-[10px] font-mono text-rural-700 font-bold">
                        Coop ID: {p.coop_member_id}
                      </p>
                    </div>

                    <Link
                      to="/admin/producers"
                      className="px-3 py-1.5 bg-forest-600 hover:bg-forest-700 text-white text-xs font-bold rounded-xl shadow-sm"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 flex items-center justify-between">
            <span>Platform Commission Rate:</span>
            <span className="font-black text-slate-900 text-sm">{data?.currentCommissionRate || 5.0}% Flat Fee</span>
          </div>
        </div>
      </div>
    </div>
  );
};
