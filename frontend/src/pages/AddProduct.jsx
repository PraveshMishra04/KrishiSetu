import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UploadCloud, Loader2 } from 'lucide-react'; // 🔥 Loader2 import kiya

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
  
  // 🔥 Loading state add ki
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setCropData({ ...cropData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImages(e.target.files);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    // 🔥 Form submit hote hi loading chalu
    setIsSubmitting(true);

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
      await axios.post('http://localhost:5000/api/crops/add', formData, {
        withCredentials: true,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      alert("Fasal successfully list ho gayi! 🌱");
      navigate('/dashboard'); 

    } catch (error) {
      console.error("Error adding crop:", error);
      alert("Error: " + (error.response?.data?.message || "Failed to add crop."));
    } finally {
      // 🔥 Success ya fail kuch bhi ho, loading band kar do
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-3xl mx-auto">
        <Link to="/dashboard" className="flex items-center gap-2 text-green-700 font-bold mb-6 hover:text-green-900 transition">
          <ArrowLeft size={20} /> Back to Dashboard
        </Link>
        
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-lg border-t-4 border-green-600 relative overflow-hidden">
          
          {/* 🔥 Agar uploading chal rahi hai toh ek light transparent layer lagado */}
          {isSubmitting && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center pointer-events-none">
              <Loader2 className="animate-spin text-green-600 mb-2" size={40} />
              <p className="text-green-800 font-bold">Uploading Images...</p>
            </div>
          )}

          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Add New Product</h1>
          <p className="text-gray-500 mb-8">Enter the details of your fresh harvest to list it on the market.</p>

          <form onSubmit={handleAddProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Product Title</label>
                <input type="text" name="title" value={cropData.title} onChange={handleChange} required placeholder="e.g., Organic Red Tomatoes" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea name="description" value={cropData.description} onChange={handleChange} rows="3" placeholder="Tell buyers about how you grew this crop..." className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting}></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select name="category" value={cropData.category} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting}>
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
                <select name="unit" value={cropData.unit} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting}>
                  <option value="kg">kg</option>
                  <option value="Quintal">Quintal</option>
                  <option value="Litre">Litre</option>
                  <option value="Dozen">Dozen</option>
                  <option value="Piece">Piece</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Price per {cropData.unit} (₹)</label>
                <input type="number" name="price" value={cropData.price} onChange={handleChange} required placeholder="e.g., 40" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting} />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Total Stock Available</label>
                <input type="number" name="stockAvailable" value={cropData.stockAvailable} onChange={handleChange} required placeholder="e.g., 100" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-green-500 focus:border-green-500 disabled:opacity-50" disabled={isSubmitting} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Product Images (Max 4)</label>
                <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition relative ${isSubmitting ? 'border-gray-300 bg-gray-50' : 'border-green-300 bg-green-50 hover:bg-green-100'}`}>
                  <UploadCloud className={`mx-auto mb-2 ${isSubmitting ? 'text-gray-400' : 'text-green-600'}`} size={40} />
                  <p className="text-sm text-gray-600 font-medium mb-2">Click to select photos</p>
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
                  {images.length > 0 && <p className="text-xs text-green-700 font-bold mt-2">{images.length} images selected</p>}
                </div>
              </div>
            </div>

            {/* 🔥 Button Update with Animation */}
            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full font-bold py-4 rounded-xl shadow-lg transition duration-300 text-lg mt-6 flex items-center justify-center gap-2 ${
                isSubmitting 
                ? 'bg-gray-400 text-white cursor-not-allowed' 
                : 'bg-green-700 hover:bg-green-800 text-white'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Publishing to Market...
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