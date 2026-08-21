import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, CheckCircle2, Heart, ArrowRight, Package, Clock, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const BuyerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [ordersRes, prodsRes] = await Promise.all([
          api.get('/orders/my-orders'),
          api.get('/products?limit=4')
        ]);
        if (ordersRes.success) setOrders(ordersRes.orders || []);
        if (prodsRes.success) setRecommended(prodsRes.products || []);
      } catch (err) {
        console.error('Failed to load buyer dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const totalOrders = orders.length;
  const inTransitOrders = orders.filter((o) => ['payment_confirmed', 'producer_notified', 'product_packed', 'picked_up', 'out_for_delivery'].includes(o.status)).length;
  const deliveredOrders = orders.filter((o) => o.status === 'delivered').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-rural-700 to-rural-900 rounded-3xl p-6 sm:p-10 text-white shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-rural-100 rounded-full text-xs font-bold backdrop-blur-sm">
            <ShieldCheck size={14} className="text-forest-300" />
            Verified Buyer Account
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Priya'}!
          </h1>
          <p className="text-xs sm:text-sm text-rural-100 max-w-xl">
            You are directly supporting rural cultivators, master weavers, and traditional artisans with 100% fair trade and transparent settlements.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/products"
            className="px-5 py-2.5 bg-white text-rural-900 hover:bg-rural-50 font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2"
          >
            <ShoppingBag size={15} /> Browse Marketplace
          </Link>
          <Link
            to="/buyer/orders"
            className="px-5 py-2.5 bg-rural-800 hover:bg-rural-900 text-white font-bold text-xs rounded-xl border border-rural-600 transition-all flex items-center gap-2"
          >
            <Truck size={15} /> Track Shipments
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center">
            <Package size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Orders</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{totalOrders}</p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Truck size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">In Transit</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{inTransitOrders}</p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Delivered</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{deliveredOrders}</p>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-soft space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Cooperative Rate</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">5%</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Recent Orders</h2>
            <p className="text-xs text-slate-500">Track and manage your direct artisan purchases</p>
          </div>
          <Link
            to="/buyer/orders"
            className="text-xs font-bold text-rural-700 hover:text-rural-900 flex items-center gap-1"
          >
            View All ({orders.length}) <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 space-y-3">
            <p>You haven't placed any orders yet.</p>
            <Link
              to="/products"
              className="inline-block px-4 py-2 bg-rural-600 text-white font-bold rounded-xl"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.slice(0, 3).map((order) => (
              <div
                key={order.id}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-900">{order.order_number}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Ordered on {new Date(order.created_at).toLocaleDateString()} • {order.items?.length || 1} Item(s)
                  </p>
                  <div className="text-xs text-slate-700 font-medium">
                    {order.items?.map((it) => `${it.product_name} (${it.quantity})`).join(', ')}
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">Total</p>
                    <p className="text-sm font-black text-slate-900">₹{order.total_amount}</p>
                  </div>
                  <Link
                    to={`/orders/track/${order.id}`}
                    className="px-4 py-2 bg-white hover:bg-rural-50 text-rural-800 border border-rural-200 text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Track Order →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Artisans & Products */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">Recommended for You</h2>
          <Link to="/products" className="text-xs font-bold text-rural-700 hover:underline">
            Browse All
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommended.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover p-4 block"
            >
              <div className="h-40 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <p className="text-[10px] text-rural-700 font-bold">{product.producer_business_name}</p>
              <h4 className="font-bold text-xs text-slate-900 line-clamp-2 mt-0.5">{product.name}</h4>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                <span className="font-extrabold text-sm text-slate-900">₹{product.price}</span>
                <span className="text-[11px] text-rural-600 font-bold">View →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
