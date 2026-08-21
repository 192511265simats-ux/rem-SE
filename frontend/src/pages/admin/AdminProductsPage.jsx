import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Trash2, CheckCircle2, XCircle, ArrowLeft, Search } from 'lucide-react';
import { api } from '../../services/api';

export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/products?search=${encodeURIComponent(search)}`);
      if (res.success) {
        setProducts(res.products || []);
      }
    } catch (err) {
      console.error('Failed to load admin products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleToggle = async (id) => {
    try {
      const res = await api.patch(`/products/${id}/availability`);
      if (res.success) {
        fetchProducts();
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle availability.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove listing "${name}"?`)) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.success) {
        fetchProducts();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Marketplace Listings & Product Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Audit rural listings, regulate fair pricing, and moderate catalog compliance
          </p>
        </div>

        <input
          type="text"
          placeholder="Search products or artisans..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading listings...</div>
      ) : products.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No product listings found.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">Product Details</th>
                  <th className="p-4 sm:p-5">Producer & Village</th>
                  <th className="p-4 sm:p-5">Price</th>
                  <th className="p-4 sm:p-5">Stock Level</th>
                  <th className="p-4 sm:p-5">Status</th>
                  <th className="p-4 sm:p-5 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0" />
                        <div>
                          <p className="font-extrabold text-slate-900 text-xs sm:text-sm">{p.name}</p>
                          <span className="text-[10px] text-rural-700 font-bold">{p.category_name}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 sm:p-5 text-slate-700">
                      <p className="font-bold text-slate-900">{p.producer_business_name}</p>
                      <p className="text-[11px] text-slate-500">{p.producer_name} ({p.village})</p>
                    </td>

                    <td className="p-4 sm:p-5 font-black text-slate-900">
                      ₹{p.price} <span className="text-[10px] text-slate-400 font-normal">/{p.unit}</span>
                    </td>

                    <td className="p-4 sm:p-5 font-bold">
                      <span className={`px-2.5 py-1 rounded-xl text-xs ${p.stock_quantity <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                        {p.stock_quantity} units
                      </span>
                    </td>

                    <td className="p-4 sm:p-5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${p.is_available === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                        {p.is_available === 1 ? 'Available' : 'Disabled'}
                      </span>
                    </td>

                    <td className="p-4 sm:p-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(p.id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                        >
                          {p.is_available === 1 ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id, p.name)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl"
                          title="Remove Listing"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
