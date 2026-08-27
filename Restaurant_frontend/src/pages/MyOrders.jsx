import { useState, useEffect } from 'react';
import api from '../services/api';
import Nav from '../components/Nav';
import { FaClock, FaClipboardList, FaMapMarkerAlt, FaPhone, FaTimesCircle, FaChevronDown, FaChevronUp, FaShoppingBasket } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toNepaliNumber } from '../utils/nepaliNumber';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load user orders
  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/');
      setOrders(res.data);
    } catch (err) {
      setError('Failed to load order history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const toggleExpandOrder = (id) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    setActionLoading(true);
    try {
      await api.put(`/orders/${orderId}/`, { status: 'Cancelled' });
      // Refresh list
      const res = await api.get('/orders/');
      setOrders(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not cancel order. It might already be in preparation.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border border-amber-200/50';
      case 'Preparing':
        return 'bg-orange-50 text-orange-600 border border-orange-200/50';
      case 'Out for Delivery':
        return 'bg-sky-50 text-sky-600 border border-sky-200/50';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-200/50';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-600 border border-rose-200/50';
      default:
        return 'bg-slate-50 text-slate-600 border border-slate-200/50';
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16 flex flex-col">
      <Nav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-8 flex-1">
        <div className="flex items-center gap-3 mb-8">
          <FaClipboardList className="text-orange-500 w-8 h-8" />
          <h1 className="text-3xl font-black text-slate-800">Order History</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-150 rounded-2xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl p-6 h-28 border border-slate-100 animate-pulse"></div>
            ))}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              
              return (
                <div 
                  key={order.id}
                  className="bg-white rounded-3xl shadow-sm border border-slate-100 hover:border-orange-100 transition-all overflow-hidden"
                >
                  {/* Header/Summary Card Row */}
                  <div 
                    onClick={() => toggleExpandOrder(order.id)}
                    className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-800">Order #{order.id}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <FaClock className="w-3.5 h-3.5" /> {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 block font-medium">Order Total</span>
                        <span className="font-black text-orange-500 text-lg">Rs. {toNepaliNumber(order.total)}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {order.status === 'Pending' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelOrder(order.id);
                            }}
                            disabled={actionLoading}
                            className="px-3.5 py-2 border border-red-200 hover:bg-red-500 hover:text-white rounded-xl text-xs font-bold text-red-500 transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <FaTimesCircle className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-orange-500 transition-colors">
                          {isExpanded ? <FaChevronUp className="w-3 h-3" /> : <FaChevronDown className="w-3 h-3" />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Pane */}
                  {isExpanded && (
                    <div className="bg-slate-50/40 border-t border-slate-100 p-6 space-y-6">
                      
                      {/* Items ordered list */}
                      <div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Items Ordered</h4>
                        <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-150 shadow-sm overflow-hidden">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="p-4 flex justify-between items-center text-xs">
                              <div>
                                <span className="font-bold text-slate-800">{item.name}</span>
                                <span className="text-slate-400 block font-medium">Price: Rs. {toNepaliNumber(item.price)} × {toNepaliNumber(item.quantity)}</span>
                              </div>
                              <span className="font-extrabold text-slate-800">Rs. {toNepaliNumber(item.price * item.quantity)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Cost list details */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Summary</h4>
                          <div className="space-y-3 text-xs">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Subtotal:</span>
                              <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Sales Tax (10%):</span>
                              <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(order.tax)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Delivery Fee:</span>
                              <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(order.delivery_fee)}</span>
                            </div>
                            <div className="flex justify-between border-t border-slate-100 pt-3">
                              <span className="font-bold text-slate-800">Total Paid:</span>
                              <span className="font-black text-orange-500">Rs. {toNepaliNumber(order.total)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Shipping address info */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delivery Details</h4>
                          
                          <div className="space-y-3 text-xs">
                            <div className="flex gap-2.5 items-start">
                              <FaMapMarkerAlt className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase block font-black">Address</span>
                                <span className="text-slate-600 leading-normal">{order.address}</span>
                              </div>
                            </div>

                            <div className="flex gap-2.5 items-start">
                              <FaPhone className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase block font-black">Contact</span>
                                <span className="text-slate-600 font-bold">{order.phone}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm max-w-lg mx-auto my-12">
            <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <FaShoppingBasket className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">No Orders Found</h2>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
              You haven't ordered any food yet. Place your first order today to start tracking!
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 mt-8 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 px-6 py-3.5 rounded-full shadow-lg shadow-orange-500/15 transition-all"
            >
              Order Some Delicious Food
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
