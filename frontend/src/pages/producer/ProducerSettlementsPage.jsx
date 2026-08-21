import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, Landmark, TrendingUp, ShieldCheck, ArrowLeft, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ProducerSettlementsPage = () => {
  const [settlements, setSettlements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettlements = async () => {
      try {
        const res = await api.get('/producer/settlements');
        if (res.success) {
          setSettlements(res.settlements || []);
          setSummary(res.summary);
        }
      } catch (err) {
        console.error('Failed to load settlements:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettlements();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/producer/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Settlement Ledger & Bank Payouts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Transparent 95% revenue distribution ledger under Cooperative Fair Trade Charter
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Gross Sales</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            ₹{summary?.total_gross?.toFixed(2) || '0.00'}
          </p>
          <span className="text-[10px] text-slate-400">Total volume generated</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Coop Fee (5%)</p>
          <p className="text-2xl sm:text-3xl font-black text-rural-700">
            ₹{summary?.total_commission?.toFixed(2) || '0.00'}
          </p>
          <span className="text-[10px] text-slate-400">Fixed cooperative platform fee</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Net Earnings</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700">
            ₹{summary?.total_net?.toFixed(2) || '0.00'}
          </p>
          <span className="text-[10px] text-emerald-600 font-bold">95% Direct Artisan Share</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-1">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Payout</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-600">
            ₹{summary?.pending_amount?.toFixed(2) || '0.00'}
          </p>
          <span className="text-[10px] text-amber-700 font-medium">Releasing on delivery</span>
        </div>
      </div>

      {/* Settlements Table */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading financial ledger...</div>
      ) : settlements.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No settlement transactions yet.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">Order Reference</th>
                  <th className="p-4 sm:p-5">Gross Amount</th>
                  <th className="p-4 sm:p-5">5% Coop Fee</th>
                  <th className="p-4 sm:p-5">Net Payout (95%)</th>
                  <th className="p-4 sm:p-5">Settlement Status</th>
                  <th className="p-4 sm:p-5">Disbursement Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {settlements.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 sm:p-5">
                      <p className="font-mono font-bold text-slate-900 text-xs sm:text-sm">{s.order_number}</p>
                      <p className="text-[10px] text-slate-400">{new Date(s.created_at).toLocaleDateString()}</p>
                    </td>

                    <td className="p-4 sm:p-5 font-extrabold text-slate-900">
                      ₹{s.gross_amount.toFixed(2)}
                    </td>

                    <td className="p-4 sm:p-5 text-slate-600">
                      - ₹{s.commission_deducted.toFixed(2)}
                    </td>

                    <td className="p-4 sm:p-5 font-black text-emerald-700 text-sm">
                      ₹{s.net_settlement_amount.toFixed(2)}
                    </td>

                    <td className="p-4 sm:p-5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          s.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.status === 'paid' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {s.status === 'paid' ? 'Paid to Bank' : 'Pending Delivery'}
                      </span>
                    </td>

                    <td className="p-4 sm:p-5 font-mono text-slate-500 text-[11px]">
                      {s.reference_id || 'PENDING-TRANS-BATCH'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
