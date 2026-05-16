import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  PackageOpen,
  CheckCircle,
  Truck,
  User,
  MapPin,
  Phone,
  ArrowLeft,
  Search,
} from "lucide-react";
import Alert from '../components/Alert'; // 🔥 Apna custom dismissible alert

function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // 🔥 Custom Alert State
  const [alertInfo, setAlertInfo] = useState({ show: false, message: "", type: "" });

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const statusOptions = [
    { id: "Pending", label: "🕒 Pending", color: "border-yellow-300 bg-yellow-50 text-yellow-800" },
    { id: "Confirmed", label: "✅ Confirmed", color: "border-blue-300 bg-blue-50 text-blue-800" },
    { id: "Out for Delivery", label: "🛵 Out for Delivery", color: "border-purple-300 bg-purple-50 text-purple-800" },
    { id: "Completed", label: "🎯 Completed", color: "border-emerald-300 bg-emerald-50 text-emerald-800" },
    { id: "Cancelled", label: "❌ Cancelled", color: "border-red-300 bg-red-50 text-red-800" },
    { id: "Delivered", label: "🚚 Delivered", color: "border-green-300 bg-green-50 text-green-800" },
  ];

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/orders/farmer-orders`, {
        withCredentials: true,
      });
      setOrders(response.data.orders);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching farmer orders:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/api/orders/update-status/${orderId}`,
        { status: newStatus },
        { withCredentials: true },
      );

      // 🔥 Show Success Custom Alert
      setAlertInfo({ show: true, message: `Status successfully updated to ${newStatus}!`, type: "success" });

      // 🔥 Optimistic UI Update: Backend call kiye bina UI ko turant update karo
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? { ...order, orderStatus: newStatus } : order
        )
      );

      // Alert ko 3 second baad auto-hide kar do
      setTimeout(() => setAlertInfo({ show: false, message: "", type: "" }), 3000);

    } catch (error) {
      setAlertInfo({
        show: true,
        message: error.response?.data?.message || "Status update fail ho gaya. Kripya dobara try karein.",
        type: "error"
      });
      setTimeout(() => setAlertInfo({ show: false, message: "", type: "" }), 3000);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.crop?.title?.toLowerCase().includes(searchLower) ||
      order.buyer?.name?.toLowerCase().includes(searchLower) ||
      order.orderStatus?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans relative">

      {/* 🔥 Apna Dismissible Alert Render */}
      {alertInfo.show && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ show: false, message: "", type: "" })}
        />
      )}

      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200 pb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition border border-gray-100"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <PackageOpen className="text-green-600" size={32} />
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Orders Received</h1>
            </div>
          </div>

          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search buyer, crop or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:border-green-500 focus:ring-4 focus:ring-green-50/50 transition-all font-medium text-gray-700"
            />
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center bg-white rounded-[2.5rem] p-16 border border-gray-100 shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <PackageOpen className="text-gray-300" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">
              {searchTerm ? "Koi milta-julta order nahi mila." : "No orders yet."}
            </h2>
            <p className="text-gray-500">
              {searchTerm ? "Search term badal kar dekhein." : "Jab koi buyer aapki fasal khareedega, toh wo yahan dikhegi."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredOrders.map((order) => {
              const currentStatusStyle =
                statusOptions.find((opt) => opt.id === (order.orderStatus || "Pending"))?.color || "border-gray-300 bg-gray-50 text-gray-800";

              return (
                <div key={order._id} className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 justify-between hover:shadow-md transition-shadow">

                  {/* Product & Buyer Info */}
                  <div className="flex-1 space-y-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 leading-tight">
                          {order.crop?.title || 'Unknown Crop'}
                        </h3>
                        <p className="text-gray-500 font-bold mt-1 uppercase text-xs tracking-widest">
                          Qty: <span className="text-green-600">{order.quantityOrdered} {order.crop?.unit || 'unit'}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-gray-900">
                          ₹{order.totalAmount}
                        </p>
                        <p className={`text-[10px] font-black mt-1 uppercase tracking-widest ${order.paymentMethod === 'Online' ? 'text-green-600' : 'text-orange-500'}`}>
                          {order.paymentMethod === 'Online' ? '✅ Paid Online' : '💵 Cash on Delivery'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] p-5 rounded-3xl border border-gray-100">
                      <div className="space-y-3">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Buyer Contact</p>
                        <p className="flex items-center gap-2 text-sm text-gray-800 font-bold">
                          <User size={16} className="text-green-600" /> {order.buyer?.name || 'Unknown Buyer'}
                        </p>
                        <p className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                          <Phone size={16} className="text-blue-500" /> {order.buyer?.phone || 'N/A'}
                        </p>
                      </div>
                      <div className="space-y-3 border-t sm:border-t-0 sm:border-l border-gray-200 pt-4 sm:pt-0 sm:pl-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery Details</p>
                        <div className="flex gap-2">
                          <MapPin size={16} className="text-red-500 shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700 font-medium leading-relaxed">
                            {order.deliveryType === "Self-Pickup" ? (
                              <span className="text-blue-600 font-bold">Buyer will Pickup (Self-Pickup)</span>
                            ) : (
                              order.address || "Address not provided"
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Action Section */}
                  <div className="md:border-l md:border-gray-100 md:pl-8 flex flex-col justify-center min-w-[260px]">
                    <div className="space-y-4">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-center md:text-left">
                        Update Status
                      </label>

                      <select
                        value={order.orderStatus || "Pending"}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`w-full px-5 py-4 rounded-2xl border-2 outline-none font-black cursor-pointer transition-all shadow-sm ${currentStatusStyle}`}
                      >
                        {statusOptions.map((status) => (
                          <option key={status.id} value={status.id} className="font-bold bg-white text-gray-800">
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center justify-between px-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Order ID: {order._id.slice(-6).toUpperCase()}</span>
                        <span className="text-[10px] font-bold text-gray-400">{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default FarmerOrders;