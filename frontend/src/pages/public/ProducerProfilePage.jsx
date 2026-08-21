import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Award, CheckCircle, ShoppingBag, Mail, Phone, Calendar } from 'lucide-react';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { StarRating } from '../../components/common/StarRating';

export const ProducerProfilePage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [producer, setProducer] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const fetchProducer = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/producer/public/${id}`);
        if (res.success) {
          setProducer(res.producer);
          setProducts(res.products || []);
          setReviews(res.reviews || []);
        }
      } catch (err) {
        console.error('Failed to load producer profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducer();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-rural-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!producer) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl text-center border border-slate-100 shadow-soft">
        <h2 className="text-xl font-bold text-slate-800">Producer profile not found</h2>
        <Link to="/products" className="inline-block mt-4 px-4 py-2 bg-rural-600 text-white text-xs font-bold rounded-xl">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Producer Profile Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <img
            src={producer.profile_image || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80'}
            alt={producer.full_name}
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border-4 border-forest-500/20 shadow-md shrink-0"
          />

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
                <ShieldCheck size={14} className="text-emerald-600" />
                Cooperative Verified Producer
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Coop ID: {producer.coop_member_id}
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {producer.business_name}
              </h1>
              <p className="text-sm font-semibold text-rural-700 mt-0.5">
                Lead Entrepreneur: {producer.full_name}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 pt-1">
              <span className="flex items-center gap-1 font-medium">
                <MapPin size={14} className="text-rural-600" />
                {producer.village}, {producer.district}, {producer.state} - {producer.pincode}
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Calendar size={14} className="text-forest-600" />
                Member Since {new Date(producer.created_at).getFullYear()}
              </span>
              <div className="flex items-center gap-1.5">
                <StarRating rating={producer.rating} size={14} />
                <span className="font-bold text-slate-800">{producer.rating}</span>
                <span className="text-slate-400">({producer.total_reviews} reviews)</span>
              </div>
            </div>

            {/* Story */}
            <div className="p-4 bg-rural-50/70 rounded-2xl border border-rural-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1">
              <p className="font-bold text-slate-900 text-xs">About the Artisan & Collective:</p>
              <p>{producer.description || 'Dedicated rural entrepreneur producing authentic heritage goods with fair cooperative backing.'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Producer Catalog */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Products from {producer.business_name} ({products.length})
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
            This producer has not listed active products yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 overflow-hidden bg-slate-100">
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-bold text-rural-700">{product.category_name}</span>
                    <Link to={`/products/${product.id}`}>
                      <h3 className="font-bold text-sm text-slate-900 hover:text-rural-700 line-clamp-2">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1 text-xs">
                      <StarRating rating={product.rating} size={12} />
                      <span className="text-slate-700 font-bold ml-1">{product.rating}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-50 flex items-center justify-between">
                  <span className="font-extrabold text-base text-slate-900">₹{product.price}</span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      addedId === product.id ? 'bg-forest-600 text-white' : 'bg-rural-600 text-white'
                    }`}
                  >
                    {addedId === product.id ? <CheckCircle size={14} /> : <ShoppingBag size={14} />}
                    {addedId === product.id ? 'Added' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customer Reviews for this producer */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900">Community Reviews for this Producer</h2>
        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No customer reviews yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{rev.buyer_name}</span>
                  <StarRating rating={rev.rating} size={12} />
                </div>
                <p className="text-slate-500 font-medium text-[11px]">Product: {rev.product_name}</p>
                <p className="text-slate-600 italic">"{rev.comment}"</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
