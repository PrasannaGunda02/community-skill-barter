import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UserCircle, BadgeCheck, Star, MapPin } from 'lucide-react';

const PublicProfile = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Request Modal State
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [mySkillsOffered, setMySkillsOffered] = useState([]);
  const [selectedOfferedSkill, setSelectedOfferedSkill] = useState('');
  const [selectedRequestedSkill, setSelectedRequestedSkill] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/users/${id}`);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!rating || !comment) return;
    setIsSubmitting(true);
    setReviewError('');
    setReviewSuccess('');
    
    try {
      await api.post(`/users/${id}/rate`, { rating, comment });
      setReviewSuccess('Review added successfully!');
      fetchProfile(); // refresh to see new review
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRequestModal = async () => {
    setShowRequestModal(true);
    try {
      const res = await api.get(`/users/${user._id}`);
      setMySkillsOffered(res.data.skillsOffered || []);
      if (res.data.skillsOffered?.length > 0) setSelectedOfferedSkill(res.data.skillsOffered[0]._id);
      if (profile.skillsOffered?.length > 0) setSelectedRequestedSkill(profile.skillsOffered[0]._id);
    } catch (err) {
      console.error(err);
    }
  };

  const sendRequest = async () => {
    if (!selectedOfferedSkill || !selectedRequestedSkill) return alert('Please select a skill to offer and a skill to learn.');
    setRequestLoading(true);
    try {
      await api.post('/requests', {
        receiverId: profile._id,
        offeredSkillId: selectedOfferedSkill,
        requestedSkillId: selectedRequestedSkill
      });
      alert('Exchange request sent successfully!');
      setShowRequestModal(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to send request');
    } finally {
      setRequestLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading User Profile...</div>;
  if (!profile) return <div className="p-8 text-center text-slate-500 font-medium">User not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card overflow-hidden">
        <div className="bg-primary-600 h-32 bg-gradient-to-r from-primary-600 to-primary-800"></div>
        <div className="px-8 flex flex-col sm:flex-row gap-6 pb-8 relative -mt-12">
          <div className="h-24 w-24 rounded-full bg-white border-4 border-white shadow flex items-center justify-center text-slate-300 flex-shrink-0 relative overflow-hidden">
            <UserCircle className="w-full h-full text-slate-400" />
          </div>

          <div className="flex-grow pt-14 sm:pt-12">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  {profile.firstName && profile.lastName ? `${profile.firstName} ${profile.lastName}` : profile.username}
                  <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full ml-2">@{profile.username}</span>
                  {profile.isVerified && <BadgeCheck className="text-blue-500 h-5 w-5" title="Verified User" />}
                </h1>
                
                <div className="flex items-center text-sm text-slate-500 gap-4 mt-2 mb-3">
                  <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-slate-400" /> {profile.profileDetails?.location || 'India'}</span>
                  {profile.averageRating > 0 && <span className="flex items-center text-amber-500 font-bold"><Star className="h-4 w-4 fill-current mr-1" /> {profile.averageRating.toFixed(1)} / 5.0</span>}
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="bg-amber-100 text-amber-800 py-0.5 px-2 rounded-full font-bold text-sm">{profile.points || 0} pts</span>
                  {/* Badges Display */}
                  {profile.badges && profile.badges.length > 0 && (
                    <div className="flex items-center gap-1">
                      {profile.badges.map((badge, idx) => (
                        <span key={idx} className="bg-amber-50 border border-amber-200 text-amber-700 text-xs px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1" title={badge}>
                          🏆 {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {user._id !== profile._id && (
                <button onClick={openRequestModal} className="btn-primary shadow-md shrink-0">Send Request</button>
              )}
            </div>
          </div>
        </div>

        <div className="px-8 pb-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">About</h2>
                <p className="text-slate-700 leading-relaxed text-sm">{profile.profileDetails?.bio || <span className="text-slate-400 italic">No bio provided.</span>}</p>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-3 bg-primary-50 px-3 py-1 rounded inline-block text-primary-800">Can Teach</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skillsOffered?.length === 0 && <span className="text-sm text-slate-400 italic">No skills listed.</span>}
                  {profile.skillsOffered?.map(s => (
                    <span key={s._id} className="bg-white text-primary-700 border border-primary-200 shadow-sm text-sm font-medium px-3 py-1.5 rounded">{s.name}</span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-3 bg-amber-50 px-3 py-1 rounded inline-block text-amber-800">Wants to Learn</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skillsWanted?.length === 0 && <span className="text-sm text-slate-400 italic">No skills listed.</span>}
                  {profile.skillsWanted?.map(s => (
                    <span key={s._id} className="bg-white text-amber-700 border border-amber-200 shadow-sm text-sm font-medium px-3 py-1.5 rounded">{s.name}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
               {(profile.portfolio?.length > 0 || profile.certificates?.length > 0) && (
                <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                  <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-emerald-500"/> Verification & Portfolio</h2>
                  
                  {profile.portfolio?.length > 0 && (
                    <div className="mb-4">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Portfolio Links</span>
                      <ul className="list-disc pl-5 text-sm text-primary-600 space-y-1">
                        {profile.portfolio.map((link, i) => (
                          <li key={i}><a href={link} target="_blank" rel="noreferrer" className="hover:underline truncate block">{link}</a></li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {profile.certificates?.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Certificates</span>
                      <ul className="space-y-2">
                        {profile.certificates.map((cert, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                            <span className="font-medium flex-grow">{cert.name}</span>
                            <a href={cert.url.startsWith('/') ? `http://localhost:5000${cert.url}` : cert.url} target="_blank" rel="noreferrer" className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded hover:bg-slate-200 transition-colors font-medium">Verify Document</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="pt-8 border-t border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              Reviews & Feedback <span className="bg-slate-100 text-slate-500 text-sm py-0.5 px-2 rounded-full">{profile.reviews?.length || 0}</span>
            </h2>

            {user._id !== profile._id && (
              <form onSubmit={submitReview} className="mb-8 bg-slate-50 p-6 rounded-xl border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4">Leave a Review</h3>
                {reviewError && <div className="text-red-600 bg-red-50 p-2 text-sm rounded mb-4">{reviewError}</div>}
                {reviewSuccess && <div className="text-emerald-700 bg-emerald-50 p-2 text-sm rounded mb-4">{reviewSuccess}</div>}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
                  <select className="input-field w-32" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Terrible</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Your Comment</label>
                  <textarea required rows="3" className="input-field" placeholder="Share your experience learning from or teaching this user..." value={comment} onChange={e => setComment(e.target.value)}></textarea>
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            <div className="space-y-4">
              {profile.reviews?.length === 0 ? (
                <p className="text-slate-500 italic text-center py-4 bg-slate-50 rounded-xl border border-slate-100 border-dashed">No reviews yet. Be the first to share your experience!</p>
              ) : (
                profile.reviews?.map(review => (
                  <div key={review._id} className="p-4 rounded-xl border border-slate-100 hover:shadow-sm transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-slate-800">{review.reviewer?.username || 'Community Member'}</div>
                      <div className="flex items-center text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                    <div className="text-xs text-slate-400 mt-3">{new Date(review.createdAt).toLocaleDateString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Send Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Send Exchange Request</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Propose a skill barter with {profile.firstName || profile.username}</p>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">I want to learn from them:</label>
                <select 
                  className="input-field w-full" 
                  value={selectedRequestedSkill} 
                  onChange={(e) => setSelectedRequestedSkill(e.target.value)}
                  disabled={profile.skillsOffered?.length === 0}
                >
                  <option value="">Select a skill...</option>
                  {profile.skillsOffered?.map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
                {profile.skillsOffered?.length === 0 && <p className="text-xs text-red-500 mt-1">This user hasn't listed any skills they can teach yet.</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">I can teach them in return:</label>
                <select 
                  className="input-field w-full" 
                  value={selectedOfferedSkill} 
                  onChange={(e) => setSelectedOfferedSkill(e.target.value)}
                  disabled={mySkillsOffered.length === 0}
                >
                  <option value="">Select a skill...</option>
                  {mySkillsOffered.map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
                {mySkillsOffered.length === 0 && <p className="text-xs text-red-500 mt-1">You haven't added any skills you can teach to your profile yet.</p>}
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 justify-end flex gap-3">
              <button onClick={() => setShowRequestModal(false)} className="btn-secondary px-5" disabled={requestLoading}>Cancel</button>
              <button 
                onClick={sendRequest} 
                className="btn-primary px-6" 
                disabled={!selectedOfferedSkill || !selectedRequestedSkill || requestLoading}
              >
                {requestLoading ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default PublicProfile;
