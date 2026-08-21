import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, ArrowLeft, ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { SimulatedPaymentModal } from '../../components/common/SimulatedPaymentModal';

export const CheckoutPage = () => {
  const { items, subtotal, commissionAmount, deliveryCharge, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [addressData, setAddressData] = useState({
    recipient_name: user?.name || user?.buyer?.full_name || 'Priya Sundaram',
    recipient_phone: user?.phone || '+91 9876543210',
    delivery_address: user?.buyer?.address || 'Flat 4B, Green Meadows, Anna Nagar',
    city: user?.buyer?.city || 'Chennai',
    state: user?.buyer?.state || 'Tamil Nadu',
    pincode: user?.buyer?.pincode || '600040'
  });

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl text-center border border-slate-100 shadow-soft space-y-3">
        <h2 className="text-xl font-bold text-slate-800">Your cart is empty</h2>
        <Link to="/products" className="inline-block px-4 py-2 bg-rural-600 text-white text-xs font-bold rounded-xl">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  const handleOpenPaymentModal = (e) => {
    e.preventDefault();
    if (!addressData.recipient_name || !addressData.recipient_phone || !addressData.delivery_address || !addressData.city || !addressData.pincode) {
      setErrorMsg('Please complete all shipping address fields.');
      return;
    }
    setErrorMsg('');
    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentResult) => {
    setPaymentModalOpen(false);
    setSubmittingOrder(true);

    try {
      const orderPayload = {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        ...addressData,
        payment_method: paymentResult.payment_method,
        payment_details: paymentResult
      };

      const res = await api.post('/orders', orderPayload);
      if (res.success && res.order) {
        clearCart();
        navigate(`/orders/track/${res.order.id}`);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to place order.');
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={14} /> Back to Cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Checkout & Fair Settlement
          </h1>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-forest-700 bg-forest-50 px-3 py-1.5 rounded-full border border-forest-200 font-semibold">
          <Lock size={13} /> Cooperative 256-Bit Encrypted
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Truck size={18} className="text-rural-700" />
            <h2 className="font-extrabold text-base text-slate-900">
              1. Delivery Address & Recipient
            </h2>
          </div>

          <form id="checkout-form" onSubmit={handleOpenPaymentModal} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Recipient Name *</label>
                <input
                  type="text"
                  required
                  value={addressData.recipient_name}
                  onChange={(e) => setAddressData({ ...addressData, recipient_name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={addressData.recipient_phone}
                  onChange={(e) => setAddressData({ ...addressData, recipient_phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Complete Street Address *</label>
              <textarea
                rows={2}
                required
                value={addressData.delivery_address}
                onChange={(e) => setAddressData({ ...addressData, delivery_address: e.target.value })}
                placeholder="House / Flat No., Building Name, Street / Locality"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">City *</label>
                <input
                  type="text"
                  required
                  value={addressData.city}
                  onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">State *</label>
                <input
                  type="text"
                  required
                  value={addressData.state}
                  onChange={(e) => setAddressData({ ...addressData, state: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Pincode *</label>
                <input
                  type="text"
                  required
                  value={addressData.pincode}
                  onChange={(e) => setAddressData({ ...addressData, pincode: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                />
              </div>
            </div>
          </form>

          {/* Delivery Promise */}
          <div className="p-4 bg-rural-50 rounded-2xl border border-rural-200 text-xs text-rural-900 flex items-center gap-3">
            <ShieldCheck size={20} className="text-forest-600 shrink-0" />
            <div>
              <p className="font-bold">Cooperative Doorstep Delivery Promise</p>
              <p className="text-slate-600 text-[11px]">
                Goods are collected directly from verified village workshops and scheduled for delivery in 2-3 business days.
              </p>
            </div>
          </div>
        </div>

        {/* Order Summary & Payment Button */}
        <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-6">
          <h2 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3">
            2. Order Items ({items.length})
          </h2>

          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-2 truncate">
                  <img src={product.image_url} alt={product.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                  <div className="truncate">
                    <p className="font-bold text-slate-800 truncate">{product.name}</p>
                    <p className="text-[10px] text-slate-400">Qty: {quantity}</p>
                  </div>
                </div>
                <span className="font-black text-slate-900 shrink-0">₹{(product.price * quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Cooperative Fee (5%):</span>
              <span className="font-medium text-slate-700">₹{commissionAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Rural Delivery:</span>
              <span className="font-medium text-slate-700">₹{deliveryCharge.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-black text-slate-900">
              <span>Total Payable:</span>
              <span className="text-xl font-black text-rural-800">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={submittingOrder}
            className="w-full py-3.5 bg-rural-600 hover:bg-rural-700 disabled:bg-slate-300 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            {submittingOrder ? 'Placing Order...' : `Proceed to Pay ₹${total.toFixed(2)}`}
            <ArrowRight size={16} />
          </button>
        </aside>
      </div>

      {/* Simulated Payment Gateway Modal */}
      <SimulatedPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        amount={total}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
