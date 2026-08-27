import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { GiFoodTruck } from 'react-icons/gi';
import { FaEnvelope, FaLock, FaExclamationCircle } from 'react-icons/fa';

function Login() {
  const { login, user, loading, error: authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Where to redirect after login
  const from = location.state?.from?.pathname || '/';

  // If already logged in, redirect away
  useEffect(() => {
    if (user) {
      if (user.is_staff) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    }
  }, [user, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    try {
      const loggedUser = await login(email, password);
      if (loggedUser.is_staff) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      // Error handled by AuthContext, set local error representation
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  // Helper to quickly log in with mock credentials
  const handleQuickLogin = (emailVal, passVal) => {
    setEmail(emailVal);
    setPassword(passVal);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-slate-100">
        
        {/* Left pane: Marketing and graphics */}
        <div className="md:w-1/2 bg-gradient-to-br from-orange-400 to-amber-500 p-8 md:p-12 text-white flex flex-col justify-between items-center text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg">
              <GiFoodTruck className="w-10 h-10 text-white animate-bounce" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">BiteDash</h1>
            <p className="text-orange-50 font-medium">Delectable dishes delivered in a flash.</p>
          </div>
          
          <div className="my-8 hidden md:block">
            <img 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=60" 
              alt="Delicious burger"
              className="w-48 h-48 object-cover rounded-full border-4 border-white/25 shadow-2xl mx-auto transform hover:rotate-6 transition-all duration-300"
            />
          </div>

          <div className="text-sm text-orange-100 font-light">
            Register for access to personalized menus, order tracking, and exclusive discounts.
          </div>
        </div>

        {/* Right pane: Form */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Welcome Back!</h2>
            <p className="text-slate-400 text-sm mt-1">Please sign in to order your food.</p>
          </div>

          {/* Errors */}
          {(error || authError) && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700 text-sm animate-shake">
              <FaExclamationCircle className="w-5 h-5 shrink-0" />
              <p>{error || authError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                />
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                />
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-semibold rounded-xl shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition-all text-sm flex items-center justify-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Demo Accounts</p>
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleQuickLogin('customer@restaurant.com', 'customer123')}
                className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-500 rounded-lg text-slate-600 transition-all border border-slate-200/50"
              >
                Customer Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@restaurant.com', 'admin123')}
                className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-500 rounded-lg text-slate-600 transition-all border border-slate-200/50"
              >
                Manager Demo
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-orange-500 font-bold hover:underline">
              Sign up free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
