import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';
import { FaPlus, FaSearch, FaTrash, FaEdit, FaTimes, FaUsers, FaExclamationCircle, FaUserPlus } from 'react-icons/fa';

function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Form
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentId, setCurrentId] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/customers/');
      setCustomers(res.data);
    } catch (err) {
      console.error('Error fetching customers list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openCreateModal = () => {
    setModalMode('create');
    setCurrentId(null);
    setName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setAddress('');
    setError(null);
    setShowModal(true);
  };

  const openEditModal = (cust) => {
    setModalMode('edit');
    setCurrentId(cust.id);
    setName(cust.name || '');
    setEmail(cust.email);
    setPassword(''); // Leave password empty on edit unless resetting
    setPhone(cust.phone || '');
    setAddress(cust.address || '');
    setError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBtnLoading(true);

    if (!name.trim() || !email.trim()) {
      setError('Name and Email are required.');
      setBtnLoading(false);
      return;
    }

    if (modalMode === 'create' && !password) {
      setError('Password is required for new accounts.');
      setBtnLoading(false);
      return;
    }

    const payload = {
      name,
      email,
      phone,
      address,
    };

    if (password) {
      payload.password = password;
    }

    try {
      if (modalMode === 'create') {
        payload.username = email.split('@')[0];
        await api.post('/customers/', payload);
        setSuccess('Customer account created successfully!');
      } else {
        await api.put(`/customers/${currentId}/`, payload);
        setSuccess('Customer profile updated successfully!');
      }
      fetchCustomers();
      setShowModal(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save customer account.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete customer account "${name}"? All ordering history logs will remain in database but user session will be terminated.`)) return;

    try {
      await api.delete(`/customers/${id}/`);
      setSuccess('Customer account deleted successfully!');
      fetchCustomers();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete customer.');
    }
  };

  const filteredCustomers = customers.filter(c =>
    (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 lg:p-10 space-y-8 overflow-y-auto">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 flex items-center gap-2">
              <FaUsers className="text-orange-500 w-8 h-8" /> Manage Customers
            </h1>
            <p className="text-slate-400 text-sm mt-1">Configure user accounts and delivery addresses.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-5 py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer"
          >
            <FaUserPlus className="w-4 h-4" /> Add Customer
          </button>
        </div>

        {/* Action alerts */}
        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-sm">
            {success}
          </div>
        )}

        {/* Search */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm max-w-md w-full relative">
          <input
            type="text"
            placeholder="Search customers by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50"
          />
          <FaSearch className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
        </div>

        {/* Customer Table List */}
        {loading ? (
          <div className="bg-white rounded-3xl h-64 border border-slate-100 animate-pulse"></div>
        ) : filteredCustomers.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="p-4 pl-6">Customer Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone Number</th>
                    <th className="p-4">Delivery Address</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredCustomers.map((cust) => (
                    <tr key={cust.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-800 text-sm">{cust.name || cust.username}</td>
                      <td className="p-4 text-slate-500">{cust.email}</td>
                      <td className="p-4 text-slate-800 font-semibold">{cust.phone || 'N/A'}</td>
                      <td className="p-4 text-slate-400 leading-normal max-w-xs truncate">{cust.address || 'No address saved.'}</td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(cust)}
                          className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Edit Customer"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cust.id, cust.name || cust.username)}
                          className="w-8 h-8 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Delete Customer"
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
            No customers match your search filters.
          </div>
        )}

        {/* MODAL: ADD OR EDIT CUSTOMER */}
        {showModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div 
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 overflow-hidden"
            >
              <div className="px-6 py-5 bg-slate-900 text-white flex justify-between items-center">
                <h3 className="font-extrabold text-base capitalize">{modalMode} Customer Account</h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[480px] overflow-y-auto">
                {error && (
                  <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs flex items-center gap-2">
                    <FaExclamationCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    disabled={modalMode === 'edit'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className={`w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs ${
                      modalMode === 'edit' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-50 font-semibold'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Password {modalMode === 'create' ? <span className="text-red-500">*</span> : <span className="text-slate-400 italic">(Reset only if filled)</span>}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={modalMode === 'create' ? 'At least 6 characters' : 'Leave empty to keep current password'}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 0123"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Delivery Address
                  </label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Suite #, Postcode"
                    rows="2"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="w-1/2 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={btnLoading}
                    className="w-1/2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-500/10 transition-all flex items-center justify-center"
                  >
                    {btnLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      'Save Customer'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default ManageCustomers;
