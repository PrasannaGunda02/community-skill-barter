import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useContext, useEffect } from 'react';
import { AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import Requests from './pages/Requests';
import Messages from './pages/Messages';
import Leaderboard from './pages/Leaderboard';
import Resources from './pages/Resources';
import Discover from './pages/Discover';
import Sessions from './pages/Sessions';
import Recommendations from './pages/Recommendations';
import Roadmap from './pages/Roadmap';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';
import Home from './pages/Home';
import Sidebar from './components/Sidebar';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  const { user } = useContext(AuthContext); // Can't easily use useContext here since AuthProvider is inside main.jsx. Better to make a Layout wrapper.
  return (
    <Router>
      <div className="h-screen bg-slate-50 dark:bg-slate-950 flex flex-col relative overflow-hidden transition-colors duration-200">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          {/* We will conditionally render Sidebar inside a wrapper, or just render it if user is available but App is not wrapped in AuthContext directly here without restructuring. Let's create a MainContent wrapper inside App.jsx */}
          <MainContent />
        </div>
      </div>
    </Router>
  );
}

const MainContent = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthError = () => {
      if (logout) logout();
      navigate('/');
    };
    window.addEventListener('auth_error', handleAuthError);
    return () => window.removeEventListener('auth_error', handleAuthError);
  }, [logout, navigate]);

  return (
    <>
      {user && <Sidebar />}
      <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 relative w-full h-full">
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Home />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/discover" element={<PrivateRoute><Discover /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/profile/:id" element={<PrivateRoute><PublicProfile /></PrivateRoute>} />
          <Route path="/requests" element={<PrivateRoute><Requests /></PrivateRoute>} />
          <Route path="/recommendations" element={<PrivateRoute><Recommendations /></PrivateRoute>} />
          <Route path="/roadmap" element={<PrivateRoute><Roadmap /></PrivateRoute>} />
          <Route path="/sessions" element={<PrivateRoute><Sessions /></PrivateRoute>} />
          <Route path="/resources" element={<PrivateRoute><Resources /></PrivateRoute>} />
          <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
          <Route path="/about" element={<PrivateRoute><About /></PrivateRoute>} />
        </Routes>
      </main>
    </>
  );
};

export default App;
