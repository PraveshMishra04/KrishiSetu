import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, IndianRupee, FileText, ArrowLeft, Leaf, Layers, Save, Loader2, ImagePlus } from 'lucide-react';
import Alert from '../components/Alert';

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // DB se aane wale options ke liye states
  const [dbCategories, setDbCategories] = useState([]);
  const [dbUnits, setDbUnits] = useState([]);

  // Form aur Images ka state
  const [formData, setFormData] = useState({
    title: '', description: '', price: '', category: '', unit: '', stockAvailable: ''
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // 🔥 PRO-TIP: Promise.all se dono API calls ek sath fire hongi, loading fast hogi!
        const [enumRes, cropRes] = await Promise.all([
          axios.get(`${API_URL}/api/crops/enums/data`),
          axios.get(`${API_URL}/api/crops/${id}`)
        ]);

        setDbCategories(enumRes.data.categories);
        setDbUnits(enumRes.data.units);

        const crop = cropRes.data.crop;

        setFormData({
          title: crop.title,
          description: crop.description,
          price: crop.price,
          category: crop.category,
          unit: crop.unit,
          stockAvailable: crop.stockAvailable
        });
        setExistingImages(crop.images || []);
      } catch (error) {
        setNotification({ type: 'error', message: 'Data load nahi ho paya! Kripya refresh karein.' });
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [id, API_URL]);

  // 🔥 PRO-TIP: Memory Leak bachane ke liye Object URLs ko clear karna zaroori hai
  useEffect(() => {
    return () => {
      previewImages.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previewImages]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Nayi Image select karne par Preview dikhana
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(files);

    // Purane previews ko memory se hatao
    previewImages.forEach(url => URL.revokeObjectURL(url));

    const previews = files.map(file => URL.createObjectURL(file));
    setPreviewImages(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null); // Purane notifications clear karo

    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('description', formData.description);
    submitData.append('price', formData.price);
    submitData.append('category', formData.category);
    submitData.append('unit', formData.unit);
    submitData.append('stockAvailable', formData.stockAvailable);

    // Agar nayi images select ki hain, toh unhe attach karo
    if (newImages.length > 0) {
      newImages.forEach((image) => {
        submitData.append('images', image);
      });
    }

    try {
      await axios.put(`${API_URL}/api/crops/${id}`, submitData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" }
      });

      setNotification({ type: 'success', message: 'Fasal successfully update ho gayi! ✨ Redirecting...' });

      setTimeout(() => navigate(`/products`), 2000);

    } catch (error) {
      setNotification({ type: 'error', message: error.response?.data?.message || 'Update fail ho gaya.' });
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-[#F8FAFC]">
      <Loader2 className="animate-spin text-green-600 w-12 h-12" />
    </div>
  );

  return (
    <>
      {notification && <Alert type={notification.type} message={notification.message} onClose={() => setNotification(null)} />}

      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-green-600 font-bold mb-6 transition w-max">
            <ArrowLeft size={20} /> Wapas Jayein
          </button>

          <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-2xl rounded-[2rem] overflow-hidden relative">

            {/* Loading Overlay jaisa AddProduct mein tha */}
            {saving && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center pointer-events-none transition-all">
                <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center">
                  <Loader2 className="animate-spin text-green-600 mb-3" size={48} />
                  <p className="text-green-800 font-extrabold text-lg">Updating Database...</p>
                </div>
              </div>
            )}

            <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-8 py-10 text-white text-center">
              <h1 className="text-3xl font-black mb-2 flex items-center justify-center gap-3">
                <Leaf size={32} /> Fasal Update Karein
              </h1>
              <p className="text-green-100 font-medium">Keep your product details up to date!</p>
            </div>

            <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-6">

              {/* IMAGE UPLOAD SECTION */}
              <div className="space-y-4 mb-8">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Product Images</label>

                <div className="flex gap-4 overflow-x-auto pb-2">
                  {(previewImages.length > 0 ? previewImages : existingImages).map((src, index) => (
                    <div key={index} className="w-24 h-24 flex-shrink-0 rounded-2xl overflow-hidden border-2 border-green-100 relative">
                      <img src={src} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>

                <div className="relative">
                  <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" id="imageUpload" disabled={saving} />
                  <label htmlFor="imageUpload" className={`flex items-center justify-center gap-2 w-full py-4 bg-green-50 border-2 border-dashed border-green-300 text-green-700 rounded-xl font-bold transition ${saving ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-green-100'}`}>
                    <ImagePlus size={20} /> Upload New Images (Purani Replace Ho Jayengi)
                  </label>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Product Name</label>
                  <div className="relative">
                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input type="text" name="title" value={formData.title} onChange={handleChange} required disabled={saving} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-bold text-gray-800 disabled:opacity-50 disabled:bg-gray-200 transition" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Category</label>
                  <div className="relative">
                    <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <select name="category" value={formData.category} onChange={handleChange} required disabled={saving} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-bold text-gray-800 appearance-none disabled:opacity-50 disabled:bg-gray-200 transition">
                      <option value="" disabled>Select Category</option>
                      {dbCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Price (₹)</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input type="number" name="price" value={formData.price} onChange={handleChange} required min="1" disabled={saving} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-bold text-gray-800 disabled:opacity-50 disabled:bg-gray-200 transition" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Unit</label>
                  <select name="unit" value={formData.unit} onChange={handleChange} required disabled={saving} className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-bold text-gray-800 disabled:opacity-50 disabled:bg-gray-200 transition">
                    <option value="" disabled>Select Unit</option>
                    {dbUnits.map(u => (
                      <option key={u} value={u}>Per {u}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Stock Available</label>
                  <input type="number" name="stockAvailable" value={formData.stockAvailable} onChange={handleChange} required min="0" disabled={saving} className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-bold text-gray-800 disabled:opacity-50 disabled:bg-gray-200 transition" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">Description</label>
                <div className="relative">
                  <FileText className="absolute left-4 top-4 text-gray-400" size={20} />
                  <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" disabled={saving} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-green-500 outline-none font-medium text-gray-800 resize-none disabled:opacity-50 disabled:bg-gray-200 transition"></textarea>
                </div>
              </div>

              <button type="submit" disabled={saving} className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-lg py-4 rounded-xl shadow-lg shadow-green-200 transition-all flex justify-center items-center gap-3 disabled:bg-gray-400 disabled:shadow-none hover:-translate-y-1 disabled:hover:translate-y-0">
                {saving ? <Loader2 className="animate-spin" size={24} /> : <Save size={24} />}
                {saving ? "Updating Product..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default EditProduct;