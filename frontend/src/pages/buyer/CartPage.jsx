import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const CartPage = () => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    commissionAmount,
    deliveryCharge,
    total,
    itemCount
  } = useCart();

  const navigate = useNavigate();
  const artisanTotalShare = (subtotal * 0.95).toFixed(2);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 sm:p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-soft space-y-4">
        <div className="w-16 h-16 bg-rural-100 rounded-full flex items-center justify-center text-rural-600 text-3xl mx-auto">
          🛒
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Explore farm produce, authentic handloom textiles, and village crafts direct from verified rural producers.
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <ShoppingBag size={16} /> Browse Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review your direct rural artisan selections
          </p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-rural-700 uppercase tracking-wide">
                    {product.category_name}
                  </span>
                  <Link to={`/products/${product.id}`}>
                    <h3 className="font-bold text-sm text-slate-900 hover:text-rural-700 leading-snug line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-500">
                    Artisan: <span className="font-semibold text-slate-800">{product.producer_business_name}</span>
                  </p>
                  <p className="text-xs font-bold text-slate-900">
                    ₹{product.price} <span className="text-[10px] text-slate-400 font-normal">/{product.unit}</span>
                  </p>
                </div>
              </div>

              {/* Quantity Controls & Subtotal */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 font-bold text-xs"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-bold text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 font-bold text-xs"
                  >
                    +
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-sm font-black text-slate-900 block">
                    ₹{(product.price * quantity).toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(product.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-bold text-rural-700 hover:underline"
            >
              <ArrowLeft size={14} /> Add more authentic items from marketplace
            </Link>
          </div>
        </div>

        {/* Price Breakdown Sidebar */}
        <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-6">
          <h2 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3">
            Order & Commission Summary
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal:</span>
              <span className="font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                <span>Cooperative Platform Fee (5%):</span>
              </span>
              <span className="font-medium text-slate-700">₹{commissionAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Rural Delivery Logistics:</span>
              <span className="font-medium text-slate-700">₹{deliveryCharge.toFixed(2)}</span>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-black text-slate-900">
              <span>Grand Total:</span>
              <span className="text-xl font-black text-rural-800">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* SDG 8 Direct Impact Box */}
          <div className="p-4 bg-forest-50/80 rounded-2xl border border-forest-200 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-forest-900">
              <Sparkles size={14} className="text-forest-600" />
              SDG 8 Direct Impact
            </div>
            <p className="text-forest-800 text-[11px] leading-relaxed">
              <strong className="font-black text-forest-900">₹{artisanTotalShare}</strong> directly reaches the registered rural artisans and farmers for this order.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 bg-rural-600 hover:bg-rural-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </button>
        </aside>
      </div>
    </div>
  );
};
