import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  PlusCircle,
  Boxes,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Award,
  ArrowRight,
  Clock,
  MapPin
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ProducerDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/producer/dashboard');
      if (res.success) {
        setData(res.dashboard);
      }
    } catch (err) {
      console.error('Failed to load producer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRequestPickup = async (orderId) => {
    try {
      const res = await api.post('/producer/orders/request-pickup', { orderId });
      if (res.success) {
        alert(res.message);
        fetchDashboard();
      }
    } catch (err) {
      alert(err.message || 'Failed to request pickup.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const producer = data?.producer || user?.producer;
  const isApproved = producer?.verification_status === 'approved';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Producer Verification Status Banner */}
      {!isApproved ? (
        <div className="p-6 bg-amber-50 rounded-3xl border-2 border-amber-300 text-amber-900 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-200 text-amber-800 rounded-2xl flex items-center justify-center text-2xl shrink-0 font-bold">
              ⏳
            </div>
            <div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-200/70 rounded-md text-[10px] font-bold uppercase tracking-wider mb-1">
                Awaiting Verification
              </div>
              <h2 className="font-extrabold text-base text-slate-900">
                Producer Account Pending Cooperative Review
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Cooperative Member ID: <strong>{producer?.coop_member_id}</strong>. Once approved by the administrator, your products will be published and available for direct orders.
              </p>
            </div>
          </div>
          <span className="px-4 py-2 bg-amber-200/80 text-amber-900 rounded-xl text-xs font-bold shrink-0 self-start md:self-auto">
            Status: PENDING
          </span>
        </div>
      ) : (
        <div className="p-6 bg-gradient-to-r from-forest-800 to-forest-900 rounded-3xl text-white shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md text-white rounded-full text-xs font-bold">
              <ShieldCheck size={14} className="text-emerald-300" />
              Cooperative Verified Producer ({producer?.coop_member_id})
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {producer?.business_name || 'My Rural Hub'}
            </h1>
            <p className="text-xs sm:text-sm text-forest-200 flex items-center gap-1">
              <MapPin size={13} /> {producer?.village}, {producer?.district}, {producer?.state} • Lead: {producer?.full_name}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/producer/products/new"
              className="px-5 py-3 bg-white text-forest-950 hover:bg-forest-50 font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg transition-all flex items-center gap-2"
            >
              <PlusCircle size={18} className="text-forest-700" /> + Add New Product
            </Link>
          </div>
        </div>
      )}

      {/* Primary KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Gross Sales</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            ₹{data?.totalGrossSales?.toFixed(0) || '0'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Award size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Net Earnings (95%)</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700">
            ₹{data?.totalNetEarnings?.toFixed(0) || '0'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Truck size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Orders</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            {data?.pendingOrders || 0}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Low Stock Alerts</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-600">
            {data?.lowStockCount || 0}
          </p>
        </div>
      </div>

      {/* Quick Access Menu Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/producer/products"
          className="p-5 bg-white rounded-3xl border border-slate-100 shadow-soft hover:border-rural-400 card-hover flex items-center gap-3"
        >
          <Package size={22} className="text-rural-600 shrink-0" />
          <div>
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-900">My Products</h3>
            <p className="text-[11px] text-slate-500">{data?.totalProducts || 0} listed</p>
          </div>
        </Link>

        <Link
          to="/producer/inventory"
          className="p-5 bg-white rounded-3xl border border-slate-100 shadow-soft hover:border-rural-400 card-hover flex items-center gap-3"
        >
          <Boxes size={22} className="text-amber-600 shrink-0" />
          <div>
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-900">Inventory</h3>
            <p className="text-[11px] text-slate-500">Stock & Alerts</p>
          </div>
        </Link>

        <Link
          to="/producer/orders"
          className="p-5 bg-white rounded-3xl border border-slate-100 shadow-soft hover:border-rural-400 card-hover flex items-center gap-3"
        >
          <Truck size={22} className="text-forest-600 shrink-0" />
          <div>
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-900">Orders</h3>
            <p className="text-[11px] text-slate-500">{data?.totalOrders || 0} total</p>
          </div>
        </Link>

        <Link
          to="/producer/settlements"
          className="p-5 bg-white rounded-3xl border border-slate-100 shadow-soft hover:border-rural-400 card-hover flex items-center gap-3"
        >
          <Award size={22} className="text-indigo-600 shrink-0" />
          <div>
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-900">Settlements</h3>
            <p className="text-[11px] text-slate-500">Bank payouts</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders Table */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Incoming Orders for Fulfillment</h2>
            <p className="text-xs text-slate-500">Orders containing your crafts & agricultural goods</p>
          </div>
          <Link to="/producer/orders" className="text-xs font-bold text-forest-700 hover:underline">
            View All Orders →
          </Link>
        </div>

        {!data?.recentOrders || data.recentOrders.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-6">No incoming orders yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentOrders.map((order) => (
              <div key={order.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-900">{order.order_number}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    Buyer: <strong>{order.recipient_name}</strong> ({order.city}) • {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {['payment_confirmed', 'producer_notified'].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => handleRequestPickup(order.id)}
                      className="px-3.5 py-1.5 bg-forest-600 hover:bg-forest-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                    >
                      Request Logistics Pickup 🚚
                    </button>
                  )}
                  <Link
                    to={`/orders/track/${order.id}`}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                  >
                    View Status
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Low Stock Alerts */}
      {data?.lowStockProducts && data.lowStockProducts.length > 0 && (
        <section className="bg-amber-50/60 rounded-3xl p-6 sm:p-8 border border-amber-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-amber-900 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-600" />
              Low Inventory Alert ({data.lowStockProducts.length} items &le; 5 units)
            </h3>
            <Link to="/producer/inventory" className="text-xs font-bold text-amber-800 hover:underline">
              Manage Stock →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.lowStockProducts.map((p) => (
              <div key={p.id} className="p-3 bg-white rounded-2xl border border-amber-200 flex items-center justify-between gap-2 shadow-sm">
                <div className="truncate">
                  <p className="font-bold text-xs text-slate-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-amber-700 font-bold">Only {p.stock_quantity} left in stock</p>
                </div>
                <Link
                  to="/producer/inventory"
                  className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-bold rounded-lg shrink-0"
                >
                  Restock
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
