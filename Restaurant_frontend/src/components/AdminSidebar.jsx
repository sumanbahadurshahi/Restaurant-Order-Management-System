import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { GiFoodTruck } from 'react-icons/gi';
import { FaChartBar, FaTags, FaUtensils, FaUsers, FaShoppingBag, FaSignOutAlt, FaHome, FaBars, FaTimes, FaUserCircle } from 'react-icons/fa';

function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: '/admin/dashboard', icon: <FaChartBar className="w-4 h-4" /> },
    { name: 'Categories', path: '/admin/categories', icon: <FaTags className="w-4 h-4" /> },
    { name: 'Foods Menu', path: '/admin/foods', icon: <FaUtensils className="w-4 h-4" /> },
    { name: 'Customers', path: '/admin/customers', icon: <FaUsers className="w-4 h-4" /> },
    { name: 'Orders List', path: '/admin/orders', icon: <FaShoppingBag className="w-4 h-4" /> },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 p-6">
      {/* Brand logo header */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-6 mb-6 shrink-0">
        <div className="w-10 h-10 bg-gradient-to-tr from-orange-400 to-amber-500 rounded-xl flex justify-center items-center shadow-lg shadow-orange-500/10">
          <GiFoodTruck className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="text-base font-extrabold tracking-tight text-white block leading-none">BiteDash</span>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Manager Console</span>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isActive 
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/15' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User profile dropdown drawer block */}
      {user && (
        <div className="bg-slate-800/40 rounded-2xl p-4 mb-4 border border-slate-850 shrink-0">
          <div className="flex items-center gap-3">
            <FaUserCircle className="w-9 h-9 text-slate-500" />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white text-xs truncate leading-tight">{user.name}</p>
              <span className="text-[9px] text-slate-500 block capitalize">Console Admin</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom utility links */}
      <div className="border-t border-slate-800 pt-4 space-y-1 shrink-0">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-slate-850 hover:text-white transition-colors"
        >
          <FaHome className="w-4 h-4 text-slate-500" />
          <span>Customer Site</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-colors"
        >
          <FaSignOutAlt className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile admin header banner */}
      <div className="lg:hidden bg-slate-900 border-b border-slate-800 h-16 px-4 flex items-center justify-between sticky top-0 z-35 text-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-orange-400 to-amber-500 rounded-lg flex items-center justify-center">
            <GiFoodTruck className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">BiteDash Admin</span>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 hover:text-orange-500 focus:outline-none transition-colors"
        >
          {isOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"
        />
      )}

      {/* Mobile sidebar drawer drawer */}
      <div className={`lg:hidden fixed top-0 bottom-0 left-0 z-50 w-64 transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {sidebarContent}
      </div>

      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-slate-850">
        {sidebarContent}
      </div>
    </>
  );
}

export default AdminSidebar;
