import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Repeat, Star, Trophy, Plus, Search, TrendingUp, Users } from 'lucide-react';
import api from '../services/api';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [trendingSkills, setTrendingSkills] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [stats, setStats] = useState({
    skillsOffered: user?.skillsOffered?.length || 0,
    exchanges: 0,
    rating: user?.averageRating || 0,
    points: user?.points || 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [trendingRes, requestsRes] = await Promise.all([
          api.get('/skills/trending'),
          api.get('/requests')
        ]);
        setTrendingSkills(trendingRes.data || []);
        setRecentRequests((requestsRes.data || []).slice(0, 3));
        
        // Update stats
        const completed = (requestsRes.data || []).filter(r => r.status === 'Completed').length;
        setStats(prev => ({ ...prev, exchanges: completed }));
      } catch(e) { console.error(e) }
    };
    fetchDashboardData();
  }, []);

  const handleSearchUsers = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
    }
    setIsSearching(true);
    try {
        const res = await api.get(`/users/search?q=${searchQuery}`);
        setSearchResults(res.data || []);
    } catch(e) {
        console.error(e);
    } finally {
        setIsSearching(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          {t('WelcomeBack').replace('{{name}}', user?.firstName || user?.username)}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          {t('DashboardSub')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="card p-6 bg-white dark:bg-slate-800 border-l-4 border-primary-500 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('SkillsOffered')}</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats.skillsOffered}</h3>
            </div>
            <div className="p-3 bg-primary-50 rounded-lg text-primary-600 dark:bg-slate-700 dark:text-primary-400">
              <BookOpen className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6 bg-white dark:bg-slate-800 border-l-4 border-emerald-500 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('TotalExchanges')}</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats.exchanges}</h3>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 dark:bg-slate-700 dark:text-emerald-400">
              <Repeat className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6 bg-white dark:bg-slate-800 border-l-4 border-amber-500 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('YourRating')}</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats.rating.toFixed(1)}</h3>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg text-amber-600 dark:bg-slate-700 dark:text-amber-400">
              <Star className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-6 bg-white dark:bg-slate-800 border-l-4 border-purple-500 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('PointsEarned')}</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats.points}</h3>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-purple-600 dark:bg-slate-700 dark:text-purple-400">
              <Trophy className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* User Search Bar section */}
      <div className="mb-8">
        <form onSubmit={handleSearchUsers} className="relative max-w-2xl">
            <div className="flex items-center bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 p-1 shadow-sm focus-within:ring-2 focus-within:ring-primary-500 overflow-hidden">
                <Search className="h-5 w-5 text-slate-400 ml-3" />
                <input 
                    type="text" 
                    placeholder={t('SearchUsers') + " (by name, skill, or location)..."} 
                    className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 dark:text-slate-200 px-4 py-2"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-full font-medium transition-colors">
                    {t('SearchUsers').split(' ')[0]} {/* just "Search" */}
                </button>
            </div>
        </form>

        {/* Search Results */}
        {searchResults.length > 0 && (
            <div className="mt-6 mb-8 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm animate-fade-in">
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Search Results</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.map(u => (
                        <div key={u._id} onClick={() => navigate('/profile/' + u._id)} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-600 transition-all">
                            <img src={u.profileDetails?.avatar || `https://ui-avatars.com/api/?name=${u.firstName}+${u.lastName}`} className="w-10 h-10 rounded-full bg-slate-200" alt={u.username} />
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white leading-tight">{u.firstName} {u.lastName}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.profileDetails?.location || 'India'} • ⭐ {u.averageRating?.toFixed(1) || 'NEW'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">{t('QuickActions')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/discover" className="card p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group border-2 border-transparent hover:border-primary-100 dark:hover:border-primary-900/30">
              <div className="mx-auto w-12 h-12 bg-primary-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus className="text-primary-600 dark:text-primary-400 h-6 w-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white">{t('PostSkill')}</h3>
            </Link>

            <Link to="/discover" className="card p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
              <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Search className="text-emerald-600 dark:text-emerald-400 h-6 w-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white">{t('FindPartners')}</h3>
            </Link>

            <Link to="/leaderboard" className="card p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
              <div className="mx-auto w-12 h-12 bg-amber-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Trophy className="text-amber-600 dark:text-amber-400 h-6 w-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white">{t('ViewLeaderboard')}</h3>
            </Link>
          </div>
        </div>

        <div className="card p-6 bg-white dark:bg-slate-800">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
            <TrendingUp className="text-primary-600 dark:text-primary-400 h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">{t('TrendingSkills')}</h2>
          </div>
          <ul className="space-y-4">
            {trendingSkills.length > 0 ? trendingSkills.map((skill, idx) => (
              <li key={skill._id || idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 dark:text-slate-500 font-bold text-sm w-4">{idx + 1}.</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{skill.name}</span>
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-full font-medium">
                  Hot
                </div>
              </li>
            )) : (
              <li className="text-sm text-slate-500 dark:text-slate-400 italic">No trending data yet.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
