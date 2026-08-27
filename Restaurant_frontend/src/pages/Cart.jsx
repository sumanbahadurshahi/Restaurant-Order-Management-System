import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../Context/CartContext';
import Nav from '../components/Nav';
import { FaTrash, FaPlus, FaMinus, FaArrowRight, FaArrowLeft, FaShoppingBag } from 'react-icons/fa';
import { toNepaliNumber } from '../utils/nepaliNumber';

function Cart() {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartTax, deliveryFee, cartTotal } = useCart();
  const navigate = useNavigate();

  return (
    <div className="bg-slate-50 min-h-screen pb-16 flex flex-col">
      <Nav />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8 flex-1">
        <h1 className="text-3xl font-black text-slate-800 mb-8">Shopping Cart</h1>

        {cart.length > 0 ? (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items List */}
            <div className="lg:w-2/3 space-y-4">
              {cart.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 hover:shadow-md transition-shadow"
                >
                  {/* Item Image */}
                  <img 
                    src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} 
                    alt={item.name} 
                    className="w-20 h-20 object-cover rounded-2xl bg-slate-50 shrink-0"
                  />

                  {/* Name and Price */}
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.name}</h3>
                    <p className="text-slate-400 text-xs mt-1">Portion Price: Rs. {toNepaliNumber(item.price)}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/50 rounded-xl px-2 py-1">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-lg hover:bg-white text-slate-500 hover:text-orange-500 flex items-center justify-center transition-all"
                    >
                      <FaMinus className="w-2.5 h-2.5" />
                    </button>
                    <span className="font-extrabold text-slate-800 text-sm w-6 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-lg hover:bg-white text-slate-500 hover:text-orange-500 flex items-center justify-center transition-all"
                    >
                      <FaPlus className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  {/* Subtotal & Delete */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-2 sm:mt-0 border-t sm:border-0 pt-2 sm:pt-0 border-slate-50">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block sm:hidden">Item Total</span>
                      <span className="font-black text-slate-800 text-lg">Rs. {toNepaliNumber(item.price * item.quantity)}</span>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-10 h-10 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl flex items-center justify-center transition-all"
                      aria-label="Remove item"
                    >
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Back to menu button */}
              <Link 
                to="/" 
                className="inline-flex items-center gap-2 text-sm font-bold text-orange-500 hover:text-orange-600 transition-colors mt-4 px-2"
              >
                <FaArrowLeft className="w-3 h-3" /> Continue Adding Items
              </Link>
            </div>

            {/* Order Summary Checkout Panel */}
            <div className="lg:w-1/3">
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm sticky top-28">
                <h3 className="text-xl font-bold text-slate-800 mb-6">Order Summary</h3>
                
                <div className="space-y-4 text-sm border-b border-slate-100 pb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-50">Subtotal</span>
                    <span className="font-semibold text-slate-800">Rs. {toNepaliNumber(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-50">Sales Tax (10%)</span>
                    <span className="font-semibold text-slate-800">Rs. {toNepaliNumber(cartTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-50">Delivery Fee</span>
                    <span className="font-semibold text-slate-800">Rs. {toNepaliNumber(deliveryFee)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center py-6">
                  <span className="font-bold text-slate-800 text-base">Total Order Price</span>
                  <span className="font-black text-slate-900 text-2xl">Rs. {toNepaliNumber(cartTotal)}</span>
                </div>

                <button 
                  onClick={() => navigate('/checkout')}
                  className="w-full py-4 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-bold rounded-2xl shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition-all text-sm flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <FaArrowRight className="w-3.5 h-3.5" />
                </button>

                <p className="text-[10px] text-center text-slate-400 mt-4 leading-normal">
                  Orders are processed immediately. By checkout, you agree to our Terms of Service.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 max-w-lg mx-auto shadow-sm my-12">
            <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <FaShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Your Cart is Empty</h2>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
              Looks like you haven't added any delicacies to your cart yet. Head back to the menu to explore!
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 mt-8 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 px-6 py-3.5 rounded-full shadow-lg shadow-orange-500/15 transition-all"
            >
              Browse Food Menu
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
