import { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';
import api from '../services/api';
import Nav from '../components/Nav';
import { FaUserCircle, FaEnvelope, FaPhone, FaMapMarkerAlt, FaUser, FaClipboardCheck, FaCalendarAlt, FaCheckCircle } from 'react-icons/fa';

function Profile() {
  const { user, updateProfile, loading: authLoading } = useAuth();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [orderCount, setOrderCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Sync state with user profile
  useEffect(() => {
    if (user) {
      setName(user.name || user.username || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');

      // Load user statistics
      const fetchStats = async () => {
        try {
          const res = await api.get('/orders/');
          setOrderCount(res.data.length);
        } catch (e) {
          console.error('Error fetching user stats', e);
        }
      };
      fetchStats();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    if (!name) {
      setError('Name is a required field.');
      setLoading(false);
      return;
    }

    try {
      await updateProfile({
        name,
        phone,
        address,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="bg-slate-50 min-h-screen pb-16 flex flex-col">
      <Nav />

      {/* Floating Success Toast */}
      {success && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl animate-bounce">
          <FaCheckCircle className="text-emerald-400 w-5 h-5 shrink-0" />
          <span className="text-sm font-bold">Profile updated successfully!</span>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8 flex-1">
        
        {/* Profile Header Widget */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-6 md:p-8 text-white shadow-md border border-slate-700/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
            <FaUserCircle className="w-20 h-20 text-slate-400" />
            <div>
              <h1 className="text-2xl font-black">{name}</h1>
              <p className="text-slate-400 text-xs mt-1 capitalize">Role: {user.is_staff ? 'Administrator' : 'Valued Customer'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 divide-x divide-slate-750">
            <div className="px-4 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Orders</span>
              <span className="block font-black text-2xl text-orange-400 mt-0.5">{orderCount}</span>
            </div>
            <div className="px-4 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Account Status</span>
              <span className="block font-black text-sm text-emerald-400 mt-1 uppercase flex items-center gap-1 justify-center">
                <FaClipboardCheck className="w-3.5 h-3.5" /> Active
              </span>
            </div>
          </div>
        </div>

        {/* Profile Forms */}
        <div className="mt-8 flex flex-col md:flex-row gap-8">
          
          {/* Left Panel: Form */}
          <div className="md:w-2/3 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-xl font-bold text-slate-800 border-b border-slate-50 pb-4">Personal Details</h3>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                  />
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Email Address <span className="text-slate-400 italic">(Read-Only)</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm bg-slate-100 text-slate-400 cursor-not-allowed"
                  />
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 0123"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                  />
                  <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Default Delivery Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Suite #, Street Address, City"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                  />
                  <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || authLoading}
                className="w-full mt-4 py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Save Profile Details'
                )}
              </button>
            </form>
          </div>

          {/* Right Panel: Side Stats Info */}
          <div className="md:w-1/3 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800">Account Summary</h4>
              
              <div className="space-y-4 pt-2">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                    <FaCalendarAlt className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Join Date</span>
                    <span className="font-bold text-slate-800 text-sm">August 2026</span>
                  </div>
                </div>
                
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                    <FaClipboardCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Orders Placed</span>
                    <span className="font-bold text-slate-800 text-sm">{orderCount} Deliveries</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;
