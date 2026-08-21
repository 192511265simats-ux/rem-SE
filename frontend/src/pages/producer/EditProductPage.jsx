import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Sparkles, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';

export const EditProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    category_id: '1',
    description: '',
    price: '',
    stock_quantity: '',
    unit: '1 kg pack',
    image_url: '',
    location: '',
    is_available: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        if (res.success && res.product) {
          const p = res.product;
          setFormData({
            name: p.name,
            category_id: String(p.category_id),
            description: p.description || '',
            price: p.price,
            stock_quantity: p.stock_quantity,
            unit: p.unit || 'piece',
            image_url: p.image_url,
            location: p.location || '',
            is_available: p.is_available === 1
          });
        }
      } catch (err) {
        console.error('Failed to load product for edit:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    try {
      const res = await api.put(`/products/${id}`, formData);
      if (res.success) {
        navigate('/producer/products');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update product.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rural-50">
        <div className="w-10 h-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const parsedPrice = parseFloat(formData.price) || 0;
  const netEarnings = (parsedPrice * 0.95).toFixed(2);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <Link
          to="/producer/products"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-2"
        >
          <ArrowLeft size={16} /> Back to My Products
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Edit Product Listing
        </h1>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Product Title</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:border-forest-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Category</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="1">Fresh Produce</option>
                <option value="2">Handicrafts</option>
                <option value="3">Handloom & Textiles</option>
                <option value="4">Organic Products</option>
                <option value="5">Handmade Foods</option>
                <option value="6">Traditional Products</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Unit / Measurement</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Price (₹)</label>
              <input
                type="number"
                required
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-black focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Available Stock (Units)</label>
              <input
                type="number"
                required
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Image URL</label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_available}
                onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                className="w-4 h-4 text-forest-600 rounded cursor-pointer"
              />
              Mark product available for buyer orders
            </label>
          </div>

          <div className="pt-4 flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-forest-700 hover:bg-forest-800 disabled:bg-slate-300 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <Link
              to="/producer/products"
              className="px-4 py-3 text-slate-600 hover:bg-slate-100 text-xs font-bold rounded-xl"
            >
              Cancel
            </Link>
          </div>
        </div>

        {/* Right Info Box */}
        <div className="bg-forest-50 p-6 rounded-3xl border border-forest-200 space-y-4 text-xs">
          <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 mb-2">
            <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
          </div>

          <h3 className="font-extrabold text-sm text-forest-900">Updated Price Settlement</h3>
          <div className="space-y-2 text-forest-800">
            <div className="flex justify-between">
              <span>Updated Buyer Price:</span>
              <span className="font-bold">₹{parsedPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Cooperative Fee (5%):</span>
              <span>- ₹{(parsedPrice * 0.05).toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-forest-200 flex justify-between font-black text-sm text-forest-950">
              <span>Net Producer Earnings:</span>
              <span className="text-base">₹{netEarnings}</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
