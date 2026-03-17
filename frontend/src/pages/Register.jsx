import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, AlertCircle, Eye, EyeOff } from 'lucide-react';

const INDIAN_CITIES = [
  'Karimnagar', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad',
  'Chennai', 'Kolkata', 'Surat', 'Pune', 'Jaipur'
];

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    location: INDIAN_CITIES[0]
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Auto-prefix Indian country code if typing starts with a digit
    if (name === 'phone') {
      let phoneVal = value;
      if (phoneVal && !phoneVal.startsWith('+') && !phoneVal.startsWith('0')) {
        phoneVal = '+91 ' + phoneVal;
      }
      setFormData(prev => ({ ...prev, [name]: phoneVal }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]).+$/;
    if (!passwordRegex.test(formData.password)) {
      return setError('Password must contain at least one capital letter and one symbol');
    }

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/auth/register', formData);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-8 glass p-10 rounded-2xl shadow-xl border border-white/40 relative z-10">
        <div className="flex flex-col items-center">
          <BookOpen className="h-12 w-12 text-primary-600 mb-2" />
          <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
            Create an account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            Already have one? <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">Sign in here</Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2 border border-red-100">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="space-y-4 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                <input type="text" name="firstName" required className="input-field" value={formData.firstName} onChange={handleChange} placeholder="Aarav" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                <input type="text" name="lastName" required className="input-field" value={formData.lastName} onChange={handleChange} placeholder="Sharma" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input type="text" name="username" required className="input-field" value={formData.username} onChange={handleChange} placeholder="aarav_sharma" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input type="tel" name="phone" required className="input-field" value={formData.phone} onChange={handleChange} placeholder="+91 9876543210" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
              <input type="email" name="email" required className="input-field" value={formData.email} onChange={handleChange} placeholder="aarav@example.com" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
              <select name="location" className="input-field" value={formData.location} onChange={handleChange}>
                {INDIAN_CITIES.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password" required className="input-field pr-10"
                  value={formData.password} onChange={handleChange} placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-3 top-[28px] text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword" required className="input-field pr-10"
                  value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••"
                />
              </div>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-lg font-semibold">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </div>

      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 -m-32 w-96 h-96 bg-primary-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-0 left-0 -m-32 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
    </div>
  );
};

export default Register;
