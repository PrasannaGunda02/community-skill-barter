import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter, Plus, Star, TrendingUp, MapPin, UserCircle, BadgeCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIES = ['All', 'Technology', 'Languages', 'Arts & Design', 'Business', 'Music', 'Cooking', 'Fitness', 'Other'];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [skillPosts, setSkillPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterType, setFilterType] = useState('All'); // 'All', 'offering', 'seeking'

  // Dashboard Data
  const [suggestedMatches, setSuggestedMatches] = useState([]);
  const [trendingSkills, setTrendingSkills] = useState([]);

  // Compose Post Modal
  const [isPosting, setIsPosting] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', description: '', category: 'Technology', skillType: 'offering', tags: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();
    fetchDashboardData();
  }, [searchQuery, selectedCategory, filterType]);

  const fetchPosts = async () => {
    try {
      let url = '/skillposts?';
      if (searchQuery) url += `keyword=${searchQuery}&`;
      if (selectedCategory !== 'All') url += `category=${selectedCategory}&`;
      if (filterType !== 'All') url += `type=${filterType}`;
      
      const { data } = await api.get(url);
      setSkillPosts(data);
    } catch (err) {
      console.error('Error fetching skill posts:', err);
    }
  };

  const fetchDashboardData = async () => {
    try {
      try {
        const matchesRes = await api.get('/matches');
        setSuggestedMatches(matchesRes.data || []);
      } catch(e) {}
      
      try {
        const trendingRes = await api.get('/skills/trending');
        setTrendingSkills(trendingRes.data || []);
      } catch(e) {}
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const tagsArray = newPost.tags.split(',').map(t => t.trim()).filter(t => t);
      await api.post('/skillposts', { ...newPost, tags: tagsArray });
      setIsPosting(false);
      setNewPost({ title: '', description: '', category: 'Technology', skillType: 'offering', tags: '' });
      fetchPosts(); // Refresh feed
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {/* Create Post Modal Overlay */}
      {isPosting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Create Skill Post</h2>
              <button onClick={() => setIsPosting(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5"/></button>
            </div>
            <form onSubmit={handleCreatePost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input type="text" required className="input-field" placeholder="E.g., I can teach you React.js for free" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea required rows="3" className="input-field" placeholder="Provide details about what you are offering or looking for..." value={newPost.description} onChange={e => setNewPost({...newPost, description: e.target.value})}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <select className="input-field" value={newPost.skillType} onChange={e => setNewPost({...newPost, skillType: e.target.value})}>
                    <option value="offering">I am Offering</option>
                    <option value="seeking">I am Looking for</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select className="input-field" value={newPost.category} onChange={e => setNewPost({...newPost, category: e.target.value})}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tags (comma separated)</label>
                <input type="text" className="input-field" placeholder="react, frontend, html" value={newPost.tags} onChange={e => setNewPost({...newPost, tags: e.target.value})} />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsPosting(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Posting...' : 'Publish Post'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Discover Skills</h1>
          <p className="text-slate-500 mt-2">Find your perfect skill exchange partner in the community.</p>
        </div>
        <button onClick={() => setIsPosting(true)} className="btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
          <Plus className="h-5 w-5 mr-2" /> Post a Skill
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10 bg-slate-50"
            placeholder="Search for skills, topics, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-4">
          <select 
            className="input-field bg-slate-50 min-w-[150px]"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          
          <select 
            className="input-field bg-slate-50"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="offering">Offering</option>
            <option value="seeking">Seeking</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            Skill Feed
          </h2>
          
          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading feed...</div>
          ) : skillPosts.length === 0 ? (
            <div className="card p-12 text-center bg-white border-dashed border-2">
              <p className="text-slate-500 font-medium text-lg mb-2">No skill posts found</p>
              <p className="text-slate-400 text-sm">Be the first to create a post in this category!</p>
            </div>
          ) : (
            skillPosts.map(post => (
              <div key={post._id} className="card p-6 hover:border-primary-300 transition-colors group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                      <UserCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 flex items-center gap-1">
                        {post.author.firstName && post.author.lastName ? `${post.author.firstName} ${post.author.lastName}` : post.author.username}
                        {post.author.isVerified && <BadgeCheck className="h-4 w-4 text-blue-500" />}
                      </h3>
                      <div className="flex items-center text-xs text-slate-500 gap-2 mt-0.5">
                        <span className="flex items-center"><MapPin className="h-3 w-3 mr-0.5" /> {post.author.profileDetails?.location || 'India'}</span>
                        {post.author.averageRating > 0 && <span className="flex items-center text-amber-500"><Star className="h-3 w-3 fill-current mr-0.5" /> {post.author.averageRating.toFixed(1)}</span>}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide ${post.skillType === 'offering' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {post.skillType === 'offering' ? 'Teaching' : 'Learning'}
                  </span>
                </div>
                
                <h4 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-primary-600 transition-colors">{post.title}</h4>
                <p className="text-slate-600 mb-4 line-clamp-3">{post.description}</p>
                
                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">{post.category}</span>
                    {post.tags?.map((tag, i) => (
                      <span key={i} className="bg-slate-50 text-slate-500 text-xs px-2 py-1 rounded border border-slate-100">#{tag}</span>
                    ))}
                  </div>
                  <button className="btn-secondary text-sm px-4 py-1.5 whitespace-nowrap">Connect</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Personalized Matches Box */}
          <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-xl shadow-primary-900/10">
            <h2 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Star className="h-5 w-5 fill-current text-amber-400" />
              Top Match For You
            </h2>
            <p className="text-primary-100 text-sm mb-4">Based on your shared skills</p>
            
            {suggestedMatches.length > 0 ? (
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm border border-white/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-bl-lg z-10">
                  {suggestedMatches[0].matchPercentage}% Match
                </div>
                <div className="font-bold text-lg mb-1">{suggestedMatches[0].user.firstName || suggestedMatches[0].user.username}</div>
                <div className="text-sm text-primary-100 mb-1">
                  <span className="font-semibold text-white">Can Teach:</span> {suggestedMatches[0].offersWantedSkills?.[0]?.name || suggestedMatches[0].user.skillsOffered?.[0]?.name || 'Various'}
                </div>
                <div className="text-sm text-primary-100 mb-3">
                  <span className="font-semibold text-white">Wants to Learn:</span> {suggestedMatches[0].wantsOfferedSkills?.[0]?.name || suggestedMatches[0].user.skillsWanted?.[0]?.name || 'Various'}
                </div>
                <Link to={`/profile/${suggestedMatches[0].user._id}`} className="block text-center w-full bg-white text-primary-700 py-2 rounded-lg font-bold text-sm hover:bg-primary-50 transition-colors">
                  View Profile
                </Link>
              </div>
            ) : (
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm border border-white/20 text-center">
                <p className="text-sm text-primary-100">Update your Profile with Skills Offered & Wanted to get matching algorithms working!</p>
                <Link to="/profile" className="inline-block mt-3 bg-white text-primary-700 py-1.5 px-4 rounded-lg font-bold text-sm hover:bg-primary-50 transition-colors">Go to Profile</Link>
              </div>
            )}
          </div>

          {/* Trending Box */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <TrendingUp className="text-primary-600 h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-800">Trending Skills</h2>
            </div>
            <ul className="space-y-3">
              {trendingSkills.length > 0 ? trendingSkills.map((skill, idx) => (
                <li key={skill._id || idx} className="flex items-center gap-3">
                  <span className="text-slate-400 font-bold text-sm w-4">{idx + 1}.</span>
                  <span className="font-medium text-slate-700">{skill.name}</span>
                </li>
              )) : (
                <li className="text-sm text-slate-500 italic">No trending data yet.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
