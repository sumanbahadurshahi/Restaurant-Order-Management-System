import PropTypes from 'prop-types';
import { GiGreenhouse, GiRoastChicken } from 'react-icons/gi';
import { FaPlus, FaEye, FaBan } from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toNepaliNumber } from '../utils/nepaliNumber';

function Card({ food, onAddToCart, onViewDetails }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const { id, name, image, price, type, available = true, category } = food;

  const handleCartClick = (e) => {
    e.stopPropagation(); // Avoid triggering card-click view-details
    if (!user) {
      // Guest ordering check, redirect to login
      navigate('/login');
      return;
    }
    if (available && onAddToCart) {
      onAddToCart(food);
    }
  };

  return (
    <div 
      onClick={() => onViewDetails && onViewDetails(food)}
      className="group relative bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-slate-100 hover:border-orange-200 transition-all duration-300 flex flex-col h-[380px] cursor-pointer"
    >
      {/* Food Type Indicator Badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${
          type === 'veg' 
            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' 
            : 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
        }`}>
          {type === 'veg' ? <GiGreenhouse className="w-3 h-3" /> : <GiRoastChicken className="w-3 h-3" />}
          {type === 'veg' ? 'Veg' : 'Non-Veg'}
        </span>
      </div>

      {/* Availability Badge */}
      {!available && (
        <div className="absolute top-4 right-4 z-10">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800/80 text-white shadow-sm backdrop-blur-sm">
            <FaBan className="w-2.5 h-2.5" /> Sold Out
          </span>
        </div>
      )}

      {/* Card Image Container */}
      <div className="relative w-full h-[50%] overflow-hidden bg-slate-100">
        <img 
          src={image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} 
          alt={name} 
          className="object-cover w-full h-full group-hover:scale-110 group-hover:rotate-1 transition-all duration-500"
          loading="lazy"
        />
        {/* Hover overlay icons */}
        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-10 h-10 bg-white/95 text-slate-800 rounded-full flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <FaEye className="w-4 h-4 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Card Info Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[10px] font-extrabold text-orange-500 uppercase tracking-widest mb-1">{category}</div>
          <h3 className="text-lg font-bold text-slate-800 truncate group-hover:text-orange-500 transition-colors">
            {name}
          </h3>
          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            Prepared fresh using handpicked organic farm ingredients.
          </p>
        </div>

        {/* Pricing & Cart Button */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-medium">Price</span>
            <span className="text-xl font-black text-slate-800">Rs. {toNepaliNumber(price)}</span>
          </div>

          {available ? (
            <button 
              onClick={handleCartClick}
              className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 transition-all cursor-pointer"
              aria-label={`Add ${name} to cart`}
            >
              <FaPlus className="w-3 h-3" /> Add to Cart
            </button>
          ) : (
            <button 
              disabled
              className="px-4 py-2.5 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-not-allowed border border-slate-200/50"
            >
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

Card.propTypes = {
  food: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    image: PropTypes.string,
    price: PropTypes.number.isRequired,
    type: PropTypes.oneOf(['veg', 'non_veg', 'veg', 'non-veg']).isRequired,
    available: PropTypes.bool,
  }).isRequired,
  onAddToCart: PropTypes.func,
  onViewDetails: PropTypes.func,
};

export default Card;
