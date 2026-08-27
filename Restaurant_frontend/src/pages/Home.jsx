import { useState, useEffect } from 'react';
import Nav from '../components/Nav';
import Card from '../components/Card';
import api from '../services/api';
import { useCart } from '../Context/CartContext';
import { useAuth } from '../Context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toNepaliNumber } from '../utils/nepaliNumber';

// Icons
import { MdBallot, MdFreeBreakfast, MdRestaurantMenu } from 'react-icons/md';
import { TbSoupFilled } from 'react-icons/tb';
import { FaPastafarianism, FaHamburger, FaUtensils, FaArrowRight, FaShoppingBasket, FaCheckCircle } from 'react-icons/fa';
import { GiFullPizza } from 'react-icons/gi';

function Home() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedFood, setSelectedFood] = useState(null); // Detail Modal food
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [foodsRes, categoriesRes] = await Promise.all([
          api.get('/foods/'),
          api.get('/categories/')
        ]);
        setFoods(foodsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Preset Category Icon mapping
  const getCategoryIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower === 'all') return <MdBallot className="w-8 h-8" />;
    if (lower === 'breakfast') return <MdFreeBreakfast className="w-8 h-8" />;
    if (lower === 'soups') return <TbSoupFilled className="w-8 h-8" />;
    if (lower === 'pasta') return <FaPastafarianism className="w-8 h-8" />;
    if (lower === 'main course' || lower === 'main_course') return <MdRestaurantMenu className="w-8 h-8" />;
    if (lower === 'pizza') return <GiFullPizza className="w-8 h-8" />;
    if (lower === 'burgers' || lower === 'burger') return <FaHamburger className="w-8 h-8" />;
    return <FaUtensils className="w-8 h-8" />;
  };

  // Add to cart helper with alerts
  const handleAddToCart = (foodItem) => {
    addToCart(foodItem, 1);
    setToastMessage(`Added ${foodItem.name} to cart!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Filters logic
  const filteredFoods = foods.filter(food => {
    // Category match
    const categoryMatch = selectedCategory.toLowerCase() === 'all' || 
      food.category.toLowerCase() === selectedCategory.toLowerCase();
    
    // Search match
    const searchMatch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      food.category.toLowerCase().includes(searchQuery.toLowerCase());

    return categoryMatch && searchMatch;
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-16 flex flex-col">
      <Nav searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {/* Floating Success Toast Alert */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl animate-bounce">
          <FaCheckCircle className="text-emerald-400 w-5 h-5 shrink-0" />
          <span className="text-sm font-bold">{toastMessage}</span>
          <button 
            onClick={() => navigate('/cart')}
            className="ml-2 text-xs font-bold text-orange-400 hover:text-orange-300 underline flex items-center gap-0.5"
          >
            Go to Cart <FaArrowRight className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* Hero Banner Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-6">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-8 md:p-16 flex flex-col md:flex-row justify-between items-center shadow-xl">
          <div className="md:w-1/2 text-left z-10 space-y-4">
            <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
              Fastest Delivery in Town
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-white">
              Delectable Bites <br />
              <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                At Your Fingertips
              </span>
            </h1>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Order gourmet-standard culinary recipes prepared by five-star chefs. 
              Delivered hot, fresh, and on-schedule right to your doorstep.
            </p>
            <div className="flex gap-4 pt-2">
              <button 
                onClick={() => setSelectedCategory('All')} 
                className="bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-sm font-bold px-6 py-3 rounded-full shadow-lg shadow-orange-500/25 flex items-center gap-1.5 transition-all"
              >
                Browse Menu <FaArrowRight className="w-3.5 h-3.5" />
              </button>
              {!user && (
                <button 
                  onClick={() => navigate('/login')} 
                  className="bg-white/10 hover:bg-white/20 active:scale-95 text-white text-sm font-bold px-6 py-3 rounded-full backdrop-blur-md transition-all"
                >
                  Order Now
                </button>
              )}
            </div>
          </div>
          
          <div className="md:w-1/2 mt-8 md:mt-0 flex justify-center relative">
            <div className="absolute -inset-4 bg-orange-500/10 rounded-full blur-2xl"></div>
            <img 
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60" 
              alt="Culinary specialty dish"
              className="w-72 h-72 md:w-80 md:h-80 object-cover rounded-full border-8 border-white/10 shadow-2xl relative rotate-3 hover:rotate-6 transition-transform duration-300"
            />
          </div>
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-10">
        <h2 className="text-2xl font-black text-slate-800 mb-6">Filter by Category</h2>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
          {/* Default 'All' Category */}
          <button
            onClick={() => setSelectedCategory('All')}
            className={`flex flex-col items-center justify-center min-w-[100px] h-[110px] rounded-2xl shadow-sm border transition-all duration-200 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-orange-500 text-white border-orange-500 shadow-md scale-105'
                : 'bg-white text-slate-600 border-slate-100 hover:border-orange-200 hover:text-orange-500'
            }`}
          >
            {getCategoryIcon('All')}
            <span className="text-xs font-bold mt-2">All Menu</span>
          </button>

          {/* Dynamic Categories */}
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex flex-col items-center justify-center min-w-[100px] h-[110px] rounded-2xl shadow-sm border transition-all duration-200 cursor-pointer ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-orange-500 text-white border-orange-500 shadow-md scale-105'
                  : 'bg-white text-slate-600 border-slate-100 hover:border-orange-200 hover:text-orange-500'
              }`}
            >
              <div className={selectedCategory.toLowerCase() === cat.name.toLowerCase() ? 'text-white' : 'text-orange-500'}>
                {getCategoryIcon(cat.name)}
              </div>
              <span className="text-xs font-bold mt-2 truncate w-20 px-1 text-center">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Food Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-10 flex-1">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-slate-800">
            {selectedCategory === 'All' ? 'Our Specialties' : `${selectedCategory} Dishes`}
          </h2>
          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
            {filteredFoods.length} Items Available
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl h-[380px] p-5 flex flex-col justify-between border border-slate-100 animate-pulse">
                <div className="w-full h-[50%] bg-slate-200 rounded-2xl"></div>
                <div className="space-y-2 mt-4 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                  <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <div className="h-6 bg-slate-200 rounded w-1/4"></div>
                  <div className="h-10 bg-slate-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredFoods.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredFoods.map((food) => (
              <Card
                key={food.id}
                food={food}
                onAddToCart={handleAddToCart}
                onViewDetails={setSelectedFood}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 max-w-md mx-auto mt-8 shadow-sm">
            <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaUtensils className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Food Items Found</h3>
            <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
              We couldn't find any dishes matching "{searchQuery}" in category "{selectedCategory}". 
              Try resetting your filters or search keywords.
            </p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-6 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-full transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* FOOD DETAILS MODAL */}
      {selectedFood && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full border border-slate-100 flex flex-col md:flex-row h-auto md:h-[450px]"
          >
            {/* Modal Image */}
            <div className="md:w-1/2 bg-slate-100 relative h-64 md:h-full">
              <img 
                src={selectedFood.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} 
                alt={selectedFood.name} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedFood(null)}
                className="absolute top-4 left-4 w-9 h-9 bg-white/80 hover:bg-white text-slate-700 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition-all md:hidden"
              >
                ✕
              </button>
            </div>

            {/* Modal Body Info */}
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between h-full bg-white">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-xs font-extrabold text-orange-500 uppercase tracking-widest">{selectedFood.category}</span>
                  <button 
                    onClick={() => setSelectedFood(null)}
                    className="w-8 h-8 bg-slate-50 hover:bg-orange-50 text-slate-400 hover:text-orange-500 rounded-full flex items-center justify-center font-bold text-sm transition-all hidden md:flex"
                  >
                    ✕
                  </button>
                </div>
                <h3 className="text-2xl font-black text-slate-800 mt-2">{selectedFood.name}</h3>

                {/* Badges */}
                <div className="flex gap-2 mt-3">
                  <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    selectedFood.type === 'veg' 
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                      : 'bg-rose-50 text-rose-600 border-rose-100'
                  }`}>
                    {selectedFood.type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    selectedFood.available 
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {selectedFood.available ? 'In Stock' : 'Sold Out'}
                  </span>
                </div>

                <p className="text-slate-500 text-xs mt-5 leading-relaxed">
                  {selectedFood.description || 'Our signature recipe curated with the finest garden ingredients and chef specialty seasonings. Guaranteed to satisfy your cravings.'}
                </p>
                
                <div className="mt-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Key Ingredients</h4>
                  <p className="text-slate-600 text-xs italic">Organic flour, locally-sourced cheese, house special spice mix.</p>
                </div>
              </div>

              {/* Purchase Footer */}
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-medium">Standard Portion</span>
                  <span className="text-2xl font-black text-slate-800">Rs. {toNepaliNumber(selectedFood.price)}</span>
                </div>

                {selectedFood.available ? (
                  <button 
                    onClick={() => { handleAddToCart(selectedFood); setSelectedFood(null); }}
                    className="px-6 py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition-all"
                  >
                    <FaShoppingBasket className="w-3.5 h-3.5" /> Add to Order
                  </button>
                ) : (
                  <button 
                    disabled 
                    className="px-6 py-3 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl cursor-not-allowed border border-slate-200"
                  >
                    Unavailable
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
