import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UploadCloud, Loader2 } from 'lucide-react';
import Alert from '../components/Alert'; // 🔥 Apna custom dismissible alert

function AddProduct() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [cropData, setCropData] = useState({
    title: '',
    description: '',
    category: 'Vegetables',
    price: '',
    unit: 'kg',
    stockAvailable: ''
  });

  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔥 Custom Alert ke liye state
  const [alertData, setAlertData] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    setCropData({ ...cropData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImages(e.target.files);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAlertData({ type: "", message: "" }); // Reset alert

    const formData = new FormData();
    formData.append('title', cropData.title);
    formData.append('description', cropData.description);
    formData.append('category', cropData.category);
    formData.append('price', cropData.price);
    formData.append('unit', cropData.unit);
    formData.append('stockAvailable', cropData.stockAvailable);

    for (let i = 0; i < images.length; i++) {
      formData.append('images', images[i]);
    }

    try {
      // 🔥 Dynamic API URL
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      await axios.post(`${API_URL}/api/crops/add`, formData, {
        withCredentials: true,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      // 🔥 Success Alert aur smooth redirection
      setAlertData({ type: "success", message: "Fasal successfully list ho gayi! 🌱 Redirecting..." });

      setTimeout(() => {
        navigate('/dashboard');
      }, 1500); // 1.5 second baad dashboard par bhejenge taaki alert padha ja sake

    } catch (error) {
      console.error("Error adding crop:", error);
      setAlertData({
        type: "error",
        message: error.response?.data?.message || "Failed to add crop. Please try again."
      });
      setIsSubmitting(false); // Sirf error aane par false karenge, success pe waise bhi page change ho jayega
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6 relative">

      {/* 🔥 Apna Dismissible Alert Render */}
      {alertData.message && (
        <Alert
          type={alertData.type}
          message={alertData.message}
          onClose={() => setAlertData({ type: "", message: "" })}
        />
      )}

      <div className="max-w-3xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-green-700 font-bold mb-6 hover:text-green-900 transition w-max">
          <ArrowLeft size={20} /> Back to Dashboard
        </Link>

        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-lg border-t-4 border-green-600 relative overflow-hidden">

          {/* Loading Overlay */}
          {isSubmitting && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center pointer-events-none transition-all">
              <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center">
                <Loader2 className="animate-spin text-green-600 mb-3" size={48} />
                <p className="text-green-800 font-extrabold text-lg">Publishing to Market...</p>
                <p className="text-green-600/80 text-sm font-medium mt-1">Please wait while we upload your images</p>
              </div>
            </div>
          )}

          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Add New Product</h1>
          <p className="text-gray-500 mb-8">Enter the details of your fresh harvest to list it on the market.</p>

          <form onSubmit={handleAddProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Product Title</label>
                <input type="text" name="title" value={cropData.title} onChange={handleChange} required placeholder="e.g., Organic Red Tomatoes" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 transition" disabled={isSubmitting} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea name="description" value={cropData.description} onChange={handleChange} rows="3" placeholder="Tell buyers about how you grew this crop..." className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 transition resize-none" disabled={isSubmitting}></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select name="category" value={cropData.category} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition" disabled={isSubmitting}>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Grains">Grains</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Pulses">Pulses</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Selling Unit</label>
                <select name="unit" value={cropData.unit} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition" disabled={isSubmitting}>
                  <option value="kg">kg</option>
                  <option value="Quintal">Quintal</option>
                  <option value="Litre">Litre</option>
                  <option value="Dozen">Dozen</option>
                  <option value="Piece">Piece</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Price per {cropData.unit} (₹)</label>
                <input type="number" name="price" value={cropData.price} onChange={handleChange} required min="1" placeholder="e.g., 40" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 transition" disabled={isSubmitting} />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Total Stock Available</label>
                <input type="number" name="stockAvailable" value={cropData.stockAvailable} onChange={handleChange} required min="1" placeholder="e.g., 100" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:text-gray-400 transition" disabled={isSubmitting} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Product Images (Max 4)</label>
                <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition relative group ${isSubmitting ? 'border-gray-300 bg-gray-50' : 'border-green-300 bg-green-50 hover:bg-green-100 hover:border-green-500 cursor-pointer'}`}>
                  <UploadCloud className={`mx-auto mb-3 transition-transform ${isSubmitting ? 'text-gray-400' : 'text-green-600 group-hover:scale-110'}`} size={48} strokeWidth={1.5} />
                  <p className="text-base text-gray-700 font-bold mb-1">Click or drag photos to upload</p>
                  <p className="text-sm text-gray-500 font-medium mb-3">SVG, PNG, JPG or GIF (max. 800x400px)</p>

                  <input
                    type="file"
                    name="images"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                    disabled={isSubmitting}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />

                  {images.length > 0 && (
                    <div className="inline-block mt-2 bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                      ✅ {images.length} image(s) selected
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full font-bold py-4 rounded-xl shadow-lg transition duration-300 text-lg mt-6 flex items-center justify-center gap-2 ${isSubmitting
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-green-700 hover:bg-green-800 text-white hover:-translate-y-1'
                }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Processing...
                </>
              ) : (
                "Publish Product to Marketplace"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddProduct;