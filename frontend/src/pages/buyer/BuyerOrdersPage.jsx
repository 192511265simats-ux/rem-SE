import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Star, AlertCircle, CheckCircle, Package, ExternalLink, X, MessageSquare, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StarRating } from '../../components/common/StarRating';

export const BuyerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Dispute Modal State
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeOrderId, setDisputeOrderId] = useState(null);
  const [disputeReason, setDisputeReason] = useState('Package damaged in transit');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);
  const [disputeSuccess, setDisputeSuccess] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/my-orders');
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? Stock will be restored to the artisan.')) return;
    try {
      const res = await api.put(`/orders/${orderId}/cancel`);
      if (res.success) {
        alert(res.message);
        fetchOrders();
      }
    } catch (err) {
      alert(err.message || 'Failed to cancel order.');
    }
  };

  const handleOpenReview = (product, orderId) => {
    setReviewProduct(product);
    setReviewOrderId(orderId);
    setRating(5);
    setComment('');
    setReviewSuccess('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        product_id: reviewProduct.product_id,
        order_id: reviewOrderId,
        rating,
        comment
      });
      if (res.success) {
        setReviewSuccess(res.message);
        setTimeout(() => {
          setReviewModalOpen(false);
          fetchOrders();
        }, 1500);
      }
    } catch (err) {
      alert(err.message || 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleOpenDispute = (orderId) => {
    setDisputeOrderId(orderId);
    setDisputeDesc('');
    setDisputeSuccess('');
    setDisputeModalOpen(true);
  };

  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    setDisputeSubmitting(true);
    try {
      const res = await api.post('/disputes', {
        order_id: disputeOrderId,
        reason: disputeReason,
        description: disputeDesc
      });
      if (res.success) {
        setDisputeSuccess(res.message);
        setTimeout(() => {
          setDisputeModalOpen(false);
          fetchOrders();
        }, 1500);
      }
    } catch (err) {
      alert(err.message || 'Failed to raise dispute.');
    } finally {
      setDisputeSubmitting(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'in_transit') {
      return ['payment_confirmed', 'producer_notified', 'product_packed', 'picked_up', 'out_for_delivery'].includes(o.status);
    }
    if (activeTab === 'delivered') return o.status === 'delivered';
    if (activeTab === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Orders & Deliveries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track live delivery timelines, submit reviews, and manage direct rural orders
          </p>
        </div>
        <Link
          to="/products"
          className="px-4 py-2.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow-sm self-start sm:self-auto"
        >
          + Continue Shopping
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          All Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('in_transit')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'in_transit'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          In Transit
        </button>
        <button
          onClick={() => setActiveTab('delivered')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'delivered'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          Delivered
        </button>
        <button
          onClick={() => setActiveTab('cancelled')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'cancelled'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-soft space-y-3">
          <p className="text-xs text-slate-400">No orders found in this tab.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden space-y-4"
            >
              {/* Order Header */}
              <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Order Number</span>
                    <span className="font-mono font-black text-sm text-slate-900">{order.order_number}</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Date</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="text-sm font-black text-slate-900">₹{order.total_amount}</span>
                </div>
              </div>

              {/* Order Items */}
              <div className="px-6 divide-y divide-slate-100">
                {order.items?.map((item) => (
                  <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.product_image || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'}
                        alt={item.product_name}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900">{item.product_name}</h4>
                        <p className="text-xs text-rural-700 font-semibold">
                          Artisan: {item.producer_business_name} ({item.producer_village})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Qty: {item.quantity} {item.product_unit} × ₹{item.unit_price} = ₹{item.subtotal}
                        </p>
                      </div>
                    </div>

                    {/* If delivered, allow review */}
                    {order.status === 'delivered' && (
                      <div>
                        {item.user_review_rating ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-200 text-xs font-bold text-amber-800">
                            <span>Your Rating:</span>
                            <StarRating rating={item.user_review_rating} size={13} />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenReview(item, order.id)}
                            className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                          >
                            <Star size={13} className="text-amber-600" />
                            Write Review
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Order Footer & Actions */}
              <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <span className="font-bold">Shipment Delivery:</span> {order.delivery_address}, {order.city} - {order.pincode}
                </div>

                <div className="flex items-center gap-2">
                  {['order_placed', 'payment_confirmed'].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.id)}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors"
                    >
                      Cancel Order
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenDispute(order.id)}
                    className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
                  >
                    Raise Dispute
                  </button>

                  <Link
                    to={`/orders/track/${order.id}`}
                    className="px-4 py-2 bg-rural-600 hover:bg-rural-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <Truck size={14} />
                    Track 7-Stage Delivery →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Submission Modal */}
      {reviewModalOpen && reviewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">Write Verified Review</h3>
              <button onClick={() => setReviewModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              For product: <strong>{reviewProduct.product_name}</strong>
            </p>

            {reviewSuccess ? (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                <CheckCircle size={16} /> {reviewSuccess}
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Rating (1 to 5 Stars)</label>
                  <div className="py-1">
                    <StarRating rating={rating} size={24} interactive onRatingChange={(r) => setRating(r)} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Your Review / Artisan Feedback</label>
                  <textarea
                    rows={4}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Describe product quality, texture, taste, or your experience supporting this rural creator..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full py-2.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow transition-all"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Verified Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {disputeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">Raise Cooperative Dispute</h3>
              <button onClick={() => setDisputeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {disputeSuccess ? (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                <CheckCircle size={16} /> {disputeSuccess}
              </div>
            ) : (
              <form onSubmit={handleSubmitDispute} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Dispute Reason</label>
                  <select
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                  >
                    <option value="Package damaged in transit">Package damaged in transit</option>
                    <option value="Item not as described">Item not as described</option>
                    <option value="Delivery delay issue">Delivery delay issue</option>
                    <option value="Incorrect item received">Incorrect item received</option>
                    <option value="Other grievance">Other grievance</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Details & Explanation</label>
                  <textarea
                    rows={4}
                    required
                    value={disputeDesc}
                    onChange={(e) => setDisputeDesc(e.target.value)}
                    placeholder="Provide detailed information so the cooperative admin can mediate..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-rural-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={disputeSubmitting}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-all"
                >
                  {disputeSubmitting ? 'Submitting...' : 'Submit to Cooperative Admin'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
