import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ArrowLeft, Search, Package, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/orders?status=${statusFilter}&search=${encodeURIComponent(search)}`);
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error('Failed to load admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Global Marketplace Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track all transactions, commission cuts, and delivery logistics statuses across the federation
          </p>
        </div>

        <input
          type="text"
          placeholder="Search by order #, buyer, tracking..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No orders found matching filter.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">Order # & Date</th>
                  <th className="p-4 sm:p-5">Buyer</th>
                  <th className="p-4 sm:p-5">Items Breakdown</th>
                  <th className="p-4 sm:p-5">Gross & Commission</th>
                  <th className="p-4 sm:p-5">Status</th>
                  <th className="p-4 sm:p-5 text-right">Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 sm:p-5">
                      <p className="font-mono font-bold text-slate-900 text-xs sm:text-sm">{o.order_number}</p>
                      <p className="text-[11px] text-slate-400">{new Date(o.created_at).toLocaleString()}</p>
                    </td>

                    <td className="p-4 sm:p-5">
                      <p className="font-bold text-slate-900">{o.buyer_name}</p>
                      <p className="text-[11px] text-slate-500">{o.buyer_city}</p>
                    </td>

                    <td className="p-4 sm:p-5 max-w-xs text-slate-600">
                      {o.items?.map((it) => (
                        <div key={it.id} className="truncate">
                          • {it.product_name} ({it.producer_business_name})
                        </div>
                      ))}
                    </td>

                    <td className="p-4 sm:p-5">
                      <p className="font-black text-slate-900">₹{o.total_amount}</p>
                      <p className="text-[10px] text-forest-700 font-bold">Fee: ₹{o.commission_amount}</p>
                    </td>

                    <td className="p-4 sm:p-5">
                      <StatusBadge status={o.status} />
                    </td>

                    <td className="p-4 sm:p-5 text-right">
                      <Link
                        to={`/orders/track/${o.id}`}
                        className="px-3 py-1.5 bg-rural-50 hover:bg-rural-100 text-rural-800 font-bold text-xs rounded-xl border border-rural-200"
                      >
                        Track →
                      </Link>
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
