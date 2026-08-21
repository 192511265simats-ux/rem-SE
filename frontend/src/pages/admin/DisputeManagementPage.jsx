import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ArrowLeft, X, MessageSquare } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const DisputeManagementPage = () => {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolutionStatus, setResolutionStatus] = useState('resolved');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  const fetchDisputes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/disputes');
      if (res.success) {
        setDisputes(res.disputes || []);
      }
    } catch (err) {
      console.error('Failed to load disputes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, []);

  const handleOpenResolve = (dispute) => {
    setSelectedDispute(dispute);
    setResolutionStatus('resolved');
    setResolutionNotes(dispute.admin_resolution || '');
  };

  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    setResolving(true);
    try {
      const res = await api.put(`/admin/disputes/${selectedDispute.id}/resolve`, {
        status: resolutionStatus,
        admin_resolution: resolutionNotes
      });
      if (res.success) {
        setSelectedDispute(null);
        fetchDisputes();
      }
    } catch (err) {
      alert(err.message || 'Failed to update dispute resolution.');
    } finally {
      setResolving(false);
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
            Dispute & Quality Grievance Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Investigate delivery issues, damaged goods feedback, and render cooperative mediation decisions
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading disputes...</div>
      ) : disputes.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No disputes registered. Everything is running smoothly!
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs text-slate-900">Order: {d.order_number}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-xs text-slate-500">Raised by: <strong>{d.raised_by_name}</strong> ({d.raised_by_role})</span>
                </div>
                <StatusBadge status={d.status} />
              </div>

              <div className="space-y-1 text-xs">
                <p className="font-bold text-slate-900 text-sm">Issue: {d.reason}</p>
                <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  "{d.description}"
                </p>
              </div>

              {d.admin_resolution && (
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-0.5">
                  <p className="font-bold">Cooperative Resolution Notes:</p>
                  <p>{d.admin_resolution}</p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  Filed on {new Date(d.created_at).toLocaleString()}
                </span>

                <button
                  type="button"
                  onClick={() => handleOpenResolve(d)}
                  className="px-4 py-2 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                >
                  Mediate & Update Resolution
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resolution Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">Resolve Order Dispute</h3>
              <button onClick={() => setSelectedDispute(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitResolution} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Resolution Status</label>
                <select
                  value={resolutionStatus}
                  onChange={(e) => setResolutionStatus(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="under_review">Under Investigation</option>
                  <option value="resolved">Resolved (Approved resolution)</option>
                  <option value="rejected">Rejected (Dismiss grievance)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Cooperative Administrator Resolution Notes</label>
                <textarea
                  rows={4}
                  required
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="State the resolution findings, e.g. packaging replacement advised, buyer notified, refund authorized..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={resolving}
                className="w-full py-2.5 bg-rural-600 hover:bg-rural-700 text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                {resolving ? 'Submitting...' : 'Save Dispute Resolution'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
