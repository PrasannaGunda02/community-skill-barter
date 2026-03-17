import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Forgot Password State
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data, rememberMe);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email) return setError('Please enter your email first.');
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSuccess(res.data.message);
      setIsOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) return setError('Passwords do not match');
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.post('/auth/reset-password', { email, otp, newPassword });
      setSuccess(res.data.message);
      setIsForgotMode(false);
      setIsOtpSent(false);
      setPassword('');
      setOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 glass p-10 rounded-2xl shadow-xl border border-white/40">
        <div className="flex flex-col items-center">
          <BookOpen className="h-12 w-12 text-primary-600 mb-2" />
          <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            Or <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">create a new account</Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" autoComplete="off" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2 border border-red-100">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-sm flex items-center gap-2 border border-emerald-100">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {!isForgotMode ? (
            <>
              <div className="space-y-4 shadow-sm">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email or Username</label>
                  <input type="text" autoComplete="username" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email or Username" />
                </div>
                <div className="relative">
                  <div className="flex justify-between">
                     <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                     <button type="button" onClick={() => setIsForgotMode(true)} className="text-sm font-medium text-primary-600 hover:text-primary-500">Forgot password?</button>
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    autoComplete="current-password"
                    required className="input-field pr-10" 
                    value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" 
                  />
                  <button 
                    type="button" 
                    className="absolute right-3 top-[28px] text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center">
                <input 
                  id="remember-me" 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900">
                  Remember me
                </label>
              </div>

              <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-lg font-semibold">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </>
          ) : (
            <>
              <div className="space-y-4 shadow-sm">
                {!isOtpSent ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
                      <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your registered email" />
                    </div>
                    <button type="button" onClick={handleForgotPassword} disabled={loading} className="w-full btn-primary py-3 font-semibold">
                      {loading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Enter OTP sent to {email}</label>
                      <input type="text" required className="input-field" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" maxLength="6" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                      <input type="password" required className="input-field" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                      <input type="password" required className="input-field" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="••••••••" />
                    </div>
                    <button type="button" onClick={handleResetPassword} disabled={loading} className="w-full btn-primary py-3 font-semibold">
                      {loading ? 'Resetting Password...' : 'Reset Password'}
                    </button>
                  </>
                )}
              </div>
              <button type="button" onClick={() => { setIsForgotMode(false); setIsOtpSent(false); setError(null); setSuccess(null); }} className="w-full btn-secondary py-3 font-semibold mt-3">
                Back to Login
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
