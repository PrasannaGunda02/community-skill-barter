import { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { io } from 'socket.io-client';
import { BookOpen, LogOut, UserCircle, MessageSquare, Inbox, Trophy, Moon, Sun, Globe, Bell, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const newSocket = io('http://localhost:5000');
      newSocket.on('connect', () => {
        newSocket.emit('join_room', user._id);
      });
      newSocket.on('new_notification', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
      });
      return () => newSocket.close();
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications/unread');
      setNotifications(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const markAsRead = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              <span className="font-bold text-xl text-slate-800 dark:text-white tracking-tight">SkillBarter</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            
            {/* Language Selector */}
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Globe className="h-4 w-4" />
              <select 
                onChange={changeLanguage} 
                value={i18n.language}
                className="bg-transparent text-sm outline-none cursor-pointer dark:bg-slate-800"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {user ? (
              <>
                <Link to="/leaderboard" className="text-slate-500 hover:text-amber-500 dark:text-slate-400 dark:hover:text-amber-400 transition-colors" title="Leaderboard">
                  <Trophy className="h-6 w-6" />
                </Link>
                <Link to="/requests" className="text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors" title="Exchange Requests">
                  <Inbox className="h-6 w-6" />
                </Link>
                <Link to="/messages" className="text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors" title="Messages">
                  <MessageSquare className="h-6 w-6" />
                </Link>
                {/* Notifications Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors mt-2"
                    title="Notifications"
                  >
                    <Bell className="h-6 w-6" />
                    {notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                        {notifications.length > 9 ? '9+' : notifications.length}
                      </span>
                    )}
                  </button>
                  
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                        <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                            No new notifications
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div key={notif._id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex gap-3 border-b border-slate-50 dark:border-slate-700/50 last:border-0 relative group">
                              <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Inbox className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-slate-700 dark:text-slate-300">
                                  {notif.content}
                                </p>
                                <span className="text-xs text-slate-400 mt-1 block">
                                  {new Date(notif.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <button 
                                onClick={(e) => markAsRead(notif._id, e)}
                                className="text-slate-400 hover:text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 right-3 bg-white dark:bg-slate-800 rounded-full"
                                title="Mark as read"
                              >
                                <CheckCircle className="h-5 w-5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative group cursor-pointer">
                  <div className="flex items-center gap-2 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 transition-colors py-2">
                    <UserCircle className="h-6 w-6" />
                    <span className="font-medium">{user.username}</span>
                  </div>
                  <div className="absolute right-0 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg py-1 hidden group-hover:block border border-slate-100 dark:border-slate-700">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700">My Profile</Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-slate-700 flex items-center gap-2">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link to="/login" className="text-slate-600 dark:text-slate-300 font-medium hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2">{t('Login')}</Link>
                <Link to="/register" className="btn-primary">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
