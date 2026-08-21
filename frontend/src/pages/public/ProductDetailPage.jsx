import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Truck,
  RotateCcw,
  CheckCircle,
  ShoppingBag,
  Heart,
  Share2,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { StarRating } from '../../components/common/StarRating';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedAlert, setAddedAlert] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        if (res.success) {
          setProduct(res.product);
          setReviews(res.reviews || []);
          setRelated(res.related || []);
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-rural-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-slate-100 shadow-soft">
        <h2 className="text-xl font-bold text-slate-800">Product not found</h2>
        <p className="text-xs text-slate-500 mt-2">This product might have been removed or is unavailable.</p>
        <Link to="/products" className="inline-block mt-4 px-4 py-2 bg-rural-600 text-white text-xs font-bold rounded-xl">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedAlert(true);
    setTimeout(() => setAddedAlert(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  // 95% Producer payout calculation
  const artisanEarning = (product.price * 0.95).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-rural-700">Home</Link>
        <ChevronRight size={12} />
        <Link to="/products" className="hover:text-rural-700">Products</Link>
        <ChevronRight size={12} />
        <span className="text-slate-400">{product.category_name}</span>
        <ChevronRight size={12} />
        <span className="font-bold text-slate-800 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* Left Image & Trust Badges */}
        <div className="space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-soft aspect-square">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow">
              {product.category_name}
            </div>
            <div className="absolute top-4 right-4 bg-forest-700 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow">
              <ShieldCheck size={14} /> Cooperative Verified
            </div>
          </div>

          {/* Value Props Strip */}
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-1">
              <Sparkles size={18} className="text-amber-500 mx-auto" />
              <p className="font-bold text-slate-800 text-[11px]">100% Authentic</p>
              <p className="text-[10px] text-slate-400">Direct village craft</p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-1">
              <Truck size={18} className="text-forest-600 mx-auto" />
              <p className="font-bold text-slate-800 text-[11px]">Rural Express</p>
              <p className="text-[10px] text-slate-400">Doorstep delivery</p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-1">
              <ShieldCheck size={18} className="text-sky-600 mx-auto" />
              <p className="font-bold text-slate-800 text-[11px]">Fair Trade</p>
              <p className="text-[10px] text-slate-400">SDG 8 Aligned</p>
            </div>
          </div>
        </div>

        {/* Right Product Details & Action Panel */}
        <div className="space-y-6">
          {/* Title & Ratings */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1">
                <StarRating rating={product.rating} size={16} />
                <span className="text-sm font-bold text-slate-800 ml-1">{product.rating}</span>
              </div>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-rural-700">
                {product.review_count} Verified Customer Reviews
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Price Box with SDG 8 Transparent Earning Breakdown */}
          <div className="p-5 bg-rural-50/70 rounded-3xl border border-rural-200/80 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900">₹{product.price}</span>
              <span className="text-xs font-medium text-slate-500">per {product.unit} (inclusive of all taxes)</span>
            </div>

            <div className="p-3 bg-white rounded-2xl border border-rural-200 text-xs text-slate-700 space-y-1.5 shadow-sm">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5 text-forest-800">
                  <Sparkles size={14} className="text-forest-600" />
                  Direct Rural Producer Earning:
                </span>
                <span className="font-bold text-forest-700">₹{artisanEarning} (95%)</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Cooperative Platform Fee:</span>
                <span>₹{(product.price * 0.05).toFixed(2)} (5%)</span>
              </div>
            </div>
          </div>

          {/* Producer Card with Link */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <img
                src={product.producer_image || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80'}
                alt={product.producer_business_name}
                className="w-12 h-12 rounded-xl object-cover border border-forest-400"
              />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Produced By</p>
                <Link
                  to={`/producer/profile/${product.producer_id}`}
                  className="text-sm font-bold text-slate-900 hover:text-rural-700 transition-colors block leading-tight"
                >
                  {product.producer_business_name}
                </Link>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} className="text-rural-600" />
                  {product.producer_village}, {product.producer_district}
                </p>
              </div>
            </div>

            <Link
              to={`/producer/profile/${product.producer_id}`}
              className="px-3 py-1.5 bg-rural-100 hover:bg-rural-200 text-rural-800 text-xs font-bold rounded-xl transition-colors shrink-0"
            >
              View Artisan
            </Link>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-slate-900">About this Product</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Quantity and CTA Buttons */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700">Select Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-extrabold text-slate-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock_quantity <= 0}
                className="flex-1 py-3.5 bg-rural-600 hover:bg-rural-700 disabled:bg-slate-300 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <ShoppingBag size={18} />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock_quantity <= 0}
                className="flex-1 py-3.5 bg-forest-700 hover:bg-forest-800 disabled:bg-slate-300 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                Buy Now
              </button>
            </div>

            {addedAlert && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <CheckCircle size={16} /> Added {quantity} unit(s) of "{product.name}" to cart!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verified Reviews Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Verified Customer Reviews</h2>
            <p className="text-xs text-slate-500 mt-0.5">Reviews submitted exclusively by confirmed buyers after order delivery</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-3xl font-black text-slate-900">{product.rating}</div>
            <div>
              <StarRating rating={product.rating} size={16} />
              <p className="text-[10px] text-slate-400">{reviews.length} ratings</p>
            </div>
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-6">
            No reviews yet for this product. Be the first to order and leave a review!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-xs text-slate-800 block">{rev.buyer_name}</span>
                    <span className="text-[10px] text-slate-400">{rev.buyer_city || 'Verified Buyer'}</span>
                  </div>
                  <StarRating rating={rev.rating} size={13} />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  "{rev.comment}"
                </p>
                <p className="text-[10px] text-slate-400 pt-1">
                  {new Date(rev.created_at).toLocaleDateString()} • Verified Delivered Purchase
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900">Related Products from this Artisan & Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((rel) => (
              <Link
                key={rel.id}
                to={`/products/${rel.id}`}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover p-4 block"
              >
                <div className="h-44 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                  <img src={rel.image_url} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <p className="text-[10px] text-rural-700 font-bold">{rel.category_name}</p>
                <h4 className="font-bold text-xs text-slate-900 line-clamp-2 mt-0.5">{rel.name}</h4>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                  <span className="font-extrabold text-sm text-slate-900">₹{rel.price}</span>
                  <span className="text-[11px] text-rural-600 font-bold group-hover:underline">View →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
