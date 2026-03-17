import { Info, Github, Linkedin, Mail, Instagram, MessageCircle, Send } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="card bg-white dark:bg-slate-800 overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700 mb-8 rounded-2xl">
        <div className="h-32 bg-gradient-to-r from-primary-600 to-primary-400 w-full relative">
            <div className="absolute -bottom-12 left-8 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-md border-4 border-white dark:border-slate-800">
               <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                    <Info className="w-10 h-10 text-primary-600 dark:text-primary-400" />
               </div>
            </div>
        </div>
        
        <div className="pt-16 pb-8 px-8">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">About Skill Barter</h1>
            <h3 className="text-lg font-medium text-primary-600 dark:text-primary-400 mb-6">Learn, Share & Grow Together</h3>
            
            <div className="space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                    Community Skill Barter is a revolutionary platform designed to foster a culture of mutual learning and knowledge exchange. We believe that everyone has something valuable to teach and something new they wish to learn.
                </p>
                <p>
                    Instead of money bridging the gap between mentorship and learning, our platform uses a direct skill-for-skill exchange. Want to learn Web Development? Offer your expertise in Guitar, Public Speaking, or Digital Marketing in return! 
                </p>
                <p>
                    Our mission is to make high-quality education and mentorship accessible to everyone across India and the globe, building a tight-knit community of lifelong learners.
                </p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6 bg-white dark:bg-slate-800 border dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Connect With Us</h2>
              <div className="flex flex-col gap-4">
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-pink-50 dark:hover:bg-pink-900/20 text-slate-700 dark:text-slate-200 hover:text-pink-600 dark:hover:text-pink-400 transition-colors border border-transparent hover:border-pink-200 dark:hover:border-pink-800/30">
                      <Instagram className="w-6 h-6" />
                      <span className="font-medium">Instagram</span>
                  </a>
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800/30">
                      <Linkedin className="w-6 h-6" />
                      <span className="font-medium">LinkedIn</span>
                  </a>
                  <a href="mailto:contact@example.com" className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-700 dark:text-slate-200 hover:text-red-500 transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-800/30">
                      <Mail className="w-6 h-6" />
                      <span className="font-medium">Gmail</span>
                  </a>
              </div>
          </div>

          <div className="card p-6 bg-white dark:bg-slate-800 border dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Community Channels</h2>
              <div className="flex flex-col gap-4">
                  <a href="https://wa.me" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-slate-700 dark:text-slate-200 hover:text-green-600 dark:hover:text-green-400 transition-colors border border-transparent hover:border-green-200 dark:hover:border-green-800/30">
                      <MessageCircle className="w-6 h-6" />
                      <span className="font-medium">WhatsApp Community</span>
                  </a>
                  <a href="https://t.me" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 text-slate-700 dark:text-slate-200 hover:text-sky-500 transition-colors border border-transparent hover:border-sky-200 dark:hover:border-sky-800/30">
                      <Send className="w-6 h-6" />
                      <span className="font-medium">Telegram Channel</span>
                  </a>
                  <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-600">
                      <Github className="w-6 h-6" />
                      <span className="font-medium">Open Source Github</span>
                  </a>
              </div>
          </div>
      </div>
    </div>
  );
};

export default About;
