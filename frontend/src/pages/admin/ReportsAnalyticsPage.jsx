import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft, Printer, Download, Filter, TrendingUp, Award, Users, Package } from 'lucide-react';
import { api } from '../../services/api';

export const ReportsAnalyticsPage = () => {
  const [range, setRange] = useState('this_month');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports?range=${range}`);
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to load analytical reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [range]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 print:p-0">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Reports & Cooperative Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Auditable metrics for sales, producer disbursements, category demand, and SDG 8 impact
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Timeframe Selector */}
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none"
          >
            <option value="today">Today</option>
            <option value="this_week">This Week (Last 7 Days)</option>
            <option value="this_month">This Month (Last 30 Days)</option>
            <option value="this_year">This Year</option>
            <option value="all_time">All Time Cumulative</option>
          </select>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
          >
            <Printer size={14} /> Print Report
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Compiling analytical metrics...</div>
      ) : (
        <div className="space-y-8">
          {/* 1. Sales & Financial Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Gross Volume</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900">
                ₹{data?.salesSummary?.gross_revenue?.toFixed(2) || '0.00'}
              </p>
              <span className="text-[10px] text-slate-400">{data?.salesSummary?.total_orders || 0} orders processed</span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Producer Value</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700">
                ₹{data?.salesSummary?.product_sales?.toFixed(2) || '0.00'}
              </p>
              <span className="text-[10px] text-emerald-600 font-bold">Direct Artisan Share</span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Coop Commission</p>
              <p className="text-2xl sm:text-3xl font-black text-rural-800">
                ₹{data?.salesSummary?.total_commission?.toFixed(2) || '0.00'}
              </p>
              <span className="text-[10px] text-slate-400">Platform operational pool</span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Avg Order Value</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900">
                ₹{data?.salesSummary?.average_order_value?.toFixed(2) || '0.00'}
              </p>
              <span className="text-[10px] text-slate-400">Per buyer basket</span>
            </div>
          </div>

          {/* 2. Category Performance Table */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-4">
            <h2 className="font-extrabold text-base text-slate-900">Category Demand & Revenue Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="p-3 sm:p-4">Category Name</th>
                    <th className="p-3 sm:p-4">Products Listed</th>
                    <th className="p-3 sm:p-4">Units Sold</th>
                    <th className="p-3 sm:p-4 text-right">Revenue Generated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data?.categoryPerformance?.map((c, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-3 sm:p-4 font-bold text-slate-900">{c.category_name}</td>
                      <td className="p-3 sm:p-4 text-slate-600">{c.total_products} items</td>
                      <td className="p-3 sm:p-4 font-semibold text-slate-800">{c.units_sold} units</td>
                      <td className="p-3 sm:p-4 text-right font-black text-slate-900">₹{c.revenue.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Top Producer Performance */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-4">
            <h2 className="font-extrabold text-base text-slate-900">Rural Producer Performance & Payout Audit</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="p-3 sm:p-4">Producer / Business</th>
                    <th className="p-3 sm:p-4">Village Origin</th>
                    <th className="p-3 sm:p-4">Units Sold</th>
                    <th className="p-3 sm:p-4">Gross Sales</th>
                    <th className="p-3 sm:p-4">Coop 5% Fee</th>
                    <th className="p-3 sm:p-4 text-right">Net Wire Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data?.producerPerformance?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="p-3 sm:p-4">
                        <p className="font-bold text-slate-900">{p.business_name}</p>
                        <p className="text-[11px] text-slate-500">{p.full_name}</p>
                      </td>
                      <td className="p-3 sm:p-4 text-slate-600">{p.village}, {p.district}</td>
                      <td className="p-3 sm:p-4 font-bold text-slate-800">{p.total_units_sold} units</td>
                      <td className="p-3 sm:p-4 font-bold text-slate-900">₹{p.gross_sales.toFixed(2)}</td>
                      <td className="p-3 sm:p-4 text-slate-500">- ₹{p.commission_paid.toFixed(2)}</td>
                      <td className="p-3 sm:p-4 text-right font-black text-emerald-700 text-sm">
                        ₹{p.net_payout.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
