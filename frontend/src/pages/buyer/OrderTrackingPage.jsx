import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Truck,
  Package,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  ChevronRight,
  AlertCircle,
  Play,
  RotateCcw
} from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [currentStage, setCurrentStage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const fetchTracking = async () => {
    try {
      const res = await api.get(`/orders/track/${id}`);
      if (res.success) {
        setOrder(res.order);
        setTimeline(res.timeline || []);
        setCurrentStage(res.currentStageIndex || 1);
      }
    } catch (err) {
      console.error('Failed to load tracking info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
  }, [id]);

  // Demo status advancement helper
  const handleAdvanceStatus = async (nextStatusKey) => {
    setSimulating(true);
    try {
      const res = await api.put(`/orders/${order.id}/status`, {
        status: nextStatusKey,
        notes: `Simulated milestone progression: ${nextStatusKey.replace(/_/g, ' ')}`
      });
      if (res.success) {
        await fetchTracking();
      }
    } catch (err) {
      alert(err.message || 'Status update failed.');
    } finally {
      setSimulating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-rural-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl text-center border border-slate-100 shadow-soft">
        <h2 className="text-xl font-bold text-slate-800">Order not found</h2>
        <Link to="/buyer/orders" className="inline-block mt-4 px-4 py-2 bg-rural-600 text-white text-xs font-bold rounded-xl">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/buyer/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
        <span className="text-xs font-mono font-bold text-slate-400">
          Tracking #{order.tracking_number}
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Order {order.order_number}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.created_at).toLocaleString()} • Estimated Delivery: {order.estimated_delivery ? new Date(order.estimated_delivery).toLocaleDateString() : '2-3 Business Days'}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 block font-medium">Order Total</span>
          <span className="text-2xl font-black text-slate-900">₹{order.total_amount}</span>
        </div>
      </div>

      {/* 7-STAGE VISUAL TIMELINE */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft space-y-8">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">7-Stage Rural Logistics Timeline</h2>
          <p className="text-xs text-slate-500">Direct courier tracking from the rural producer's village to your doorstep</p>
        </div>

        <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
          {timeline.map((item) => {
            const isDone = item.isCompleted;
            const isNow = item.isCurrent;

            return (
              <div key={item.stage} className="relative flex items-start gap-4 group">
                {/* Milestone Node */}
                <div
                  className={`absolute -left-6 sm:-left-8 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                    isNow
                      ? 'bg-forest-600 border-forest-400 text-white ring-4 ring-forest-100 scale-110'
                      : isDone
                      ? 'bg-emerald-500 border-emerald-300 text-white'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 size={16} /> : item.stage}
                </div>

                {/* Milestone Details */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3
                      className={`text-xs sm:text-sm font-extrabold ${
                        isNow ? 'text-forest-700' : isDone ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {item.label}
                    </h3>
                    {isNow && (
                      <span className="px-2 py-0.5 bg-forest-100 text-forest-800 text-[10px] font-bold rounded-full animate-pulse">
                        CURRENT STATUS
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ACADEMIC SIMULATOR CONTROLS */}
        <div className="pt-6 border-t border-slate-100 bg-rural-50/50 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-rural-900">
              <Play size={14} className="text-forest-600" />
              Academic Demo: Real-Time Milestone Advancement Simulator
            </div>
            <span className="text-[10px] text-slate-500">Test live timeline updates</span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={simulating}
              onClick={() => handleAdvanceStatus('producer_notified')}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Stage 3: Producer Notified
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() => handleAdvanceStatus('product_packed')}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Stage 4: Product Packed
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() => handleAdvanceStatus('picked_up')}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Stage 5: Courier Picked Up
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() => handleAdvanceStatus('out_for_delivery')}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Stage 6: Out for Delivery
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() => handleAdvanceStatus('delivered')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm"
            >
              Stage 7: Mark Delivered
            </button>
          </div>
        </div>
      </section>

      {/* Shipment & Order Metadata Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Logistics Information */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Truck size={16} className="text-forest-600" />
            Courier & Logistics Partner
          </h3>
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400">Carrier:</span>
              <span className="font-bold text-slate-800">{order.courier_name || 'Rural Coop Express'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400">Waybill / Tracking:</span>
              <span className="font-mono font-bold text-slate-800">{order.tracking_number}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400">Current Status:</span>
              <span className="font-bold text-forest-700">{order.delivery_status || order.status}</span>
            </div>
            {order.delivery_notes && (
              <div className="pt-2 text-slate-500 italic">
                Notes: "{order.delivery_notes}"
              </div>
            )}
          </div>
        </div>

        {/* Shipping Address */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <MapPin size={16} className="text-rural-600" />
            Destination Delivery Address
          </h3>
          <div className="text-xs text-slate-700 space-y-1">
            <p className="font-bold text-slate-900">{order.recipient_name}</p>
            <p>{order.delivery_address}</p>
            <p>{order.city}, {order.state} - {order.pincode}</p>
            <p className="text-slate-500 pt-1">Phone: {order.recipient_phone}</p>
          </div>
        </div>
      </div>

      {/* Items in this order */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft space-y-4">
        <h3 className="font-extrabold text-sm text-slate-900">Items in this Package</h3>
        <div className="divide-y divide-slate-100">
          {order.items?.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.product_image || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'}
                  alt={item.product_name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{item.product_name}</h4>
                  <p className="text-[11px] text-rural-700">From: {item.producer_business_name} ({item.producer_village})</p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p className="font-bold text-slate-900">₹{item.subtotal}</p>
                <p className="text-[10px] text-slate-400">Qty: {item.quantity}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
