import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../Context/CartContext';
import { useAuth } from '../Context/AuthContext';
import api from '../services/api';
import Nav from '../components/Nav';
import { toNepaliNumber } from '../utils/nepaliNumber';
import { FaMapMarkerAlt, FaPhone, FaUser, FaCreditCard, FaCheckCircle, FaShoppingBag, FaTruck } from 'react-icons/fa';

function Checkout() {
  const { cart, cartSubtotal, cartTax, deliveryFee, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [error, setError] = useState(null);

  // Prefill details if user is available
  useEffect(() => {
    if (user) {
      setName(user.name || user.username || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  // Redirect if cart is empty and order hasn't just been placed
  useEffect(() => {
    if (cart.length === 0 && !orderPlaced) {
      navigate('/cart');
    }
  }, [cart, navigate, orderPlaced]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!name || !phone || !address) {
      setError('Please fill in all delivery details.');
      setLoading(false);
      return;
    }

    const payload = {
      customer_name: name,
      email: user?.email || '',
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal: cartSubtotal,
      tax: cartTax,
      delivery_fee: deliveryFee,
      total: cartTotal,
      address,
      phone,
      payment_method: paymentMethod,
    };


    try {
      const res = await api.post('/orders/', payload);
      setCreatedOrder(res.data);
      clearCart();
      setOrderPlaced(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced && createdOrder) {
    return (
      <div className="bg-slate-50 min-h-screen flex flex-col justify-center items-center p-6">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl max-w-md w-full text-center border border-slate-100 space-y-6">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner animate-pulse">
            <FaCheckCircle className="w-10 h-10" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-slate-800">Order Placed!</h1>
            <p className="text-slate-500 text-sm">
              Thank you for ordering with BiteDash. Your chef is preparing your meal.
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 divide-y divide-slate-150">
            <div className="py-2.5 flex justify-between text-xs">
              <span className="text-slate-400">Order ID:</span>
              <span className="font-bold text-slate-800">#{createdOrder.id}</span>
            </div>
            <div className="py-2.5 flex justify-between text-xs">
              <span className="text-slate-400">Estimated Delivery:</span>
              <span className="font-bold text-slate-800">30 - 45 Mins</span>
            </div>
            <div className="py-2.5 flex justify-between text-xs">
              <span className="text-slate-400">Amount Charged:</span>
              <span className="font-bold text-orange-500">Rs. {toNepaliNumber(createdOrder.total)}</span>
            </div>
            <div className="py-2.5 flex justify-between text-xs">
              <span className="text-slate-400">Payment:</span>
              <span className="font-bold text-slate-800 capitalize">{createdOrder.payment_method}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => navigate('/my-orders')}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-orange-500/10"
            >
              Track Order Status
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-all"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16 flex flex-col">
      <Nav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8 flex-1">
        <h1 className="text-3xl font-black text-slate-800 mb-8">Checkout</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left panel: Form fields */}
          <div className="lg:w-2/3">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Delivery info card */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-5">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <FaTruck className="text-orange-500 w-5 h-5" /> Delivery Information
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Recipient Name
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
                      Contact Phone Number
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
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
                      Delivery Street Address
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Suite #, Street name, City, Postcode"
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all text-sm bg-slate-50"
                      />
                      <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment details card */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <FaCreditCard className="text-orange-500 w-5 h-5" /> Payment Method
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {[
                    { id: 'Cash on Delivery', desc: 'Pay Cash when food arrives' },
                    { id: 'Credit Card', desc: 'Mastercard, Visa or AMEX' },
                    { id: 'PayPal', desc: 'Secure online gateway payment' },
                  ].map((pay) => (
                    <label 
                      key={pay.id}
                      className={`border rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all ${
                        paymentMethod === pay.id 
                          ? 'border-orange-500 bg-orange-50/20 ring-2 ring-orange-100' 
                          : 'border-slate-200 hover:border-orange-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-800">{pay.id}</span>
                        <input
                          type="radio"
                          name="payment"
                          value={pay.id}
                          checked={paymentMethod === pay.id}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="text-orange-500 focus:ring-orange-500 w-4 h-4"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">{pay.desc}</p>
                    </label>
                  ))}
                </div>
              </div>
            </form>
          </div>

          {/* Right panel: Summary checkout item list */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FaShoppingBag className="text-orange-500 w-5 h-5" /> Review Items
              </h3>

              {/* Items listing */}
              <div className="divide-y divide-slate-100 max-h-[220px] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.id} className="py-3 flex justify-between items-center text-sm">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="font-bold text-slate-800 truncate">{item.name}</p>
                      <span className="text-slate-400 text-xs font-medium">Qty: {item.quantity} × Rs. {toNepaliNumber(item.price)}</span>
                    </div>
                    <span className="font-extrabold text-slate-800">Rs. {toNepaliNumber(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Totals calculations */}
              <div className="border-t border-slate-100 pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-bold text-slate-700">Rs. {toNepaliNumber(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Sales Tax (10%)</span>
                  <span className="font-bold text-slate-700">Rs. {toNepaliNumber(cartTax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Delivery Fee</span>
                  <span className="font-bold text-slate-700">Rs. {toNepaliNumber(deliveryFee)}</span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                  <span className="font-bold text-slate-800">Final Order Price</span>
                  <span className="font-black text-orange-500 text-xl">Rs. {toNepaliNumber(cartTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-4 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-bold rounded-2xl shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  `Place Order (Rs. ${toNepaliNumber(cartTotal)})`
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
