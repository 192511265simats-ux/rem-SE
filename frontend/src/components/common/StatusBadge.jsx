import React from 'react';

export const StatusBadge = ({ status, size = 'sm' }) => {
  const s = String(status || '').toLowerCase().replace(/ /g, '_');

  const configs = {
    // Producer / User verification statuses
    approved: { label: 'Verified Approved', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    active: { label: 'Active', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    pending: { label: 'Pending Verification', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
    rejected: { label: 'Rejected', bg: 'bg-rose-100 text-rose-800 border-rose-300' },
    suspended: { label: 'Suspended', bg: 'bg-slate-200 text-slate-700 border-slate-400' },

    // Order & Delivery statuses
    order_placed: { label: 'Order Placed', bg: 'bg-sky-100 text-sky-800 border-sky-300' },
    payment_confirmed: { label: 'Payment Confirmed', bg: 'bg-blue-100 text-blue-800 border-blue-300' },
    producer_notified: { label: 'Producer Notified', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
    product_packed: { label: 'Product Packed', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
    picked_up: { label: 'Courier Picked Up', bg: 'bg-teal-100 text-teal-800 border-teal-300' },
    out_for_delivery: { label: 'Out for Delivery', bg: 'bg-purple-100 text-purple-800 border-purple-300' },
    delivered: { label: 'Delivered', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    cancelled: { label: 'Cancelled', bg: 'bg-rose-100 text-rose-800 border-rose-300' },
    refunded: { label: 'Refunded', bg: 'bg-slate-100 text-slate-700 border-slate-300' },

    // Payment statuses
    paid: { label: 'Paid', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    failed: { label: 'Failed', bg: 'bg-rose-100 text-rose-800 border-rose-300' },

    // Dispute statuses
    open: { label: 'Open Dispute', bg: 'bg-rose-100 text-rose-800 border-rose-300' },
    under_review: { label: 'Under Review', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
    resolved: { label: 'Resolved', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },

    // Settlement statuses
    processed: { label: 'Processed', bg: 'bg-blue-100 text-blue-800 border-blue-300' }
  };

  const config = configs[s] || { label: status, bg: 'bg-slate-100 text-slate-700 border-slate-300' };
  const sizeClasses = size === 'xs' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${sizeClasses}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {config.label}
    </span>
  );
};
