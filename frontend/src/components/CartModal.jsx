import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Alert from './Alert'; // 🔥 Import your custom Alert component

function CartModal({ isOpen, onClose }) {
  const [cartItems, setCartItems] = useState([]);
  const [warningMsg, setWarningMsg] = useState(null); // State for dismissible alert
  const navigate = useNavigate();

  // Load cart data from LocalStorage
  const loadCart = () => {
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartItems(savedCart);
  };

  // Refresh data when modal opens or 'cartUpdated' event fires
  useEffect(() => {
    loadCart();
    window.addEventListener('cartUpdated', loadCart);
    return () => window.removeEventListener('cartUpdated', loadCart);
  }, [isOpen]);

  // Helper function to keep code DRY
  const saveAndDispatch = (updatedCart) => {
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Quantity update logic
  const updateQuantity = (id, newQty, maxStock) => {
    if (newQty < 1) return;
    if (newQty > maxStock) {
      // Trigger our custom dismissible alert instead of the ugly browser alert!
      setWarningMsg(`Only ${maxStock} items available in stock!`);
      return;
    }

    const updatedCart = cartItems.map(item =>
      item._id === id ? { ...item, quantity: newQty } : item
    );
    saveAndDispatch(updatedCart);
  };

  // Item Delete logic
  const removeItem = (id) => {
    const updatedCart = cartItems.filter(item => item._id !== id);
    saveAndDispatch(updatedCart);
  };

  // Total Price Calculation
  const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout'); // Connect to Checkout page later
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">

      {/* 🔥 Show Dismissible Alert if there's a warning */}
      {warningMsg && (
        <Alert
          type="error"
          message={warningMsg}
          onClose={() => setWarningMsg(null)}
        />
      )}

      {/* Dark Background Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Sliding Drawer / Modal */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-green-50/50">
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <ShoppingBag className="text-green-600" /> My Cart
            <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded-full ml-1">
              {cartItems.length}
            </span>
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition">
            <X size={20} />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingBag size={64} className="mb-4 opacity-20" />
              <p className="font-bold text-lg text-gray-500">Your cart is empty.</p>
              <p className="text-sm mt-1 text-center">Looks like you haven't added any fresh produce yet.</p>
              <button onClick={onClose} className="mt-6 text-green-600 font-bold hover:underline">
                Continue Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item._id} className="flex gap-4 border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                {/* Item Image */}
                <div className="w-20 h-20 bg-gray-100 rounded-2xl overflow-hidden shrink-0 border border-gray-200">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>

                {/* Item Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-gray-900 line-clamp-1">{item.title}</h3>
                      <button onClick={() => removeItem(item._id)} className="text-red-400 hover:text-red-600 p-1">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-green-700 font-extrabold text-sm mt-1">
                      ₹{item.price} <span className="text-gray-400 text-xs font-medium">/ {item.unit}</span>
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1, item.maxStock)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-green-600 transition"
                      >
                        <Minus size={14} strokeWidth={3} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1, item.maxStock)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-green-600 transition"
                      >
                        <Plus size={14} strokeWidth={3} />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-gray-400 ml-auto">₹{item.price * item.quantity}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer (Total & Checkout) */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_30px_rgba(0,0,0,0.03)]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-500 font-bold">Total Amount</span>
              <span className="text-2xl font-black text-green-700">₹{totalAmount}</span>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-transform hover:scale-[1.02]"
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CartModal;