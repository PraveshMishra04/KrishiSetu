import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  ArrowLeft,
  ShoppingBag,
  Phone,
  MapPin,
  User,
  AlertCircle,
  XCircle,
  Search, 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Alert from "../components/Alert";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(""); 
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  const fetchMyOrders = useCallback(async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/orders/my-orders",
        { withCredentials: true }
      );
      
      let fetchedOrders = [];
      if (response.data && response.data.orders) {
        fetchedOrders = response.data.orders;
      } else if (Array.isArray(response.data)) {
        fetchedOrders = response.data;
      }
      
      setOrders(fetchedOrders);
      setLoading(false);
    } catch (error) {
      console.error("Orders load karne mein error:", error);
      setLoading(false);
      setNotification({ type: "error", message: "Orders load nahi ho paye!" });
      setOrders([]); 
    }
  }, []);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Bhai, cancel kar dein?")) {
      try {
        await axios.put(
          `http://localhost:5000/api/orders/update-status/${orderId}`,
          { status: "Cancelled" },
          { withCredentials: true }
        );

        setNotification({ type: "success", message: "Order Cancelled! ❌" });
        fetchMyOrders(); 
        setTimeout(() => setNotification(null), 3000);
      } catch (error) {
        setNotification({
          type: "error",
          message: error.response?.data?.message || "Order cancel nahi ho paya.",
        });
        setTimeout(() => setNotification(null), 5000);
      }
    }
  };

  const safeOrders = Array.isArray(orders) ? orders : [];

  const filteredOrders = safeOrders.filter((order) => {
    const searchLower = (searchTerm || "").toLowerCase();
    
    const cropTitle = order?.crop?.title || "";
    const orderStatus = order?.orderStatus || "";

    return (
      cropTitle.toLowerCase().includes(searchLower) ||
      orderStatus.toLowerCase().includes(searchLower)
    );
  });

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
      </div>
    );

  return (
    <>
      {notification && (
        <Alert
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/")}
                className="p-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition border border-gray-100"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
              <div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">My Orders</h1>
                <p className="text-xs font-bold text-green-600 uppercase tracking-widest mt-2">Total: {safeOrders.length} Items</p>
              </div>
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search crop or status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:border-green-500 focus:ring-4 focus:ring-green-50/50 transition-all font-medium text-gray-700"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center bg-white rounded-[2.5rem] p-16 shadow-sm border border-gray-100">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag size={40} className="text-gray-300" />
              </div>
              <h2 className="text-2xl font-bold text-gray-700 mb-2">
                {searchTerm ? "Koi order nahi mila" : "No orders yet"}
              </h2>
              <button
                onClick={() => navigate("/")}
                className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-100 mt-4"
              >
                {searchTerm ? "Clear Search" : "Start Shopping"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order) => (
                <div
                  key={order._id || Math.random()}
                  className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    {/* Product Details */}
                    <div className="flex gap-6">
                      <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                        <img
                          src={order.crop?.images?.[0] || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea"}
                          alt="crop"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-gray-900 leading-tight">
                          {order.crop?.title || "Unknown Crop"}
                        </h3>
                        <p className="text-gray-500 font-bold mt-1 text-sm">
                          Quantity: <span className="text-gray-900">{order.quantityOrdered || 0} {order.crop?.unit || "unit"}</span>
                        </p>
                        <div>
                          <p className="text-2xl font-black text-green-600 mt-2">
                            ₹{order.totalAmount || 0}
                          </p>
                          {/* 🔥 NAYA PAYMENT BADGE */}
                          <p className={`text-[10px] font-black mt-1 uppercase tracking-widest ${order.paymentMethod === 'Online' ? 'text-green-600' : 'text-orange-500'}`}>
                            {order.paymentMethod === 'Online' ? '✅ Paid Online' : '💵 Cash on Delivery'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex flex-col md:items-end justify-between">
                      <div
                        className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-widest ${
                          order.orderStatus === "Delivered" || order.orderStatus === "Completed"
                            ? "bg-green-100 text-green-700"
                            : order.orderStatus === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : order.orderStatus === "Cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {order.orderStatus === "Delivered" || order.orderStatus === "Completed" ? (
                          <CheckCircle size={14} />
                        ) : order.orderStatus === "Pending" ? (
                          <Clock size={14} />
                        ) : order.orderStatus === "Cancelled" ? (
                          <XCircle size={14} />
                        ) : (
                          <Truck size={14} />
                        )}
                        {order.orderStatus || "Processing"}
                      </div>
                      <p className="text-xs text-gray-400 font-bold uppercase mt-2">
                        {order.createdAt 
                          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "Date not available"}
                      </p>
                    </div>
                  </div>

                  {/* Footer Logic */}
                  <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                      <Package size={16} className="text-gray-400" /> 
                      Mode: <span className="text-gray-900 font-bold">{order.deliveryType || "N/A"}</span>
                    </div>

                    {["Pending", "Confirmed"].includes(order.orderStatus || "") ? (
                      <button
                        onClick={() => handleCancelOrder(order._id)}
                        className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition"
                      >
                        Cancel Order
                      </button>
                    ) : (
                      order.orderStatus !== "Cancelled" && (
                        <div className="flex items-center gap-1 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          <AlertCircle size={12} /> Non-cancellable after dispatch
                        </div>
                      )
                    )}
                  </div>

                  {/* Farmer Info (Self-Pickup only) */}
                  {order.deliveryType === "Self-Pickup" && order.orderStatus !== "Cancelled" && (
                    <div className="mt-6 bg-[#F8FAFC] rounded-[1.5rem] p-5 flex flex-col md:flex-row justify-between gap-4 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                           <User size={18} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Farmer Details</p>
                          <p className="text-sm font-bold text-gray-900">{order.farmer?.name || "Unknown Farmer"}</p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin size={16} className="text-red-500 shrink-0" />
                          <span className="font-medium">{order.crop?.farmer?.address || order.farmer?.address || "Pickup Point"}</span>
                        </div>
                        {order.farmer?.phone && (
                          <a
                            href={`tel:${order.farmer?.phone}`}
                            className="flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-green-100 hover:bg-green-700 transition"
                          >
                            <Phone size={14} /> Call Farmer
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default MyOrders;