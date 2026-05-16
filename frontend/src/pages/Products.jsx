import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, ShoppingCart, Leaf, Trash2 } from 'lucide-react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import Alert from '../components/Alert'; // 🔥 Apna custom alert import kiya

function Products() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 🔥 Custom Alert State
  const [notification, setNotification] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('user')) || null;
  const isFarmer = user?.role === 'Farmer';

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const categoriesList = ['All', 'Grains', 'Vegetables', 'Fruits', 'Dairy', 'Pulses', 'Others'];
  const activeCategory = searchParams.get('category') || 'All';

  // 🔥 Catch warnings from other pages (Jaise Checkout se empty cart par aana)
  useEffect(() => {
    if (location.state?.warning) {
      setNotification({ type: 'warning', message: location.state.warning });
      // Warning dikhane ke baad URL state clear kar do
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/crops`, {
          withCredentials: true
        });

        let fetchedCrops = [];
        if (response.data.crops) {
          fetchedCrops = response.data.crops;
        } else if (Array.isArray(response.data)) {
          fetchedCrops = response.data;
        }

        setCrops(fetchedCrops);
      } catch (error) {
        console.error("Error fetching crops:", error);
        setNotification({ type: 'error', message: 'Failed to load products. Please refresh the page.' });
      } finally {
        setLoading(false);
      }
    };

    fetchCrops();
  }, [API_URL]);

  const handleDelete = async (cropId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this product? This action cannot be undone.");
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/api/crops/${cropId}`, {
        withCredentials: true
      });

      setCrops(crops.filter(crop => crop._id !== cropId));
      setNotification({ type: 'success', message: 'Product deleted successfully! 🗑️' });

      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Delete error:", error);
      setNotification({ type: 'error', message: 'Failed to delete product.' });
    }
  };

  // 🔥 UPDATE: Add to Cart Logic with Real-time Event and Custom Alerts
  const handleAddToCart = (crop) => {
    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItemIndex = existingCart.findIndex(item => item._id === crop._id);

    if (existingItemIndex >= 0) {
      if (existingCart[existingItemIndex].quantity < crop.stockAvailable) {
        existingCart[existingItemIndex].quantity += 1;
        setNotification({
          type: 'success',
          message: `Quantity updated! Now you have ${existingCart[existingItemIndex].quantity} ${crop.unit} of ${crop.title} in cart. 🛒`
        });
      } else {
        setNotification({
          type: 'warning',
          message: `Maximum stock reached! Only ${crop.stockAvailable} ${crop.unit} available.`
        });
      }
    } else {
      existingCart.push({
        _id: crop._id,
        title: crop.title,
        price: crop.price,
        image: crop.images && crop.images.length > 0 ? crop.images[0] : 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&h=400&fit=crop',
        unit: crop.unit,
        farmerId: typeof crop.farmer === 'object' ? crop.farmer?._id : crop.farmer,
        quantity: 1,
        maxStock: crop.stockAvailable
      });
      setNotification({ type: 'success', message: `${crop.title} added to cart successfully! 🛒` });
    }

    localStorage.setItem('cart', JSON.stringify(existingCart));

    // Ye event fire karega taaki Navbar aur Modal real-time me update ho jayein
    window.dispatchEvent(new Event('cartUpdated'));

    setTimeout(() => setNotification(null), 3000);
  };

  const handleCategoryClick = (category) => {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || crop.category === activeCategory;
    const farmerId = typeof crop.farmer === 'object' ? crop.farmer?._id : crop.farmer;
    const matchesFarmer = isFarmer ? farmerId === user?._id : true;

    return matchesSearch && matchesCategory && matchesFarmer;
  });

  const isDashboardView = window.location.pathname.includes('/dashboard');

  return (
    <div className={`min-h-screen bg-gray-50 relative ${isDashboardView ? 'py-4' : 'pt-8 pb-20'}`}>

      {/* 🔥 Apna Dismissible Alert Render */}
      {notification && (
        <Alert
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              {isFarmer ? "My Listed Products" : "Fresh from Farms"}
            </h1>
            <p className="text-gray-500 mt-1">
              {isFarmer ? "Manage your farm products here." : "Buy 100% organic produce directly from verified farmers."}
            </p>
          </div>

          <div className="relative w-full md:w-96 shrink-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
            />
          </div>
        </div>

        {/* Categories Ribbon */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-8 snap-x [&::-webkit-scrollbar]:hidden">
          {categoriesList.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full font-bold text-sm transition-all snap-start ${activeCategory === cat
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-green-50 hover:text-green-700'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-600 mb-4"></div>
            <p className="text-gray-500 font-medium">Fetching fresh produce...</p>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredCrops.length > 0 ? (
              filteredCrops.map((crop) => (
                <div key={crop._id} className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col">

                  {/* Image Section */}
                  <div className="relative h-48 bg-gray-100 group">
                    <img
                      src={crop.images && crop.images.length > 0 ? crop.images[0] : 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&h=400&fit=crop'}
                      alt={crop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-green-700 flex items-center gap-1 shadow-sm">
                      <Leaf size={12} /> {crop.category}
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{crop.title}</h3>

                    {!isFarmer && (
                      <div className="mb-3">
                        <p className="text-sm font-bold text-gray-700">{crop.farmer?.name || 'Verified Farmer'}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                          <MapPin size={12} className="flex-shrink-0" />
                          <span className="line-clamp-1">{crop.farmer?.address || 'Farm Address'}</span>
                        </div>
                      </div>
                    )}

                    <div className="mt-auto flex items-end justify-between pt-3">
                      <div>
                        <span className="text-2xl font-extrabold text-green-700">₹{crop.price}</span>
                        <span className="text-sm text-gray-500 font-medium"> / {crop.unit}</span>
                      </div>
                      <div className="text-xs font-medium text-gray-400">
                        {crop.stockAvailable} {crop.unit} left
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <Link
                        to={`/product/${crop._id}`}
                        className="col-span-1 border border-green-600 text-green-700 hover:bg-green-50 font-bold py-2 rounded-xl transition flex items-center justify-center text-center"
                      >
                        Details
                      </Link>

                      {isFarmer ? (
                        <button
                          onClick={() => handleDelete(crop._id)}
                          className="col-span-1 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 font-bold py-2 rounded-xl transition shadow-md hover:-translate-y-0.5"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      ) : (
                        <button
                          onClick={() => handleAddToCart(crop)}
                          className="col-span-1 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 font-bold py-2 rounded-xl transition shadow-md hover:-translate-y-0.5"
                        >
                          <ShoppingCart size={16} /> Add
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                <Leaf className="mx-auto text-green-200 mb-3" size={48} />
                <h3 className="text-xl font-bold text-gray-700">
                  No products found in "{activeCategory}"
                </h3>
                <p className="text-gray-500 mt-2">
                  Try selecting a different category or search term.
                </p>
                <button
                  onClick={() => handleCategoryClick('All')}
                  className="mt-6 text-green-600 font-bold hover:underline"
                >
                  View All Products
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;