import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';
import { FaDollarSign, FaShoppingBag, FaUtensils, FaUsers, FaArrowRight, FaClock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toNepaliNumber } from '../../utils/nepaliNumber';

function AdminDashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    ordersCount: 0,
    foodsCount: 0,
    customersCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [ordersRes, foodsRes, customersRes, categoriesRes] = await Promise.all([
          api.get('/orders/'),
          api.get('/foods/'),
          api.get('/customers/'),
          api.get('/categories/')
        ]);

        const allOrders = ordersRes.data;
        const nonCancelledOrders = allOrders.filter(o => o.status !== 'Cancelled');
        const revenue = nonCancelledOrders.reduce((sum, o) => sum + o.total, 0);

        setStats({
          revenue,
          ordersCount: allOrders.length,
          foodsCount: foodsRes.data.length,
          customersCount: customersRes.data.length,
        });

        // Get 5 latest orders
        setRecentOrders(allOrders.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusBadge = (status) => {
    let color = '';
    switch (status) {
      case 'Pending': color = 'bg-amber-50 text-amber-600 border border-amber-100'; break;
      case 'Preparing': color = 'bg-orange-50 text-orange-600 border border-orange-100'; break;
      case 'Out for Delivery': color = 'bg-sky-50 text-sky-600 border border-sky-100'; break;
      case 'Delivered': color = 'bg-emerald-50 text-emerald-600 border border-emerald-100'; break;
      case 'Cancelled': color = 'bg-rose-50 text-rose-600 border border-rose-100'; break;
      default: color = 'bg-slate-50 text-slate-600 border border-slate-100';
    }
    return <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${color}`}>{status}</span>;
  };

  const statCards = [
    { name: 'Total Revenue', value: `Rs. ${toNepaliNumber(stats.revenue)}`, icon: <FaDollarSign className="w-5 h-5" />, style: 'from-orange-500 to-amber-500 shadow-orange-500/10' },
    { name: 'Total Orders', value: toNepaliNumber(stats.ordersCount), icon: <FaShoppingBag className="w-5 h-5" />, style: 'from-blue-600 to-indigo-600 shadow-blue-600/10' },
    { name: 'Food Items', value: toNepaliNumber(stats.foodsCount), icon: <FaUtensils className="w-5 h-5" />, style: 'from-emerald-500 to-teal-500 shadow-emerald-500/10' },
    { name: 'Customers', value: toNepaliNumber(stats.customersCount), icon: <FaUsers className="w-5 h-5" />, style: 'from-purple-600 to-pink-600 shadow-purple-600/10' },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      <AdminSidebar />
      
      <main className="flex-1 p-6 md:p-8 lg:p-10 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Console Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time indicators and operational stats review.</p>
        </div>

        {loading ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-28 bg-white border border-slate-100 rounded-3xl animate-pulse"></div>
              ))}
            </div>
            <div className="bg-white rounded-3xl h-96 border border-slate-100 animate-pulse"></div>
          </div>
        ) : (
          <>
            {/* Stats widgets cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {statCards.map((card, i) => (
                <div 
                  key={i}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.name}</span>
                    <span className="block text-2xl font-black text-slate-800 leading-none">{card.value}</span>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${card.style} text-white flex items-center justify-center shadow-lg`}>
                    {card.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Recent orders panel */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 md:p-8 border-b border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FaClock className="text-orange-500 w-4 h-4" /> Recent Customer Orders
                  </h3>
                  <p className="text-slate-400 text-xs">Latest customer ordering logs and checkout values.</p>
                </div>
                <button
                  onClick={() => navigate('/admin/orders')}
                  className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 rounded-full transition-colors cursor-pointer"
                >
                  View All Orders <FaArrowRight className="w-2.5 h-2.5" />
                </button>
              </div>

              {recentOrders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="p-4 pl-6">Order ID</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Items Count</th>
                        <th className="p-4">Total Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 pr-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 pl-6 font-bold text-slate-800">#{order.id}</td>
                          <td className="p-4">
                            <div>
                              <p className="font-bold text-slate-800">{order.customer_name}</p>
                              <span className="text-[10px] text-slate-400 font-normal">{order.email}</span>
                            </div>
                          </td>
                          <td className="p-4 text-slate-500">
                            {toNepaliNumber(order.items.reduce((sum, item) => sum + item.quantity, 0))} Items
                          </td>
                          <td className="p-4 font-black text-slate-800">Rs. {toNepaliNumber(order.total)}</td>
                          <td className="p-4">{getStatusBadge(order.status)}</td>
                          <td className="p-4 pr-6 text-right">
                            <button
                              onClick={() => navigate('/admin/orders')}
                              className="text-[10px] font-bold text-orange-500 hover:underline cursor-pointer"
                            >
                              Manage Order
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400">
                  No orders placed yet.
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
