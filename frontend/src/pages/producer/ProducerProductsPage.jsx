import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, CheckCircle2, XCircle, Package, Search, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

export const ProducerProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/producer/products?search=${encodeURIComponent(search)}`);
      if (res.success) {
        setProducts(res.products || []);
      }
    } catch (err) {
      console.error('Failed to load producer products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleToggleAvailability = async (id) => {
    try {
      const res = await api.patch(`/products/${id}/availability`);
      if (res.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, is_available: res.is_available } : p))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle availability.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from your catalog?`)) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Product Catalogue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your listings, update prices, toggle availability, and monitor inventory
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search my products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
            />
          </div>

          <Link
            to="/producer/products/new"
            className="px-4 py-2 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
          >
            <PlusCircle size={16} /> + Add New Product
          </Link>
        </div>
      </div>

      {/* Product List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading catalog...</div>
      ) : products.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center space-y-4 shadow-soft">
          <Package size={40} className="text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-800">No products found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click below to publish your first authentic rural harvest or craft item.
          </p>
          <Link
            to="/producer/products/new"
            className="inline-block px-5 py-2.5 bg-forest-700 text-white text-xs font-bold rounded-xl"
          >
            + Add First Product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 bg-slate-100">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-800 shadow">
                    {p.category_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(p.id)}
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold shadow ${
                      p.is_available === 1
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {p.is_available === 1 ? 'Available' : 'Unavailable'}
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{p.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>

                  <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-50">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Price</span>
                      <span className="font-black text-slate-900 text-sm">₹{p.price}</span>
                      <span className="text-[10px] text-slate-400">/{p.unit}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 block text-[10px]">Stock Level</span>
                      <span
                        className={`font-black text-sm ${
                          p.stock_quantity <= 5 ? 'text-amber-600' : 'text-slate-900'
                        }`}
                      >
                        {p.stock_quantity} units
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 pb-5 pt-2 border-t border-slate-50 flex items-center justify-between">
                <Link
                  to={`/producer/products/edit/${p.id}`}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Edit3 size={13} /> Edit
                </Link>

                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.name)}
                  className="px-3.5 py-2 text-rose-600 hover:bg-rose-50 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
