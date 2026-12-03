import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import { User, List, Shield, Mail } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { setStats((await adminAPI.dashboard()).data); } catch {}
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;
  if (user.role !== 'admin') return <div className="text-center py-20 text-gray-500">Admin access required.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600">Platform overview and moderation</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Total Users</p><h3 className="text-2xl font-bold">{stats?.total_users || 0}</h3></div><div className="p-2 bg-blue-50 rounded-lg"><User size={24} className="text-blue-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Active Listings</p><h3 className="text-2xl font-bold">{stats?.active_listings || 0}</h3></div><div className="p-2 bg-green-50 rounded-lg"><List size={24} className="text-green-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Total Transactions</p><h3 className="text-2xl font-bold">{stats?.total_transactions || 0}</h3></div><div className="p-2 bg-purple-50 rounded-lg"><Mail size={24} className="text-purple-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Pending Verifications</p><h3 className="text-2xl font-bold">{stats?.pending_verifications || 0}</h3></div><div className="p-2 bg-yellow-50 rounded-lg"><Shield size={24} className="text-yellow-600" /></div></div></div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Open Reports</h3></div>
            <div className="p-6">
              <p className="text-gray-500 text-sm">{stats?.open_reports || 0} open reports</p>
              <div className="mt-4 flex space-x-3">
                <button className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700">View All Reports</button>
                <button className="flex-1 border border-gray-300 py-3 rounded-lg font-semibold text-gray-700 hover:bg-gray-50">Review Queue</button>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Platform Activity</h3></div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div><p className="text-sm font-medium text-gray-900">Student Verifications</p><p className="text-xs text-gray-500">Pending admin approval</p></div>
                  <span className="text-sm font-bold">{stats?.pending_verifications || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div><p className="text-sm font-medium text-gray-900">Active Listings</p><p className="text-xs text-gray-500">Currently available</p></div>
                  <span className="text-sm font-bold">{stats?.active_listings || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div><p className="text-sm font-medium text-gray-900">Total Transactions</p><p className="text-xs text-gray-500">All-time completed</p></div>
                  <span className="text-sm font-bold">{stats?.total_transactions || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
