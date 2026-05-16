import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, CreditCard, ShoppingBag, CheckCircle, ArrowLeft, Truck, Wallet, Loader2 } from 'lucide-react';
import Alert from '../components/Alert'; // 🔥 Apna custom dismissible alert

function Checkout() {
  const [cartItems, setCartItems] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  // 🔥 Custom Alert State
  const [alertData, setAlertData] = useState({ type: "", message: "" });

  const [deliveryType, setDeliveryType] = useState("Home Delivery");
  const [paymentMethod, setPaymentMethod] = useState("Online");

  // Contact & Address Details
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    const user = JSON.parse(localStorage.getItem('user'));

    if (savedCart.length === 0) {
      // 🔥 Pro-Level: Alert ki jagah state bhej rahe hain taaki Products page isko catch karke toast dikha sake
      navigate('/products', { state: { warning: "Your cart is empty! Add some fresh produce first." } });
      return;
    }

    setCartItems(savedCart);

    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.name || '',
        phone: user.phone || '',
        address: user.address || ''
      }));
    }
  }, [navigate]);

  const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFinalCheckout = async (e) => {
    e.preventDefault();
    setAlertData({ type: "", message: "" }); // Reset previous alerts

    // Validation
    if (deliveryType === "Home Delivery" && (!formData.address || !formData.city || !formData.pincode)) {
      setAlertData({ type: "error", message: "Please fill in your complete delivery address." });
      return;
    }

    setIsProcessing(true);

    try {
      const orderPayload = {
        items: cartItems.map(item => ({
          crop: item._id,       // Product ki ID
          farmer: item.farmerId, // Farmer ki ID
          quantity: item.quantity,
          price: item.price
        })),
        deliveryType: deliveryType,
        paymentMethod: paymentMethod,
        shippingAddress: deliveryType === "Home Delivery" ? formData : null,
        totalAmount: totalAmount
      };

      // 🔥 Dynamic API URL
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(
        `${API_URL}/api/orders/create`,
        orderPayload,
        { withCredentials: true }
      );

      if (response.data.success) {
        setAlertData({ type: "success", message: "🎉 Order Placed Successfully! Redirecting..." });

        // Cart local storage se uda do
        localStorage.removeItem('cart');
        window.dispatchEvent(new Event('cartUpdated'));

        // 🔥 1.5 seconds delay taaki user success message dekh sake
        setTimeout(() => {
          navigate('/my-orders');
        }, 1500);
      }
    } catch (error) {
      console.error("Checkout Error:", error);
      setIsProcessing(false);
      setAlertData({
        type: "error",
        message: error.response?.data?.message || "Failed to place order. Please try again."
      });
    }
  };

  // 🔥 FULL SCREEN PROCESSING OVERLAY (Upgraded with Loader2)
  if (isProcessing && !alertData.message) {
    return (
      <div className="fixed inset-0 bg-white/90 backdrop-blur-sm flex justify-center items-center z-[100]">
        <div className="flex flex-col items-center justify-center p-10 bg-white rounded-3xl shadow-2xl border border-gray-100">
          <Loader2 className="animate-spin text-green-600 mb-4" size={56} strokeWidth={2.5} />
          <h2 className="text-2xl font-black text-gray-800 mb-2">Processing Order...</h2>
          <p className="text-gray-500 font-medium">Please do not refresh or close the page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-20 relative">

      {/* 🔥 Apna Dismissible Alert Render */}
      {alertData.message && (
        <Alert
          type={alertData.type}
          message={alertData.message}
          onClose={() => setAlertData({ type: "", message: "" })}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <Link to="/products" className="inline-flex items-center gap-2 text-gray-500 hover:text-green-600 font-bold mb-6 transition w-max">
          <ArrowLeft size={18} /> Back to Products
        </Link>

        <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
          <CreditCard className="text-green-600" size={32} /> Secure Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT COLUMN: User Choices & Form */}
          <div className="lg:col-span-2 space-y-6">

            {/* 1. Contact Info */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                <MapPin className="text-green-600" size={24} /> Contact Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text" required name="fullName"
                    value={formData.fullName} onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-green-500 bg-gray-50 focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel" required name="phone"
                    value={formData.phone} onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-green-500 bg-gray-50 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            {/* 2. Delivery Options */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                <Truck className="text-green-600" size={24} /> Delivery Option
              </h2>

              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 font-bold focus:border-green-500 outline-none mb-6 cursor-pointer"
              >
                <option value="Home Delivery">🚚 Home Delivery</option>
                <option value="Self-Pickup">🚶‍♂️ Self-Pickup (From Farm)</option>
              </select>

              {/* Conditional Address Form */}
              {deliveryType === "Home Delivery" && (
                <div className="animate-in fade-in slide-in-from-top-4 duration-300 space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Complete Address</label>
                    <textarea
                      required name="address" rows="2"
                      value={formData.address} onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-green-500 bg-gray-50 focus:bg-white transition resize-none"
                      placeholder="House no., Street name, Landmark"
                    ></textarea>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">City / District</label>
                      <input
                        type="text" required name="city"
                        value={formData.city} onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-green-500 bg-gray-50 focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">PIN Code</label>
                      <input
                        type="text" required name="pincode"
                        value={formData.pincode} onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-green-500 bg-gray-50 focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Payment Method */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                <Wallet className="text-green-600" size={24} /> Payment Method
              </h2>
              <div className="space-y-4">
                {["Online", "COD"].map((method) => (
                  <label
                    key={method}
                    className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === method ? "border-green-500 bg-green-50 shadow-sm" : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value={method}
                        checked={paymentMethod === method}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="accent-green-600 w-5 h-5 cursor-pointer"
                      />
                      <div>
                        <p className="font-bold text-gray-800">
                          {method === "Online" ? "Pay Online (UPI / Card / NetBanking)" : "Cash on Delivery (Pay at doorstep)"}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                <ShoppingBag className="text-green-600" size={24} /> Order Summary
              </h2>

              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                {cartItems.map(item => (
                  <div key={item._id} className="flex items-center gap-3">
                    <img src={item.image} alt={item.title} className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200" />
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-gray-500">Qty: {item.quantity} {item.unit}</p>
                    </div>
                    <div className="font-extrabold text-gray-900 text-sm">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="font-bold text-green-600">
                    {deliveryType === "Self-Pickup" ? "No Charge" : "FREE"}
                  </span>
                </div>
                <div className="flex justify-between text-lg text-gray-900 pt-3 border-t border-dashed border-gray-200">
                  <span className="font-black">Total Amount</span>
                  <span className="font-black text-green-700">₹{totalAmount}</span>
                </div>
              </div>

              <div className="mt-8">
                <button
                  onClick={handleFinalCheckout}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-200 transition-all disabled:bg-gray-400 disabled:shadow-none"
                >
                  <CheckCircle size={20} />
                  {paymentMethod === "Online" ? `Pay ₹${totalAmount}` : "Confirm Order"}
                </button>
                <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                  <CheckCircle size={12} className="text-green-500" /> 100% Safe & Secure
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;