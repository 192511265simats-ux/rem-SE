import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldCheck, ArrowLeft, Search, CheckCircle, Ban, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';

export const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users?role=${roleFilter}&search=${encodeURIComponent(search)}`);
      if (res.success) {
        setUsers(res.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, search]);

  const handleStatusChange = async (userId, newStatus) => {
    if (!window.confirm(`Are you sure you want to change this user's account status to ${newStatus}?`)) return;
    try {
      const res = await api.put(`/admin/users/${userId}/status`, { status: newStatus });
      if (res.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.message || 'Failed to update user status.');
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
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            User Management Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage registered Buyers, Rural Producers, and Cooperative Administrators
          </p>
        </div>

        <input
          type="text"
          placeholder="Search by email, phone, name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-forest-500"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setRoleFilter('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            roleFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          All Users ({users.length})
        </button>
        <button
          onClick={() => setRoleFilter('buyer')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            roleFilter === 'buyer' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          Buyers
        </button>
        <button
          onClick={() => setRoleFilter('producer')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            roleFilter === 'producer' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          Rural Producers
        </button>
        <button
          onClick={() => setRoleFilter('admin')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            roleFilter === 'admin' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          Administrators
        </button>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading user records...</div>
      ) : users.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center text-xs text-slate-400">
          No users found.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:p-5">User Details</th>
                  <th className="p-4 sm:p-5">Role</th>
                  <th className="p-4 sm:p-5">Contact</th>
                  <th className="p-4 sm:p-5">Location</th>
                  <th className="p-4 sm:p-5">Account Status</th>
                  <th className="p-4 sm:p-5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 sm:p-5">
                      <p className="font-extrabold text-slate-900 text-xs sm:text-sm">{u.display_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">ID #{u.id} • Registered {new Date(u.created_at).toLocaleDateString()}</p>
                    </td>

                    <td className="p-4 sm:p-5">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-full font-bold text-[10px] uppercase">
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4 sm:p-5 text-slate-600">
                      <p className="font-semibold text-slate-800">{u.email}</p>
                      <p className="text-[11px] text-slate-400">{u.phone}</p>
                    </td>

                    <td className="p-4 sm:p-5 text-slate-600">
                      {u.location}
                    </td>

                    <td className="p-4 sm:p-5">
                      <StatusBadge status={u.status} />
                    </td>

                    <td className="p-4 sm:p-5 text-right">
                      {u.role !== 'admin' && (
                        <div className="flex items-center justify-end gap-2">
                          {u.status === 'active' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(u.id, 'suspended')}
                              className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors flex items-center gap-1"
                            >
                              <Ban size={12} /> Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(u.id, 'active')}
                              className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-200 transition-colors flex items-center gap-1"
                            >
                              <CheckCircle size={12} /> Activate
                            </button>
                          )}
                        </div>
                      )}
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
