import { useState, useEffect } from 'react';
import api from '../services/api';
import { UserPlus, Star, ChevronRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Recommendations = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get('/matches');
        setMatches(res.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load recommendations.');
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <Zap className="h-8 w-8 text-amber-500" />
          Smart Skill Matches
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          AI-powered recommendations connecting you with users who want to learn exactly what you teach, and teach exactly what you want to learn!
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center shadow-sm border border-slate-200 dark:border-slate-700">
          <UserPlus className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No perfect matches yet!</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try adding more skills to your 'Offered' and 'Wanted' lists in your profile to improve your recommendations.
          </p>
          <Link to="/profile" className="btn-primary mt-6 inline-block">Update Profile</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match, index) => (
            <div key={match.user._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-700 overflow-hidden group">
              <div className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    {match.user.profileDetails?.avatar ? (
                      <img src={`http://localhost:5000${match.user.profileDetails.avatar}`} alt={match.user.username} className="w-16 h-16 rounded-full object-cover border-2 border-primary-100 dark:border-slate-700" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-slate-700 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-xl border-2 border-white dark:border-slate-800">
                        {match.user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                      {match.user.firstName} {match.user.lastName}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                      <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                      <span>{match.user.averageRating ? match.user.averageRating.toFixed(1) : 'New'}</span>
                      <span className="mx-1">•</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                        {match.matchPercentage}% Match
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">They offer what you want:</h4>
                    <div className="flex flex-wrap gap-2">
                      {match.offersWantedSkills.length > 0 ? match.offersWantedSkills.map(s => (
                        <span key={s._id} className="px-2.5 py-1 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 rounded-full text-xs font-medium border border-primary-100 dark:border-primary-800">
                          {s.name}
                        </span>
                      )) : <span className="text-sm text-slate-400 italic">No direct matches</span>}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">They want what you offer:</h4>
                    <div className="flex flex-wrap gap-2">
                      {match.wantsOfferedSkills.length > 0 ? match.wantsOfferedSkills.map(s => (
                        <span key={s._id} className="px-2.5 py-1 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 rounded-full text-xs font-medium border border-amber-100 dark:border-amber-800">
                          {s.name}
                        </span>
                      )) : <span className="text-sm text-slate-400 italic">No direct matches</span>}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 transition-colors">
                <Link to={`/profile/${match.user._id}`} className="text-primary-600 dark:text-primary-400 font-medium text-sm hover:underline">
                  View Profile
                </Link>
                <Link to={`/profile/${match.user._id}`} className="p-2 bg-white dark:bg-slate-700 rounded-full shadow-sm text-primary-600 dark:text-primary-400 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Recommendations;
