import { useState, useEffect } from 'react';
import api from '../services/api';
import { Video, Calendar, Clock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/sessions');
        setSessions(res.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load sessions.');
        setLoading(false);
      }
    };
    fetchSessions();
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
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Video className="h-8 w-8 text-blue-500" />
            Live Sessions
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View and join your upcoming scheduled learning sessions.
          </p>
        </div>
        <Link to="/requests" className="btn-secondary">
          Schedule New
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center shadow-sm border border-slate-200 dark:border-slate-700">
          <Calendar className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No upcoming sessions</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            You don't have any scheduled video sessions yet. Go to your accepted exchange requests to schedule one!
          </p>
          <Link to="/requests" className="btn-primary mt-6 inline-block">View Requests</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 font-medium">
                    <Video className="h-5 w-5" />
                    Video Call
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${new Date(session.scheduledAt) > new Date() ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                    {new Date(session.scheduledAt) > new Date() ? 'Upcoming' : 'Past'}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
                   {session.exchangeRequest?.offeredSkill?.name} ↔ {session.exchangeRequest?.requestedSkill?.name}
                </h3>
                
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    {new Date(session.scheduledAt).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="flex -space-x-2 overflow-hidden mt-4">
                    {session.participants.map((p, i) => (
                      <div key={p._id || i} className="inline-block h-8 w-8 rounded-full border-2 border-white dark:border-slate-800 bg-slate-200 dark:bg-slate-700" title={`${p.firstName} ${p.lastName}`}>
                        {p.profileDetails?.avatar ? (
                          <img src={`http://localhost:5000${p.profileDetails.avatar}`} alt={p.username} className="h-full w-full rounded-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs font-bold text-slate-500">
                             {p.username ? p.username.charAt(0).toUpperCase() : '?'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-700 p-4 border-t border-slate-100 dark:border-slate-600">
                <a 
                  href={session.videoLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full btn-primary flex justify-center items-center gap-2"
                >
                  <ExternalLink className="h-5 w-5" />
                  Join Meeting
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Sessions;
