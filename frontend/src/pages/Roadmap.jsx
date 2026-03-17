import { useState } from 'react';
import api from '../services/api';
import { Map, Search, ArrowRight, BookOpen } from 'lucide-react';

const Roadmap = () => {
  const [skill, setSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [roadmapData, setRoadmapData] = useState(null);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!skill.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await api.get(`/roadmaps/${encodeURIComponent(skill.trim())}`);
      setRoadmapData(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to generate roadmap. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <div className="bg-indigo-100 dark:bg-indigo-900/40 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Map className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">Learning Roadmap Generator</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Not sure where to start? Enter a skill you want to learn, and we'll generate a step-by-step learning path for you!
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 md:p-8 mb-8">
        <form onSubmit={handleGenerate} className="flex gap-3">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input 
              type="text" 
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g., Python, Web Development, Guitar, Graphic Design..." 
              className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 dark:text-white transition-all shadow-sm"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading || !skill.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span> Generating...
              </span>
            ) : (
              <span className="flex items-center gap-2">Generate Path <ArrowRight className="h-4 w-4" /></span>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-center mb-8 border border-red-200 dark:border-red-800/50">
          {error}
        </div>
      )}

      {roadmapData && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 text-center">
            Your Path to Master <span className="text-indigo-600 dark:text-indigo-400">"{roadmapData.skill}"</span>
          </h2>
          
          <div className="relative border-l-2 border-indigo-200 dark:border-indigo-800/50 ml-4 md:ml-12 pl-6 md:pl-8 space-y-8">
            {roadmapData.roadmap.map((step, index) => (
              <div key={index} className="relative">
                <div className="absolute -left-10 md:-left-12 mt-1.5 bg-indigo-600 dark:bg-indigo-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-md border-4 border-white dark:border-slate-900 z-10">
                  {index + 1}
                </div>
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-800/50 transition-all">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{step}</h3>
                  <div className="mt-4 flex gap-3">
                    <button className="text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg hover:bg-indigo-100 flex items-center gap-1.5 transition-colors">
                      <BookOpen className="h-4 w-4" /> Find Resources
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-white mb-2">Ready to start?</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">Go to the Discover page to find users who can teach you the first step!</p>
            <a href="/discover" className="btn-secondary">Find Teachers</a>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roadmap;
