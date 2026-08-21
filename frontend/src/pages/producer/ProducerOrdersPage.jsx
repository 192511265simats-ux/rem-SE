import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, CheckCircle2, Clock, MapPin, Package, ArrowLeft, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ProducerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/producer/orders');
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error('Failed to load producer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRequestPickup = async (orderId) => {
    try {
      const res = await api.post('/producer/orders/request-pickup', { orderId });
      if (res.success) {
        alert(res.message);
        fetchOrders();
      }
    } catch (err) {
      alert(err.message || 'Failed to request pickup.');
    }
  };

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
            Incoming Orders & Logistics Fulfillment
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Accept buyer orders, pack goods in eco-packaging, and request cooperative courier pickup
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading incoming orders...</div>
      ) : orders.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400 space-y-2">
          <Truck size={36} className="text-slate-300 mx-auto" />
          <p className="font-bold text-slate-700">No incoming orders at the moment.</p>
          <p>Orders from urban buyers will appear here automatically.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const isReadyForPickup = ['payment_confirmed', 'producer_notified'].includes(order.order_status);
            const isPacked = ['product_packed', 'picked_up', 'out_for_delivery', 'delivered'].includes(order.order_status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-soft p-6 sm:p-8 space-y-6"
              >
                {/* Top Info */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-slate-900">{order.order_number}</span>
                      <StatusBadge status={order.order_status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Ordered on {new Date(order.created_at).toLocaleString()} • Recipient: <strong>{order.recipient_name}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">My Order Items Value</span>
                    <span className="text-lg font-black text-forest-700">₹{order.my_subtotal?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Items in this order */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {order.items?.map((item) => (
                    <div key={item.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="truncate">
                        <p className="font-extrabold text-xs text-slate-900 truncate">{item.product_name}</p>
                        <p className="text-[11px] text-slate-500">
                          Qty: <strong>{item.quantity} {item.product_unit}</strong> × ₹{item.unit_price} = ₹{item.subtotal}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Logistics Action Section */}
                <div className="p-4 bg-rural-50/70 rounded-2xl border border-rural-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin size={14} className="text-rural-700" />
                      Ship To Destination: {order.city}, {order.state} - {order.pincode}
                    </p>
                    <p className="text-slate-600">
                      Tracking #{order.tracking_number} • Courier: Rural Coop Express
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {isReadyForPickup && (
                      <button
                        type="button"
                        onClick={() => handleRequestPickup(order.id)}
                        className="px-4 py-2.5 bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                      >
                        <Package size={15} /> Pack & Request Pickup 🚚
                      </button>
                    )}

                    {isPacked && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl">
                        <CheckCircle2 size={15} /> Pickup Scheduled / In-Transit
                      </div>
                    )}

                    <Link
                      to={`/orders/track/${order.id}`}
                      className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200"
                    >
                      Track Order Timeline
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
