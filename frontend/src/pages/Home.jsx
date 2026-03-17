import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Trophy, Target, MessageSquare, ShieldCheck, Mail } from 'lucide-react';
import api from '../services/api';

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
    <div className="h-12 w-12 bg-primary-50 dark:bg-primary-900/50 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400 mb-4">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{title}</h3>
    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
      {description}
    </p>
  </div>
);

const StepCard = ({ number, title, description }) => (
  <div className="relative p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
    <div className="absolute -top-4 -left-4 h-10 w-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
      {number}
    </div>
    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 mt-2">{title}</h3>
    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
      {description}
    </p>
  </div>
);

const Home = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      // Assuming you have an api.js setup in services/api
      const { data } = await api.post('/contact', formData);
      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setStatus(null), 3000);
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus('error');
      setTimeout(() => setStatus(null), 3000);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors duration-200">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32 sm:pt-32 sm:pb-40">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold mb-8 border border-primary-100 dark:border-primary-800">
            <span className="flex h-2 w-2 rounded-full bg-primary-600 dark:bg-primary-400"></span>
            Join the fast-growing learning community
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8">
            Learn Anything. <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-400 dark:to-indigo-400">
              Exchange Your Skills.
            </span>
          </h1>
          
          <p className="mt-4 max-w-2xl text-lg md:text-xl text-slate-600 dark:text-slate-300 mx-auto mb-10 leading-relaxed">
            Trade what you know for what you want to learn. No money involved, just a community of passionate individuals growing together.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register" className="px-8 py-4 rounded-xl bg-primary-600 text-white font-bold text-lg hover:bg-primary-700 focus:ring-4 focus:ring-primary-500/30 transition-all shadow-lg shadow-primary-500/30 w-full sm:w-auto">
              Get Started for Free
            </Link>
            <a href="#how-it-works" className="px-8 py-4 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all w-full sm:w-auto">
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-12">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">10k+</div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Users</div>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">50k+</div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Skills Bartered</div>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">4.9/5</div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Average Rating</div>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">150+</div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Skill Categories</div>
              </div>
            </div>
         </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base text-primary-600 dark:text-primary-400 font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Everything you need to learn & grow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={Users} 
              title="Smart Matching" 
              description="Our algorithm connects you with users who want your skills and have the skills you're looking for." 
            />
            <FeatureCard 
              icon={MessageSquare} 
              title="Real-time Chat" 
              description="Communicate easily with potential skill partners using our integrated messaging system." 
            />
            <FeatureCard 
              icon={Trophy} 
              title="Gamified Learning" 
              description="Earn points, unlock badges, and climb the leaderboard as you bartering skills and help others." 
            />
            <FeatureCard 
              icon={Target} 
              title="Personalized Roadmaps" 
              description="Get step-by-step guidance on your learning journey tailored to your specific goals." 
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title="Verified Trust" 
              description="Build trust through community ratings, reviews, and verified skill endorsements." 
            />
            <FeatureCard 
              icon={BookOpen} 
              title="Resource Library" 
              description="Access a curated library of tutorials, courses, and helpful links shared by the community." 
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              How SkillBarter Works
            </h2>
            <p className="mt-4 max-w-2xl text-xl text-slate-500 dark:text-slate-400 mx-auto">
              Start trading your knowledge in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12 mx-auto max-w-5xl">
            <StepCard number="1" title="Create a Profile" description="Sign up and list the skills you can offer and the skills you want to learn." />
            <StepCard number="2" title="Find a Match" description="Browse the requests board or get automated recommendations for perfect barter partners." />
            <StepCard number="3" title="Learn & Share" description="Connect via chat, schedule a session, and start exchanging knowledge." />
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="py-24 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-primary-600 p-10 text-white flex flex-col justify-center">
                <h3 className="text-3xl font-bold mb-4">Get in Touch</h3>
                <p className="mb-8 text-primary-100">
                  Have questions about the platform? Want to suggest a feature? We'd love to hear from you.
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Mail className="h-6 w-6 text-primary-200" />
                    <span>support@skillbarter.com</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <MessageSquare className="h-6 w-6 text-primary-200" />
                    <span>Join our Discord Community</span>
                  </div>
                </div>
              </div>
              
              <div className="p-10">
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Send a Message</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                    <input 
                      type="text" 
                      id="name" 
                      name="name" 
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-shadow"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                    <input 
                      type="email" 
                      id="email" 
                      name="email" 
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-shadow"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Message</label>
                    <textarea 
                      id="message" 
                      name="message" 
                      rows="4" 
                      required
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-shadow resize-none"
                      placeholder="How can we help you?"
                    ></textarea>
                  </div>
                  <button 
                    type="submit" 
                    disabled={status === 'sending' || status === 'success'}
                    className="w-full py-3 px-4 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                  >
                    {status === 'sending' ? 'Sending...' : status === 'success' ? 'Message Sent!' : status === 'error' ? 'Failed to Send' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 border-t border-slate-800 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary-500" />
              <span className="font-bold text-xl text-white tracking-tight">SkillBarter</span>
            </div>
            <div className="text-sm">
              &copy; {new Date().getFullYear()} SkillBarter Platform. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
