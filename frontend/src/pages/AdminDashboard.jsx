import { useState, useEffect, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Shield, Users, Layers, Activity, FileText, CheckCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAnalytics();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      const [resStats, resUsers] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users')
      ]);
      setStats(resStats.data);
      setUsers(resUsers.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (userId) => {
    try {
      await api.put(`/users/${userId}/verify`);
      setUsers(users.map(u => u._id === userId ? { ...u, isVerified: true } : u));
    } catch (err) {
      console.error(err);
      alert('Failed to verify user');
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">Loading Admin Data...</div>;

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (error) return <div className="p-8 text-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <Shield className="h-8 w-8 text-indigo-600 dark:text-indigo-400" /> Platform Admin Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Overview of platform metrics, growth, and activity.</p>
        </div>
      </div>

      {stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users className="h-16 w-16 text-primary-600" />
              </div>
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Users</div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{stats.totalUsers}</div>
              <div className="text-xs font-semibold text-primary-600 dark:text-primary-400 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" /> {stats.verifiedUsers} Verified Accounts
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Layers className="h-16 w-16 text-emerald-600" />
              </div>
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Active Skills Posts</div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{stats.activeSkillPosts}</div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Posts currently visible</div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Activity className="h-16 w-16 text-amber-600" />
              </div>
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Platform Exchanges</div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{stats.successfulExchanges}</div>
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {stats.pendingExchanges} Pending Requests
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <FileText className="h-16 w-16 text-blue-600" />
              </div>
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Learning Resources</div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{stats.totalResources}</div>
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">PDFs uploaded by users</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80">
                <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5 text-indigo-500" /> Popular Skill Categories
                </h3>
              </div>
              <div className="p-6">
                <ul className="space-y-4">
                  {stats.popularCategories?.length > 0 ? (
                    stats.popularCategories.map((cat, idx) => (
                      <li key={cat._id} className="flex items-center">
                        <span className={`w-8 font-bold text-center ${idx < 3 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>#{idx + 1}</span>
                        <span className="flex-grow font-semibold text-slate-700 dark:text-slate-300 ml-2">{cat._id}</span>
                        <span className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold">
                          {cat.count} posts
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-500 dark:text-slate-400 text-center py-4">No categories data yet</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden lg:col-span-2 mt-8">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80">
                <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-500" /> User Management & Verification
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400">User</th>
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400">Email</th>
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400">Role</th>
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400">Verification Doc</th>
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400 text-center">Status</th>
                      <th className="p-4 font-bold text-sm text-slate-600 dark:text-slate-400 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="p-4 font-medium text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            {u.username}
                            {u.isVerified && <CheckCircle className="h-4 w-4 text-emerald-500" title="Verified"/>}
                          </div>
                        </td>
                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">{u.email}</td>
                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${u.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>{u.role}</span>
                        </td>
                        <td className="p-4 text-sm">
                          {u.verificationDocument ? (
                            <a href={`http://localhost:5000${u.verificationDocument}`} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline font-medium">View Linked Doc</a>
                          ) : (
                            <span className="text-slate-400 italic">None</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          {u.isVerified ? (
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-200">Verified</span>
                          ) : (
                            <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold border border-amber-200">Unverified</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          {!u.isVerified && u.verificationDocument && (
                            <button onClick={() => handleVerify(u._id)} className="btn-primary py-1.5 px-3 text-xs">Verify User</button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-slate-500">No users found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
