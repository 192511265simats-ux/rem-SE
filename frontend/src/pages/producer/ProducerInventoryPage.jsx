import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, AlertTriangle, CheckCircle2, Save, ArrowLeft, Plus, Minus, Search } from 'lucide-react';
import { api } from '../../services/api';

export const ProducerInventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [stockUpdates, setStockUpdates] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'low' | 'out'
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/producer/products');
      if (res.success) {
        setProducts(res.products || []);
        // Initialize stock edits
        const initStock = {};
        (res.products || []).forEach((p) => {
          initStock[p.id] = p.stock_quantity;
        });
        setStockUpdates(initStock);
      }
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStockChange = (id, delta) => {
    setStockUpdates((prev) => ({
      ...prev,
      [id]: Math.max(0, (Number(prev[id]) || 0) + delta)
    }));
  };

  const handleManualInput = (id, value) => {
    setStockUpdates((prev) => ({
      ...prev,
      [id]: Math.max(0, parseInt(value) || 0)
    }));
  };

  const handleSaveStock = async (product) => {
    const newQty = stockUpdates[product.id];
    setSavingId(product.id);
    try {
      const res = await api.patch('/producer/inventory/stock', {
        productId: product.id,
        stockQuantity: newQty
      });
      if (res.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, stock_quantity: newQty } : p))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update inventory.');
    } finally {
      setSavingId(null);
    }
  };

  const filtered = products.filter((p) => {
    if (filter === 'low' && (p.stock_quantity > 5 || p.stock_quantity === 0)) return false;
    if (filter === 'out' && p.stock_quantity > 0) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const lowCount = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= 5).length;
  const outCount = products.filter((p) => p.stock_quantity === 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/producer/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Inventory & Stock Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor available stock, sold quantities, and adjust restock levels in real-time
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
          />
        </div>
      </div>

      {/* Filter Tabs & Alerts */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            filter === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Items ({products.length})
        </button>

        <button
          onClick={() => setFilter('low')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            filter === 'low'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
          }`}
        >
          <AlertTriangle size={14} /> Low Stock ({lowCount})
        </button>

        <button
          onClick={() => setFilter('out')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            filter === 'out'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-white text-rose-800 border border-rose-200 hover:bg-rose-50'
          }`}
        >
          Out of Stock ({outCount})
        </button>
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading inventory records...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No inventory items matched your filter.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">Product Details</th>
                  <th className="p-4 sm:p-5">Price</th>
                  <th className="p-4 sm:p-5">Sold Units</th>
                  <th className="p-4 sm:p-5">Current Stock Level</th>
                  <th className="p-4 sm:p-5 text-right">Quick Restock Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => {
                  const currentEdit = stockUpdates[product.id] ?? product.stock_quantity;
                  const isLow = currentEdit > 0 && currentEdit <= 5;
                  const isOut = currentEdit === 0;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 sm:p-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-extrabold text-slate-900 text-xs sm:text-sm">{product.name}</p>
                            <p className="text-[11px] text-rural-700 font-semibold">{product.category_name} • {product.unit}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 sm:p-5 font-black text-slate-900">
                        ₹{product.price}
                      </td>

                      <td className="p-4 sm:p-5 font-semibold text-slate-700">
                        {product.sold_quantity} sold
                      </td>

                      <td className="p-4 sm:p-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-black text-sm px-2.5 py-1 rounded-xl ${
                              isOut
                                ? 'bg-rose-100 text-rose-800'
                                : isLow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {currentEdit} units
                          </span>
                          {isLow && (
                            <span className="text-[10px] text-amber-700 font-bold hidden sm:inline">
                              Low Stock Warning!
                            </span>
                          )}
                          {isOut && (
                            <span className="text-[10px] text-rose-700 font-bold hidden sm:inline">
                              Out of Stock
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, -5)}
                              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold"
                              title="Decrease 5"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, -1)}
                              className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold"
                              title="Decrease 1"
                            >
                              -1
                            </button>
                            <input
                              type="number"
                              min="0"
                              value={currentEdit}
                              onChange={(e) => handleManualInput(product.id, e.target.value)}
                              className="w-14 text-center font-bold text-xs bg-transparent focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, 1)}
                              className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold"
                              title="Increase 1"
                            >
                              +1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, 10)}
                              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold"
                              title="Increase 10"
                            >
                              +10
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSaveStock(product)}
                            disabled={savingId === product.id || currentEdit === product.stock_quantity}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 ${
                              currentEdit !== product.stock_quantity
                                ? 'bg-forest-600 hover:bg-forest-700 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-400 cursor-default'
                            }`}
                          >
                            <Save size={13} />
                            {savingId === product.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
