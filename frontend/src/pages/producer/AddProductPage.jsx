import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, PlusCircle, Sparkles, Image, CheckCircle, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';

export const AddProductPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    category_id: '1',
    description: '',
    price: '',
    stock_quantity: '',
    unit: '1 kg pack',
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    location: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sample quick image presets
  const imagePresets = [
    { label: 'Farm Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80' },
    { label: 'Terracotta Pottery', url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80' },
    { label: 'Handloom Saree', url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80' },
    { label: 'Forest Honey', url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80' },
    { label: 'Organic Millets', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80' },
    { label: 'Palm Basket', url: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&w=600&q=80' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name || !formData.price || formData.stock_quantity === '') {
      setErrorMsg('Please complete all required fields (Name, Price, Stock).');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/products', formData);
      if (res.success) {
        navigate('/producer/products');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to list product.');
    } finally {
      setLoading(false);
    }
  };

  const parsedPrice = parseFloat(formData.price) || 0;
  const netEarnings = (parsedPrice * 0.95).toFixed(2);
  const coopFee = (parsedPrice * 0.05).toFixed(2);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/producer/products"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-2"
        >
          <ArrowLeft size={16} /> Back to My Products
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          List a New Rural Product
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Publish your authentic craft or farm harvest to reach direct urban buyers
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Left Form (2 cols) */}
        <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-soft space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Product Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Traditional Hand-carved Terracotta Pot"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:border-forest-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Category *</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-forest-500"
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
              <label className="text-xs font-bold text-slate-700">Unit / Measurement *</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-forest-500"
              >
                <option value="1 kg pack">1 kg pack</option>
                <option value="500g pouch">500g pouch</option>
                <option value="1 piece">1 piece</option>
                <option value="2 Litre Pot">2 Litre Pot</option>
                <option value="1 Litre Bottle">1 Litre Bottle</option>
                <option value="500g Glass Jar">500g Glass Jar</option>
                <option value="6.2m with blouse piece">6.2m with blouse piece</option>
                <option value="Set of 2">Set of 2</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Price (₹) *</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g. 380"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-black focus:outline-none focus:border-forest-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Available Stock (Units) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                placeholder="e.g. 25"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold focus:outline-none focus:border-forest-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Product Description & Craft Story</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the materials used (e.g. pure riverbed clay, organic seeds, vegetable dyes), traditional methods, or culinary benefits..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed focus:outline-none focus:border-forest-500"
            />
          </div>

          {/* Image Presets Selector */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-700 block">Product Image URL or Quick Presets</label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {imagePresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, image_url: preset.url })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    formData.image_url === preset.url
                      ? 'bg-forest-100 text-forest-800 border-forest-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-forest-700 hover:bg-forest-800 disabled:bg-slate-300 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle size={16} />
              {loading ? 'Publishing...' : 'Publish Product to Marketplace'}
            </button>
            <Link
              to="/producer/products"
              className="px-4 py-3 text-slate-600 hover:bg-slate-100 text-xs font-bold rounded-xl"
            >
              Cancel
            </Link>
          </div>
        </div>

        {/* Right Preview & Settlement Calculator */}
        <div className="space-y-6">
          {/* Visual Preview */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Marketplace Card Preview</h3>
            <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-video">
              <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-extrabold text-sm text-slate-900 line-clamp-1">{formData.name || 'Your Product Title'}</p>
              <p className="text-xs font-black text-forest-700 mt-1">₹{parsedPrice} <span className="text-[10px] text-slate-400">/{formData.unit}</span></p>
            </div>
          </div>

          {/* Transparent Settlement Calculator */}
          <div className="bg-forest-50 p-5 rounded-3xl border border-forest-200 space-y-3 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-forest-900">
              <Sparkles size={16} className="text-forest-600" />
              Transparent Earning Breakdown
            </div>

            <div className="space-y-2 text-forest-800">
              <div className="flex justify-between">
                <span>Buyer Price:</span>
                <span className="font-bold">₹{parsedPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-forest-700">
                <span>Cooperative Fee (5%):</span>
                <span>- ₹{coopFee}</span>
              </div>
              <div className="pt-2 border-t border-forest-200 flex justify-between font-black text-sm text-forest-950">
                <span>Net Bank Payout (95%):</span>
                <span className="text-base text-forest-800">₹{netEarnings}</span>
              </div>
            </div>

            <p className="text-[10px] text-forest-700 leading-tight pt-1">
              Zero hidden deduction. Funds are released upon delivery verification.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
