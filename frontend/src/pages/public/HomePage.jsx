import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Award,
  HeartHandshake,
  TrendingUp,
  Leaf,
  Sparkles,
  Users,
  CheckCircle,
  Star,
  ShoppingBag
} from 'lucide-react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { StarRating } from '../../components/common/StarRating';

export const HomePage = () => {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [addedProductId, setAddedProductId] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=8')
        ]);
        if (catRes.success) setCategories(catRes.categories);
        if (prodRes.success) setFeaturedProducts(prodRes.products);
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const handleQuickAdd = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1500);
  };

  // Curated Featured Producers
  const featuredProducers = [
    {
      id: 1,
      name: 'Lakshmi Ramasamy',
      business: 'Lakshmi Organic Farms',
      village: 'Chinna Manur, Theni',
      category: 'Fresh Organic Produce',
      experience: '12 yrs Native Farming',
      image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
      rating: 4.9,
      story: 'Cultivates native millets and organic tomatoes using natural vermiculture and heirloom seeds.'
    },
    {
      id: 3,
      name: 'Meena Soundararajan',
      business: 'Meena Handloom Weavers Guild',
      village: 'Siru Kaveripakkam, Kanchipuram',
      category: 'Pure Cotton Handloom Sarees',
      experience: '20+ Women Artisans Collective',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      rating: 5.0,
      story: 'Traditional wooden pit-loom weavers creating herbal vegetable-dyed pure cotton sarees.'
    },
    {
      id: 4,
      name: 'Selvam Natarajan',
      business: 'Selvam Rural Foods & Cold Press',
      village: 'Kodumudi, Erode',
      category: 'Wood-Pressed Oils & Honey',
      experience: 'Heritage Vaagai Cold Press',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      rating: 4.9,
      story: 'Extracts pure unrefined sesame oils and sources raw Western Ghats forest honey ethically.'
    },
    {
      id: 2,
      name: 'Murugan Velayutham',
      business: 'Murugan Handicrafts & Terracotta',
      village: 'Swamimalai, Thanjavur',
      category: 'Terracotta Cookware & Brass',
      experience: 'Master Sculptor',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      rating: 4.8,
      story: 'Crafts eco-friendly earthen clay cooking pots that naturally retain food minerals.'
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-rural-900 via-slate-900 to-forest-950 text-white shadow-2xl p-8 sm:p-14 lg:p-20">
          {/* Background Decorative Blur */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-rural-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-forest-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-6">
            {/* Top Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-500/20 border border-forest-400/30 text-forest-300 text-xs font-bold tracking-wide">
              <Sparkles size={14} className="text-amber-400" />
              <span>Cooperative-Owned Rural Marketplace</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              {t('heroTitle')}
            </h1>

            {/* Subtitle */}
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              {t('heroSubtitle')}
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="pt-2 max-w-2xl">
              <div className="flex flex-col sm:flex-row gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-lg">
                <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-white rounded-xl text-slate-800">
                  <Search size={20} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span>Search</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                to="/products"
                className="px-6 py-3.5 bg-white text-slate-900 hover:bg-rural-100 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <ShoppingBag size={18} className="text-rural-700" />
                {t('shopProducts')}
              </Link>
              <Link
                to="/register"
                className="px-6 py-3.5 bg-forest-600/80 hover:bg-forest-600 text-white font-extrabold text-xs sm:text-sm rounded-xl border border-forest-400/40 transition-all flex items-center gap-2"
              >
                <Users size={18} />
                {t('becomeProducer')}
              </Link>
            </div>

            {/* Trust Metrics */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/10 text-slate-300 text-xs">
              <div>
                <p className="text-xl sm:text-2xl font-black text-amber-400">100%</p>
                <p className="text-[11px] text-slate-400">Direct Farmer Revenue</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-forest-400">5%</p>
                <p className="text-[11px] text-slate-400">Transparent Platform Fee</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-sky-400">SDG 8</p>
                <p className="text-[11px] text-slate-400">Decent Work Certified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-forest-700 uppercase tracking-widest block">
              Authentic Rural Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Explore by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-rural-700 hover:text-rural-900 flex items-center gap-1 group"
          >
            View All Categories <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover p-3 text-center flex flex-col items-center"
            >
              <div className="w-full h-28 rounded-xl overflow-hidden mb-3 bg-slate-100">
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-rural-700 transition-colors">
                {cat.name}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">
                {cat.product_count || 'Featured'} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (FAIR VISIBILITY) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full text-[11px] font-bold mb-2">
              <Award size={13} /> Fair Visibility Guarantee
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('featuredProducts')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Equal exposure for village producers without pay-to-rank sponsorship
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-rural-700 hover:text-rural-900 flex items-center gap-1 group"
          >
            Explore Catalog <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-800 shadow-sm">
                    {product.category_name}
                  </div>
                  <div className="absolute top-3 right-3 bg-forest-700 text-white px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 shadow-sm">
                    <ShieldCheck size={11} /> Verified
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-rural-700 truncate max-w-[150px]">
                      {product.producer_business_name}
                    </span>
                    <span className="truncate max-w-[100px]">{product.producer_village}</span>
                  </div>

                  <Link to={`/products/${product.id}`}>
                    <h3 className="font-bold text-sm text-slate-900 hover:text-rural-700 transition-colors line-clamp-2 leading-snug">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center gap-1 pt-1">
                    <StarRating rating={product.rating} size={13} />
                    <span className="text-[11px] font-bold text-slate-700 ml-1">{product.rating}</span>
                    <span className="text-[10px] text-slate-400">({product.review_count})</span>
                  </div>
                </div>
              </div>

              {/* Bottom Price & Add */}
              <div className="px-5 pb-5 pt-2 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Price</span>
                  <span className="text-base font-extrabold text-slate-900">₹{product.price}</span>
                  <span className="text-[10px] text-slate-500 ml-1">/{product.unit}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(product, e)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    addedProductId === product.id
                      ? 'bg-forest-600 text-white shadow'
                      : 'bg-rural-600 hover:bg-rural-700 text-white shadow-sm'
                  }`}
                >
                  {addedProductId === product.id ? (
                    <>
                      <CheckCircle size={14} /> Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={14} /> Add to Cart
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED RURAL ENTREPRENEURS SPOTLIGHT */}
      <section className="bg-rural-100/60 py-16 px-4 sm:px-6 lg:px-8 border-y border-rural-200/60">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-rural-700 uppercase tracking-widest">
              Meet the Masters Behind the Craft
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('featuredProducers')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              When you buy from our marketplace, 95% of the transaction amount directly reaches these rural community pioneers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducers.map((producer) => (
              <div
                key={producer.id}
                className="bg-white rounded-3xl p-6 border border-rural-200/70 shadow-soft hover:shadow-elevated card-hover flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={producer.image}
                      alt={producer.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-forest-500/30"
                    />
                    <div>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-[9px] font-bold">
                        <ShieldCheck size={10} /> Verified
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 mt-1">{producer.name}</h3>
                      <p className="text-[11px] text-rural-700 font-semibold">{producer.village}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                    "{producer.story}"
                  </p>

                  <div className="space-y-1 text-xs">
                    <p className="text-slate-500 text-[11px]">Specialty:</p>
                    <p className="font-bold text-slate-800">{producer.category}</p>
                  </div>
                </div>

                <Link
                  to={`/producer/profile/${producer.id}`}
                  className="w-full py-2.5 text-center rounded-xl bg-rural-50 hover:bg-rural-100 text-rural-800 text-xs font-bold border border-rural-200 transition-colors block"
                >
                  View Producer Profile & Goods →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
          <span className="text-xs font-bold text-forest-700 uppercase tracking-widest">
            Fair Direct Trade Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            How Rural Marketplace Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center font-black text-lg mx-auto">
              1
            </div>
            <h3 className="font-bold text-sm text-slate-900">Cooperative Verification</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Rural producers register with cooperative member IDs and are vetted by administrators for authenticity.
            </p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center font-black text-lg mx-auto">
              2
            </div>
            <h3 className="font-bold text-sm text-slate-900">Direct Listing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Artisans set fair prices directly with image-first simplified interfaces and fair visibility algorithm.
            </p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center font-black text-lg mx-auto">
              3
            </div>
            <h3 className="font-bold text-sm text-slate-900">Rural Logistics Pickup</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Orders trigger automated rural logistics pickup and real-time 7-stage tracking to buyers' doorsteps.
            </p>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rural-100 text-rural-700 flex items-center justify-center font-black text-lg mx-auto">
              4
            </div>
            <h3 className="font-bold text-sm text-slate-900">Transparent Settlement</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              95% gross funds are disbursed directly into the rural entrepreneur's bank account with 0 hidden cuts.
            </p>
          </div>
        </div>
      </section>

      {/* 6. SDG 8 SPOTLIGHT SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-slate-900 rounded-3xl text-white p-8 sm:p-14 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400 text-slate-900 text-xs font-black rounded-lg">
                UN SUSTAINABLE DEVELOPMENT GOAL 8
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Decent Work & Inclusive Economic Growth
              </h2>
              <p className="text-forest-100 text-xs sm:text-sm leading-relaxed max-w-2xl">
                Traditional supply chains siphon away 30% to 50% of the product price into commercial middlemen hands. 
                Our platform provides digital tools, direct market access, and low cooperative fees to build sustainable 
                rural livelihoods and preserve indigenous crafts.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                  <p className="font-bold text-sm text-amber-300">Target 8.2</p>
                  <p className="text-[11px] text-slate-200 mt-1">
                    Technological upgrading & digital enablement for rural micro-enterprises.
                  </p>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                  <p className="font-bold text-sm text-amber-300">Target 8.3</p>
                  <p className="text-[11px] text-slate-200 mt-1">
                    Promote policies that support productive activities and decent job creation.
                  </p>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                  <p className="font-bold text-sm text-amber-300">Target 8.5</p>
                  <p className="text-[11px] text-slate-200 mt-1">
                    Full productive employment and equal pay for work of equal value.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center lg:text-right bg-white/10 p-8 rounded-3xl border border-white/15 backdrop-blur-md">
              <div className="w-20 h-20 bg-amber-400 text-slate-950 font-black text-3xl rounded-3xl flex items-center justify-center mx-auto lg:ml-auto shadow-xl mb-4">
                8
              </div>
              <h3 className="font-bold text-base text-white">Academic Project</h3>
              <p className="text-xs text-slate-300 mt-1">Software Engineering Capstone</p>
              <div className="mt-4 pt-4 border-t border-white/10 text-xs text-amber-200 font-semibold">
                "Empowering Rural Entrepreneurs. Connecting Communities."
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BUYER VS PRODUCER BENEFITS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Producers */}
          <div className="p-8 bg-amber-50/50 rounded-3xl border border-amber-200/80 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-bold">
              🌾 Benefits for Rural Producers
            </div>
            <h3 className="text-xl font-bold text-slate-900">Empowering Producers Directly</h3>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>95% Direct Revenue:</strong> Transparent 5% flat fee with zero listing commission surprises.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>Simpler Interface:</strong> Large touch targets and high-contrast design optimized for rural smartphones.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>Cooperative Logistics:</strong> Scheduled doorstep pickup from village centres without traveling to urban wholesale hubs.</span>
              </li>
            </ul>
            <Link
              to="/register"
              className="inline-block px-5 py-2.5 bg-rural-700 hover:bg-rural-800 text-white font-bold text-xs rounded-xl shadow transition-all"
            >
              Register as Rural Producer
            </Link>
          </div>

          {/* Buyers */}
          <div className="p-8 bg-forest-50/50 rounded-3xl border border-forest-200/80 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest-100 text-forest-900 rounded-full text-xs font-bold">
              🛒 Benefits for Urban & Semi-Urban Buyers
            </div>
            <h3 className="text-xl font-bold text-slate-900">Direct From Source Authenticity</h3>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>100% Authentic Heritage Goods:</strong> Genuine GI-tagged craft, heirloom millets, and pure unadulterated cold-pressed foods.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>Transparent Pricing:</strong> Clear price breakdown showing direct artisan remuneration and low delivery charges.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-forest-600 shrink-0 mt-0.5" />
                <span><strong>End-to-End Tracking:</strong> 7-stage visual delivery tracker from village harvest to your doorstep.</span>
              </li>
            </ul>
            <Link
              to="/products"
              className="inline-block px-5 py-2.5 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl shadow transition-all"
            >
              Start Shopping Direct
            </Link>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
          <span className="text-xs font-bold text-rural-700 uppercase tracking-widest">
            Community Voices
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            What Our Community Says
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-4">
            <StarRating rating={5} size={14} />
            <p className="text-xs text-slate-600 leading-relaxed">
              "Buying wood-pressed sesame oil directly from Selvam in Erode is a game-changer. You can immediately tell the purity compared to supermarket brands."
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-rural-200 text-rural-800 font-bold flex items-center justify-center text-xs">
                P
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Priya Sundaram</p>
                <p className="text-[10px] text-slate-400">Urban Buyer, Chennai</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-4">
            <StarRating rating={5} size={14} />
            <p className="text-xs text-slate-600 leading-relaxed">
              "As a handloom weaver, selling through middlemen meant waiting 6 months for meager wages. On this marketplace, orders are verified and settlements are direct!"
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-forest-200 text-forest-800 font-bold flex items-center justify-center text-xs">
                M
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Meena Soundararajan</p>
                <p className="text-[10px] text-slate-400">Master Weaver, Kanchipuram</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-soft space-y-4">
            <StarRating rating={5} size={14} />
            <p className="text-xs text-slate-600 leading-relaxed">
              "The 7-stage order tracking timeline is incredible. I watched my terracotta cookware get hand-packed at Swamimalai village and arrive safely in Bengaluru."
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-800 font-bold flex items-center justify-center text-xs">
                A
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Arun Kumar</p>
                <p className="text-[10px] text-slate-400">Buyer, Bengaluru</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-rural-600 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Join the Rural Direct Movement?
            </h2>
            <p className="text-rural-100 text-xs sm:text-sm leading-relaxed">
              Whether you are an artisan looking to expand your livelihood or a conscientious buyer seeking authentic heritage goods, our cooperative welcomes you.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/products"
                className="px-6 py-3 bg-white text-rural-900 font-bold text-xs sm:text-sm rounded-xl shadow hover:bg-rural-50 transition-all"
              >
                Browse Marketplace
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 bg-rural-800 hover:bg-rural-900 text-white font-bold text-xs sm:text-sm rounded-xl border border-rural-400/40 transition-all"
              >
                Register as Producer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
