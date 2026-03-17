import { useState, useEffect } from 'react';
import api from '../services/api';
import { Trophy, Medal, Award, UserCircle, Star, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/users/leaderboard');
        setLeaders(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading Leaderboard...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-12 relative">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-3">
          <Trophy className="h-10 w-10 text-amber-500" /> Community Leaderboard
        </h1>
        <p className="text-slate-500 mt-3 text-lg">Recognizing our top contributors and most active mentors.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-2/3">
          {leaders.length > 0 ? (
            <>
              {/* Podium for Top 3 */}
              <div className="flex flex-col sm:flex-row justify-center items-end gap-4 sm:gap-6 mb-12 sm:h-64 mt-12 sm:mt-0">
                {/* 2nd Place */}
                {leaders[1] && (
                  <div className="flex flex-col items-center order-2 sm:order-1 sm:-mb-6 relative w-full sm:w-32">
                    <UserCircle className="h-16 w-16 text-slate-400 bg-white rounded-full shadow-md z-10" />
                    <div className="bg-slate-200 w-full h-24 rounded-t-lg shadow-inner border border-slate-300 flex flex-col items-center justify-start pt-6 mt-[-2rem] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-300 to-transparent opacity-50"></div>
                      <span className="font-bold text-slate-700 relative z-10">{leaders[1].username}</span>
                      <span className="text-sm font-bold text-slate-500 relative z-10">{leaders[1].points} pts</span>
                    </div>
                    <Medal className="h-8 w-8 text-slate-400 absolute -top-4 shadow-sm rounded-full bg-white p-1" />
                  </div>
                )}
                
                {/* 1st Place */}
                <div className="flex flex-col items-center order-1 sm:order-2 w-full sm:w-40 z-20 shadow-2xl relative">
                  <UserCircle className="h-24 w-24 text-amber-500 bg-white rounded-full shadow-lg z-10 border-4 border-amber-300" />
                  <div className="bg-gradient-to-b from-amber-300 to-amber-500 w-full h-32 rounded-t-xl shadow-xl border border-amber-400 flex flex-col items-center justify-start pt-8 mt-[-3rem] relative overflow-hidden">
                    <div className="absolute inset-0 bg-white bg-opacity-20 backdrop-blur-sm"></div>
                    <span className="font-extrabold text-amber-900 text-lg relative z-10">{leaders[0].username}</span>
                    <span className="text-sm font-black text-amber-800 relative z-10">{leaders[0].points} pts</span>
                  </div>
                  <Trophy className="h-10 w-10 text-amber-500 absolute -top-5 shadow-md rounded-full bg-white p-1.5 border border-amber-200" />
                </div>

                {/* 3rd Place */}
                {leaders[2] && (
                  <div className="flex flex-col items-center order-3 sm:order-3 sm:-mb-8 relative w-full sm:w-32">
                    <UserCircle className="h-16 w-16 text-orange-400 bg-white rounded-full shadow-md z-10" />
                    <div className="bg-orange-200 w-full h-20 rounded-t-lg shadow-inner border border-orange-300 flex flex-col items-center justify-start pt-6 mt-[-2rem] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-orange-300 to-transparent opacity-50"></div>
                      <span className="font-bold text-orange-900 relative z-10">{leaders[2].username}</span>
                      <span className="text-sm font-bold text-orange-800 relative z-10">{leaders[2].points} pts</span>
                    </div>
                    <Award className="h-8 w-8 text-orange-500 absolute -top-4 shadow-sm rounded-full bg-white p-1" />
                  </div>
                )}
              </div>

              {/* Full Ranking Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-sm">Rank</th>
                      <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-sm">User</th>
                      <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-sm text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaders.map((leader, index) => (
                      <tr key={leader._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <span className={`font-bold inline-block w-8 text-center ${index === 0 ? 'text-amber-500 text-lg' : index === 1 ? 'text-slate-400 text-lg' : index === 2 ? 'text-orange-500 text-lg' : 'text-slate-400'}`}>
                            #{index + 1}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Link to={`/profile/${leader._id}`} className="flex items-center gap-3 group">
                            <UserCircle className="h-8 w-8 text-slate-300 group-hover:text-primary-500 transition-colors" />
                            <span className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors">{leader.username}</span>
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="bg-primary-50 text-primary-700 font-bold px-3 py-1 rounded-full text-sm">{leader.points}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="card p-12 text-center bg-white border-dashed border-2 text-slate-500">
              <p className="text-lg font-medium text-slate-600">No data available for the leaderboard.</p>
              <p className="text-sm mt-1 mb-4">Users will appear here once they start exchanging skills and earning points!</p>
            </div>
          )}
        </div>

        {/* Sidebar Points Explanation */}
        <div className="lg:w-1/3 space-y-6">
          <div className="card p-6 border-t-4 border-t-primary-500 bg-white">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><Target className="h-5 w-5 text-primary-500"/> How to Earn Points</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="bg-green-100 text-green-700 font-black px-2 py-1 rounded text-sm w-12 text-center flex-shrink-0">+10</div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Complete an Exchange</h4>
                  <p className="text-xs text-slate-500 mt-1">Successfully teach or learn a skill and mark the request as "Completed". Points awarded to both members.</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="bg-amber-100 text-amber-700 font-black px-2 py-1 rounded text-sm w-12 text-center flex-shrink-0">+5</div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Earn a 5-Star Review</h4>
                  <p className="text-xs text-slate-500 mt-1">Get stellar feedback from a partner. You earn exactly the amount of stars left in the review (up to 5pts).</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100 opacity-70">
                <div className="bg-blue-100 text-blue-700 font-black px-2 py-1 rounded text-sm w-12 text-center flex-shrink-0">+20</div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Skill Verification</h4>
                  <p className="text-xs text-slate-500 mt-1">Upload a valid certificate and get verified by a Community Admin (Coming Soon).</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Leaderboard;
