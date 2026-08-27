import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';
import { FaSearch, FaTrash, FaEye, FaShoppingBag, FaClock, FaCheckCircle, FaExclamationCircle, FaUser, FaPhone, FaMapMarkerAlt, FaCreditCard } from 'react-icons/fa';
import { toNepaliNumber } from '../../utils/nepaliNumber';

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/`, { status: newStatus });
      setSuccess(`Order #${orderId} status changed to "${newStatus}"!`);
      // Update local state immediately for performance feel
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update order status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete Order #${id} from the database?`)) return;

    try {
      await api.delete(`/orders/${id}/`);
      setSuccess(`Order #${id} deleted successfully!`);
      fetchOrders();
      setSelectedOrder(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete order.');
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-50 text-amber-600 border border-amber-100';
      case 'Preparing': return 'bg-orange-50 text-orange-600 border border-orange-100';
      case 'Out for Delivery': return 'bg-sky-50 text-sky-600 border border-sky-100';
      case 'Delivered': return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      case 'Cancelled': return 'bg-rose-50 text-rose-600 border border-rose-100';
      default: return 'bg-slate-50 text-slate-600 border border-slate-150';
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredOrders = orders.filter(o =>
    o.id.toString().includes(searchQuery) ||
    o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 lg:p-10 space-y-8 overflow-y-auto">
        
        {/* Header Title */}
        <div>
          <h1 className="text-3xl font-black text-slate-800 flex items-center gap-2">
            <FaShoppingBag className="text-orange-500 w-7 h-7" /> Manage Orders
          </h1>
          <p className="text-slate-400 text-sm mt-1">Monitor, adjust, and dispatch customer orders.</p>
        </div>

        {/* Dynamic Alerts */}
        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-sm">
            {success}
          </div>
        )}

        {/* Search */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm max-w-md w-full relative">
          <input
            type="text"
            placeholder="Search by Order ID, Customer Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50"
          />
          <FaSearch className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
        </div>

        {/* Orders Table Listing */}
        {loading ? (
          <div className="bg-white rounded-3xl h-96 border border-slate-100 animate-pulse"></div>
        ) : filteredOrders.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="p-4 pl-6">Order ID</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Date Placed</th>
                    <th className="p-4">Delivery Area</th>
                    <th className="p-4">Total Amount</th>
                    <th className="p-4">Status Stages</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-800 text-sm">#{order.id}</td>
                      <td className="p-4">
                        <div>
                          <p className="font-bold text-slate-800">{order.customer_name}</p>
                          <span className="text-[10px] text-slate-400 font-normal">{order.email}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-400 flex items-center gap-1 mt-2.5">
                        <FaClock /> {formatDate(order.created_at)}
                      </td>
                      <td className="p-4 text-slate-500 max-w-[150px] truncate">{order.address}</td>
                      <td className="p-4 font-black text-slate-850 text-sm">Rs. {toNepaliNumber(order.total)}</td>
                      {/* Status select drop down */}
                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`py-1 px-2.5 rounded-full text-[10px] font-bold uppercase tracking-wide border focus:outline-none cursor-pointer ${getStatusStyle(order.status)}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      {/* Actions icons */}
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="View Order Details"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(order.id)}
                          className="w-8 h-8 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Delete Order Record"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 text-slate-400">
            No orders match search parameters.
          </div>
        )}

        {/* MODAL: COMPREHENSIVE ORDER DETAILS */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div 
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-100 overflow-hidden"
            >
              {/* Modal header */}
              <div className="px-6 py-5 bg-slate-900 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-base leading-none">Order Details</h3>
                  <span className="text-[10px] text-slate-400 font-bold block mt-1">Order ID: #{selectedOrder.id}</span>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Modal body */}
              <div className="p-6 md:p-8 space-y-6 max-h-[500px] overflow-y-auto text-xs">
                
                {/* Status modifier ribbon */}
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Operational Status</span>
                    <span className="text-slate-800 font-bold">Change staging pipeline status:</span>
                  </div>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    className={`py-1.5 px-3 rounded-full text-[10px] font-bold uppercase tracking-wide border focus:outline-none cursor-pointer ${getStatusStyle(selectedOrder.status)}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Ordered Items */}
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Order Cart Items</h4>
                  <div className="bg-white rounded-2xl border border-slate-150 divide-y divide-slate-150 shadow-sm overflow-hidden">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-4 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-850">{item.name}</span>
                          <span className="text-slate-400 block mt-0.5">Price: Rs. {toNepaliNumber(item.price)} × {toNepaliNumber(item.quantity)}</span>
                        </div>
                        <span className="font-extrabold text-slate-800">Rs. {toNepaliNumber(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Summary Pricing */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cost Breakdown</h4>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Subtotal:</span>
                      <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sales Tax (10%):</span>
                      <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(selectedOrder.tax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Delivery Fee:</span>
                      <span className="font-semibold text-slate-700">Rs. {toNepaliNumber(selectedOrder.delivery_fee)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-100 pt-3">
                      <span className="font-bold text-slate-800">Grand Total:</span>
                      <span className="font-black text-orange-500">Rs. {toNepaliNumber(selectedOrder.total)}</span>
                    </div>
                  </div>

                  {/* Customer shipping details */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delivery Address</h4>
                    
                    <div className="space-y-3">
                      <div className="flex gap-2 items-start">
                        <FaUser className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-black">Recipient</span>
                          <span className="text-slate-700 font-bold">{selectedOrder.customer_name}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 items-start">
                        <FaPhone className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-black">Phone Contact</span>
                          <span className="text-slate-700 font-bold">{selectedOrder.phone}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 items-start">
                        <FaMapMarkerAlt className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-black">Address</span>
                          <span className="text-slate-600 leading-normal">{selectedOrder.address}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 items-start">
                        <FaCreditCard className="text-orange-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-black">Payment Mode</span>
                          <span className="text-slate-700 font-bold capitalize">{selectedOrder.payment_method}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions bottom */}
                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all text-center"
                  >
                    Close Pane
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedOrder.id)}
                    className="w-1/2 py-3 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-xl font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <FaTrash className="w-3.5 h-3.5" /> Delete Order Record
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default ManageOrders;
