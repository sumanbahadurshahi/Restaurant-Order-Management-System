import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { useCart } from '../Context/CartContext';
import { GiFoodTruck } from 'react-icons/gi';
import { LiaShoppingBasketSolid } from 'react-icons/lia';
import { FaSearch, FaUserCircle, FaBars, FaTimes, FaUser, FaSignOutAlt, FaClipboardList, FaLock } from 'react-icons/fa';

function Nav({ searchQuery, setSearchQuery }) {
  const { user, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Cart item count
  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const toggleProfileDropdown = () => setIsProfileDropdownOpen(!isProfileDropdownOpen);

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-12 h-12 bg-gradient-to-tr from-orange-400 to-amber-500 rounded-2xl flex justify-center items-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-all duration-300">
                <GiFoodTruck className="w-8 h-8 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent group-hover:text-orange-500 transition-colors">
                Bite<span className="text-orange-500">Dash</span>
              </span>
            </Link>
          </div>

          {/* Search Bar - Hidden on small screens, shown in nav if on homepage or redirected */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
            {setSearchQuery !== undefined && (
              <form onSubmit={handleSearchSubmit} className="w-full relative">
                <input
                  type="text"
                  placeholder="Craving something delicious? Search here..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-24 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                />
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs px-4 py-2 rounded-full transition-all"
                >
                  Search
                </button>
              </form>
            )}
          </div>

          {/* Desktop Navigation Items */}
          <div className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-semibold hover:text-orange-500 transition-colors ${
                location.pathname === '/' ? 'text-orange-500' : 'text-slate-600'
              }`}
            >
              Menu
            </Link>

            {user && !isAdmin && (
              <Link
                to="/my-orders"
                className={`text-sm font-semibold hover:text-orange-500 transition-colors ${
                  location.pathname === '/my-orders' ? 'text-orange-500' : 'text-slate-600'
                }`}
              >
                My Orders
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:text-orange-600 transition-colors bg-orange-50 px-3 py-1.5 rounded-full"
              >
                <FaLock className="w-3 h-3" /> Admin Dashboard
              </Link>
            )}

            {/* Shopping Cart Button */}
            {!isAdmin && (
              <Link
                to="/cart"
                className="relative w-12 h-12 bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-500 rounded-full flex items-center justify-center border border-slate-100 transition-all group"
              >
                <LiaShoppingBasketSolid className="w-6 h-6 group-hover:scale-110 transition-transform" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white animate-bounce shadow-md">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Buttons / Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={toggleProfileDropdown}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-orange-500 focus:outline-none py-2"
                >
                  <FaUserCircle className="w-8 h-8 text-slate-400 group-hover:text-orange-500" />
                  <div className="text-left hidden xl:block">
                    <p className="leading-none text-slate-800 font-bold max-w-[120px] truncate">{user.name}</p>
                    <span className="text-[10px] text-slate-400 capitalize">{isAdmin ? 'Manager' : 'Customer'}</span>
                  </div>
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 transition-all">
                    <div className="px-4 py-2 border-b border-slate-50">
                      <p className="font-bold text-slate-800 truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                    </div>
                    
                    {!isAdmin && (
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-orange-500 transition-colors"
                        >
                          <FaUser className="w-4 h-4 text-slate-400" /> My Profile
                        </Link>
                        <Link
                          to="/my-orders"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-orange-500 transition-colors"
                        >
                          <FaClipboardList className="w-4 h-4 text-slate-400" /> Order History
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-orange-500 transition-colors"
                      >
                        <FaLock className="w-4 h-4 text-slate-400" /> Admin Console
                      </Link>
                    )}

                    <button
                      onClick={handleLogoutClick}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-slate-50 mt-1"
                    >
                      <FaSignOutAlt className="w-4 h-4 text-red-400" /> Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-600 hover:text-orange-500 transition-colors px-4 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-full px-5 py-2.5 shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-95 transition-all"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden gap-4">
            {!isAdmin && (
              <Link
                to="/cart"
                className="relative w-10 h-10 bg-slate-50 text-slate-700 rounded-full flex items-center justify-center border border-slate-100"
              >
                <LiaShoppingBasketSolid className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            )}
            
            <button
              onClick={toggleMobileMenu}
              className="text-slate-600 hover:text-orange-500 focus:outline-none p-1"
            >
              {isMobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white py-4 px-4 space-y-4 shadow-xl">
          {/* Search bar inside drawer */}
          {setSearchQuery !== undefined && (
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search food items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500 bg-slate-50"
              />
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </form>
          )}

          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50 ${
                location.pathname === '/' ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600'
              }`}
            >
              Home Menu
            </Link>

            {user && !isAdmin && (
              <>
                <Link
                  to="/my-orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50 ${
                    location.pathname === '/my-orders' ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600'
                  }`}
                >
                  My Orders
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50 ${
                    location.pathname === '/profile' ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600'
                  }`}
                >
                  My Profile
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-semibold text-sm text-orange-500 bg-orange-50 hover:bg-orange-100"
              >
                <FaLock className="w-4 h-4" /> Admin Dashboard
              </Link>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3">
                  <FaUserCircle className="w-10 h-10 text-slate-400" />
                  <div>
                    <p className="font-bold text-slate-800 text-sm leading-tight">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-red-100 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FaSignOutAlt className="w-4 h-4" /> Log Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-md transition-all animate-pulse"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Nav;
