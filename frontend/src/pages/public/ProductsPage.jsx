import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, ShieldCheck, CheckCircle, ShoppingBag, X, Sparkles, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { StarRating } from '../../components/common/StarRating';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  // Filters State
  const categoryParam = searchParams.get('category') || 'all';
  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'fair';
  const locationParam = searchParams.get('location') || 'all';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';

  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [minPrice, setMinPrice] = useState(minPriceParam);
  const [maxPrice, setMaxPrice] = useState(maxPriceParam);

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.success) setCategories(res.categories);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch Products based on searchParams
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categoryParam && categoryParam !== 'all') params.append('category', categoryParam);
        if (searchParam) params.append('search', searchParam);
        if (sortParam) params.append('sort', sortParam);
        if (locationParam && locationParam !== 'all') params.append('location', locationParam);
        if (minPriceParam) params.append('minPrice', minPriceParam);
        if (maxPriceParam) params.append('maxPrice', maxPriceParam);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.success) {
          setProducts(res.products);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [categoryParam, searchParam, sortParam, locationParam, minPriceParam, maxPriceParam]);

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('search', searchQuery.trim());
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (minPrice) nextParams.set('minPrice', minPrice);
    else nextParams.delete('minPrice');

    if (maxPrice) nextParams.set('maxPrice', maxPrice);
    else nextParams.delete('maxPrice');

    setSearchParams(nextParams);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-bold">
            <Sparkles size={13} className="text-amber-500" />
            Fair Rural Visibility Architecture
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Rural Marketplace Products
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Browse authentic farm harvests, handwoven textiles, traditional cookware, and native organic foods direct from verified rural producers.
          </p>
        </div>

        {/* Search Bar in Header */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80">
          <div className="relative flex items-center">
            <Search size={18} className="absolute left-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, artisans..."
              className="w-full pl-10 pr-20 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-rural-500"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-3 py-1.5 bg-rural-600 hover:bg-rural-700 text-white rounded-xl text-xs font-bold"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => updateFilter('category', 'all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            categoryParam === 'all'
              ? 'bg-rural-600 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-rural-50 border border-slate-200'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => updateFilter('category', cat.slug)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
              categoryParam === cat.slug
                ? 'bg-rural-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-rural-50 border border-slate-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Main Layout: Filters Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-rural-700" />
              Filter & Sort
            </h3>
            {(categoryParam !== 'all' || searchParam || minPriceParam || maxPriceParam || locationParam !== 'all' || sortParam !== 'fair') && (
              <button
                onClick={handleClearFilters}
                className="text-[11px] text-rural-600 hover:text-rural-800 font-bold hover:underline"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Sort By</label>
            <select
              value={sortParam}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-rural-500"
            >
              <option value="fair">✨ Fair Producer Visibility (Default)</option>
              <option value="rating">⭐ Highest Customer Rating</option>
              <option value="price_asc">💵 Price: Low to High</option>
              <option value="price_desc">💎 Price: High to Low</option>
              <option value="newest">🌱 Newest Additions</option>
            </select>
          </div>

          {/* Location Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Origin Location</label>
            <select
              value={locationParam}
              onChange={(e) => updateFilter('location', e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-rural-500"
            >
              <option value="all">All Villages & Districts</option>
              <option value="Theni">Theni (Organic Farming)</option>
              <option value="Thanjavur">Thanjavur (Terracotta & Brass)</option>
              <option value="Kanchipuram">Kanchipuram (Handloom Weavers)</option>
              <option value="Erode">Erode (Cold Press & Spices)</option>
              <option value="Sivaganga">Sivaganga / Chettinad (Palm Craft)</option>
            </select>
          </div>

          {/* Price Range Filter */}
          <form onSubmit={handlePriceApply} className="space-y-3 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-700 block">Price Range (₹)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-1/2 p-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-rural-500"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-1/2 p-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-rural-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-rural-50 hover:bg-rural-100 text-rural-800 border border-rural-200 text-xs font-bold rounded-xl transition-colors"
            >
              Apply Price Filter
            </button>
          </form>

          {/* Fair Trade Badge */}
          <div className="p-3.5 bg-forest-50 border border-forest-200 rounded-2xl text-[11px] text-forest-800 space-y-1">
            <p className="font-bold flex items-center gap-1">
              <ShieldCheck size={14} className="text-forest-600" />
              100% Direct Verification
            </p>
            <p className="text-forest-700 leading-tight text-[10px]">
              Every listed product comes directly from registered cooperative members.
            </p>
          </div>
        </aside>

        {/* Products Grid */}
        <main className="lg:col-span-3 space-y-6">
          {/* Active Filter summary */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <p>
              Showing <span className="font-bold text-slate-900">{products.length}</span> authentic products
            </p>
            {categoryParam !== 'all' && (
              <span className="px-2.5 py-1 bg-rural-100 text-rural-800 rounded-full font-semibold flex items-center gap-1">
                {categoryParam}
                <button onClick={() => updateFilter('category', 'all')}>
                  <X size={12} />
                </button>
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-3xl p-5 border border-slate-100 space-y-4 animate-pulse">
                  <div className="w-full h-48 bg-slate-200 rounded-2xl" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-soft space-y-4">
              <div className="w-16 h-16 bg-rural-100 rounded-full flex items-center justify-center text-rural-600 mx-auto text-2xl">
                🌾
              </div>
              <h3 className="font-extrabold text-base text-slate-900">No matching products found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try loosening your search terms or clearing applied filters to see more rural artisan products.
              </p>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft hover:shadow-elevated card-hover flex flex-col justify-between"
                >
                  <div>
                    {/* Image */}
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-800 shadow-sm">
                        {product.category_name}
                      </div>
                      {product.stock_quantity <= 5 && (
                        <div className="absolute bottom-3 left-3 bg-amber-500 text-slate-900 px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow">
                          Low Stock: {product.stock_quantity} left
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <Link
                          to={`/producer/profile/${product.producer_id}`}
                          className="font-bold text-rural-700 hover:underline truncate max-w-[140px]"
                        >
                          {product.producer_business_name}
                        </Link>
                        <span className="flex items-center gap-1 text-slate-400 text-[10px] truncate max-w-[110px]">
                          <MapPin size={10} className="shrink-0" />
                          {product.producer_village}
                        </span>
                      </div>

                      <Link to={`/products/${product.id}`}>
                        <h3 className="font-bold text-sm text-slate-900 hover:text-rural-700 transition-colors line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                      </Link>

                      <div className="flex items-center gap-1.5 pt-1">
                        <StarRating rating={product.rating} size={13} />
                        <span className="text-xs font-bold text-slate-700">{product.rating}</span>
                        <span className="text-[10px] text-slate-400">({product.review_count} reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Price & Add */}
                  <div className="px-5 pb-5 pt-2 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Price</span>
                      <span className="text-base font-extrabold text-slate-900">₹{product.price}</span>
                      <span className="text-[10px] text-slate-500 ml-1">/{product.unit}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/products/${product.id}`}
                        className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                          addedId === product.id
                            ? 'bg-forest-600 text-white'
                            : 'bg-rural-600 hover:bg-rural-700 text-white shadow-sm'
                        }`}
                      >
                        {addedId === product.id ? (
                          <>
                            <CheckCircle size={14} /> Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={14} /> Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
