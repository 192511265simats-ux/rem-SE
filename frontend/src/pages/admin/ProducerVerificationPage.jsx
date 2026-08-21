import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Search, Filter, ArrowLeft, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ProducerVerificationPage = () => {
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchProducers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/producers?status=${statusFilter}&search=${encodeURIComponent(search)}`);
      if (res.success) {
        setProducers(res.producers || []);
      }
    } catch (err) {
      console.error('Failed to fetch producers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducers();
  }, [statusFilter, search]);

  const handleVerify = async (producerId, action) => {
    const reason = action === 'reject' ? prompt('Enter reason for rejecting verification:') : '';
    if (action === 'reject' && reason === null) return;

    setActionLoading(producerId);
    try {
      const res = await api.put(`/admin/producers/${producerId}/verify`, { action, reason });
      if (res.success) {
        alert(res.message);
        fetchProducers();
      }
    } catch (err) {
      alert(err.message || 'Failed to update verification status.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-1"
          >
            <ArrowLeft size={16} /> Back to Admin Console
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Producer Cooperative Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review submitted Cooperative Member IDs, audit producer credentials, and grant verified status
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search by name, coop ID, village..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            statusFilter === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Producers ({producers.length})
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            statusFilter === 'pending'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
          }`}
        >
          Pending Review
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            statusFilter === 'approved'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setStatusFilter('suspended')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            statusFilter === 'suspended'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Suspended
        </button>
      </div>

      {/* Producers Table */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading producers...</div>
      ) : producers.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No producers found matching filter.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">Producer & Collective</th>
                  <th className="p-4 sm:p-5">Coop Member ID</th>
                  <th className="p-4 sm:p-5">Location</th>
                  <th className="p-4 sm:p-5">Contact</th>
                  <th className="p-4 sm:p-5">Status</th>
                  <th className="p-4 sm:p-5 text-right">Admin Verification Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {producers.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.profile_image}
                          alt={p.full_name}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-extrabold text-slate-900 text-xs sm:text-sm">{p.business_name}</p>
                          <p className="text-[11px] text-slate-500">Lead: {p.full_name}</p>
                          <span className="text-[10px] text-rural-700 font-bold">{p.category_name}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 sm:p-5 font-mono font-bold text-slate-800 text-xs">
                      {p.coop_member_id}
                    </td>

                    <td className="p-4 sm:p-5 text-slate-600">
                      <p className="font-semibold text-slate-800">{p.village}</p>
                      <p className="text-[11px] text-slate-400">{p.district}, {p.state}</p>
                    </td>

                    <td className="p-4 sm:p-5 text-slate-600 text-[11px]">
                      <p>{p.phone}</p>
                      <p className="text-slate-400">{p.email}</p>
                    </td>

                    <td className="p-4 sm:p-5">
                      <StatusBadge status={p.verification_status} />
                    </td>

                    <td className="p-4 sm:p-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.verification_status !== 'approved' && (
                          <button
                            type="button"
                            disabled={actionLoading === p.id}
                            onClick={() => handleVerify(p.id, 'approve')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 size={13} /> Approve
                          </button>
                        )}

                        {p.verification_status === 'pending' && (
                          <button
                            type="button"
                            disabled={actionLoading === p.id}
                            onClick={() => handleVerify(p.id, 'reject')}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all flex items-center gap-1"
                          >
                            <XCircle size={13} /> Reject
                          </button>
                        )}

                        {p.verification_status === 'approved' && (
                          <button
                            type="button"
                            disabled={actionLoading === p.id}
                            onClick={() => handleVerify(p.id, 'suspend')}
                            className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center gap-1"
                          >
                            <AlertTriangle size={13} /> Suspend
                          </button>
                        )}

                        {p.verification_status === 'suspended' && (
                          <button
                            type="button"
                            disabled={actionLoading === p.id}
                            onClick={() => handleVerify(p.id, 'activate')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
                          >
                            Re-activate
                          </button>
                        )}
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
