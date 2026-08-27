import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';
import { FaPlus, FaSearch, FaTrash, FaEdit, FaTimes, FaUtensils, FaExclamationCircle, FaCheck, FaEye } from 'react-icons/fa';
import { toNepaliNumber } from '../../utils/nepaliNumber';

function ManageFoods() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals & Forms State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentId, setCurrentId] = useState(null);
  
  // Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('veg'); // veg or non_veg
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [available, setAvailable] = useState(true);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);

  const fetchFoodsAndCategories = async () => {
    try {
      setLoading(true);
      const [foodsRes, categoriesRes] = await Promise.all([
        api.get('/foods/'),
        api.get('/categories/')
      ]);
      setFoods(foodsRes.data);
      setCategories(categoriesRes.data);
      if (categoriesRes.data.length > 0 && !category) {
        setCategory(categoriesRes.data[0].name); // Default selection
      }
    } catch (err) {
      console.error('Error fetching foods menu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoodsAndCategories();
  }, []);

  const openCreateModal = () => {
    setModalMode('create');
    setCurrentId(null);
    setName('');
    if (categories.length > 0) setCategory(categories[0].name);
    setType('veg');
    setPrice('');
    setDescription('');
    setImage('');
    setAvailable(true);
    setError(null);
    setShowModal(true);
  };

  const openEditModal = (food) => {
    setModalMode('edit');
    setCurrentId(food.id);
    setName(food.name);
    setCategory(food.category);
    setType(food.type || 'veg');
    setPrice(food.price.toString());
    setDescription(food.description || '');
    setImage(food.image || '');
    setAvailable(food.available !== undefined ? food.available : true);
    setError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBtnLoading(true);

    if (!name.trim() || !category || !price) {
      setError('Please fill in Name, Category, and Price.');
      setBtnLoading(false);
      return;
    }

    if (isNaN(Number(price)) || Number(price) <= 0) {
      setError('Price must be a valid positive number.');
      setBtnLoading(false);
      return;
    }

    const payload = {
      name,
      category,
      type,
      price: Number(price),
      description,
      image: image.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60',
      available,
    };

    try {
      if (modalMode === 'create') {
        await api.post('/foods/', payload);
        setSuccess('Food item created successfully!');
      } else {
        await api.put(`/foods/${currentId}/`, payload);
        setSuccess('Food item updated successfully!');
      }
      fetchFoodsAndCategories();
      setShowModal(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save food item.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete food item "${name}"?`)) return;

    try {
      await api.delete(`/foods/${id}/`);
      setSuccess('Food item deleted successfully!');
      fetchFoodsAndCategories();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete food item.');
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await api.put(`/foods/${food.id}/`, { ...food, available: !food.available });
      setSuccess(`Updated availability for ${food.name}!`);
      // Update locally immediately for speed
      setFoods(foods.map(f => f.id === food.id ? { ...f, available: !f.available } : f));
      setTimeout(() => setSuccess(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  // Filters logic
  const filteredFoods = foods.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || f.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 lg:p-10 space-y-8 overflow-y-auto">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 flex items-center gap-2">
              <FaUtensils className="text-orange-500 w-7 h-7" /> Manage Food Menu
            </h1>
            <p className="text-slate-400 text-sm mt-1">Configure food items, details, and stock settings.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-5 py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer"
          >
            <FaPlus className="w-3.5 h-3.5" /> Add Food Item
          </button>
        </div>

        {/* Action Alerts */}
        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-sm">
            {success}
          </div>
        )}

        {/* Filter / Search Panels */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex-1 w-full relative">
            <input
              type="text"
              placeholder="Search foods by name or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 text-xs bg-slate-50"
            />
            <FaSearch className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm w-full sm:w-60 shrink-0">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-1.5 px-3 border border-slate-200 rounded-xl focus:outline-none text-xs bg-slate-50 font-semibold"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Foods Table Representation */}
        {loading ? (
          <div className="bg-white rounded-3xl h-[450px] border border-slate-100 animate-pulse"></div>
        ) : filteredFoods.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="p-4 pl-6">Dish Thumbnail</th>
                    <th className="p-4">Food Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredFoods.map((food) => (
                    <tr key={food.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="p-4 pl-6">
                        <img 
                          src={food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} 
                          alt={food.name} 
                          className="w-12 h-12 object-cover rounded-xl bg-slate-50 border border-slate-100 shadow-sm"
                        />
                      </td>
                      {/* Name */}
                      <td className="p-4 font-bold text-slate-800 text-sm">{food.name}</td>
                      {/* Category */}
                      <td className="p-4 text-slate-500 font-semibold">{food.category}</td>
                      {/* Type veg badge */}
                      <td className="p-4">
                        <span className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                          food.type === 'veg' 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                            : 'bg-rose-50 text-rose-600 border border-rose-100'
                        }`}>
                          {food.type === 'veg' ? 'Veg' : 'Non-Veg'}
                        </span>
                      </td>
                      {/* Price */}
                      <td className="p-4 font-black text-slate-800 text-sm">Rs. {toNepaliNumber(food.price)}</td>
                      {/* Status toggle availability */}
                      <td className="p-4">
                        <button
                          onClick={() => toggleAvailability(food)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                            food.available 
                              ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                          title="Toggle Availability"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${food.available ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                          {food.available ? 'Available' : 'Sold Out'}
                        </button>
                      </td>
                      {/* Actions */}
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(food)}
                          className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Edit Food"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(food.id, food.name)}
                          className="w-8 h-8 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Delete Food"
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
            No dishes match your search/filter settings.
          </div>
        )}

        {/* MODAL: CREATE OR EDIT FOOD ITEM */}
        {showModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div 
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-100 overflow-hidden"
            >
              <div className="px-6 py-5 bg-slate-900 text-white flex justify-between items-center">
                <h3 className="font-extrabold text-base capitalize">{modalMode} Food Item</h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
                {error && (
                  <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs flex items-center gap-2">
                    <FaExclamationCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Food Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Pepperoni Pizza"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50 font-semibold"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Portion Cost (Rs.) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 10.99"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Food Type
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setType('veg')}
                        className={`w-1/2 py-3 rounded-xl font-bold text-xs border transition-all ${
                          type === 'veg' 
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-600 ring-2 ring-emerald-100' 
                            : 'border-slate-200 hover:border-orange-200 text-slate-500 bg-slate-50'
                        }`}
                      >
                        Veg
                      </button>
                      <button
                        type="button"
                        onClick={() => setType('non_veg')}
                        className={`w-1/2 py-3 rounded-xl font-bold text-xs border transition-all ${
                          type === 'non_veg' 
                            ? 'bg-rose-50 border-rose-500 text-rose-600 ring-2 ring-rose-100' 
                            : 'border-slate-200 hover:border-orange-200 text-slate-500 bg-slate-50'
                        }`}
                      >
                        Non-Veg
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 transition-all text-xs bg-slate-50"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">Leave empty to use standard default food template image.</p>
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    id="modalAvailable"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="text-orange-500 focus:ring-orange-500 rounded border-slate-300 w-4 h-4"
                  />
                  <label htmlFor="modalAvailable" className="text-xs font-bold text-slate-700 cursor-pointer">
                    Available in stock
                  </label>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Description / Ingredients Details
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe flavor notes and components..."
                    rows="3"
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
                      'Save Food Item'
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

export default ManageFoods;
