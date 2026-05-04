import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Package, ShoppingBag, User, LogOut, Menu, X, Home, PlusCircle, LayoutDashboard, ShoppingCart } from 'lucide-react';
import CartModal from './CartModal'; // 🔥 Cart Modal Import Kiya

function Navbar() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // 🔥 Cart ke liye states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  
  // LocalStorage se user check karo
  const currentUser = JSON.parse(localStorage.getItem('user'));
  
  // Role pehchano
  const isFarmer = currentUser && currentUser.role === 'Farmer';
  const isBuyer = currentUser && currentUser.role === 'Buyer';

  // 🔥 Cart Count Update Karne Ka Logic
  const updateCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartCount(cart.length);
  };

  useEffect(() => {
    // Shuru mein count load karo
    updateCount();
    // Jab bhi products page se add ho, ye event count update karega
    window.addEventListener('cartUpdated', updateCount);
    return () => window.removeEventListener('cartUpdated', updateCount);
  }, []);

  // Logout Function
  const handleLogout = () => {
    if(window.confirm("Kya aap sach mein logout karna chahte hain?")) {
      localStorage.removeItem('user');
      setIsMobileMenuOpen(false); 
      navigate('/login');
    }
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* 1. Left Side: Logo Section */}
            <Link to="/" onClick={closeMenu} className="flex items-center gap-2 transition-transform hover:scale-105">
              <div className="bg-green-600 p-2 rounded-xl shadow-md shadow-green-200">
                <Sprout className="text-white" size={24} />
              </div>
              <span className="text-2xl font-extrabold text-green-700 tracking-tight">KrishiSetu</span>
            </Link>

            {/* 2. Middle: Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                <Home size={18} /> Home
              </Link>
              <Link to="/products" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                <Package size={18} /> Products
              </Link>

              {/* 🔴 Sirf Farmer ke liye Links */}
              {isFarmer && (
                <>
                  <Link to="/dashboard" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                    <LayoutDashboard size={18} /> Dashboard
                  </Link>
                  <Link to="/add-product" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                    <PlusCircle size={18} /> Add Crop
                  </Link>
                  <Link to="/farmer-orders" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                    <ShoppingBag size={18} /> Orders
                  </Link>
                </>
              )}

              {/* 🔵 Sirf Buyer ke liye Links */}
              {isBuyer && (
                <>
                  <Link to="/my-orders" className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition">
                    <ShoppingBag size={18} /> My Orders
                  </Link>
                </>
              )}
            </div>

            {/* 3. Right Side: Desktop Profile/Login & Cart */}
            <div className="hidden md:flex items-center space-x-6">
              
              {/* 🔥 Cart Icon (Sirf non-farmers ke liye) */}
              {!isFarmer && (
                <button 
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 text-gray-600 hover:text-green-600 transition"
                >
                  <ShoppingCart size={24} />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              {/* Profile or Login/Register */}
              {currentUser ? (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-700 bg-green-50 border border-green-100 px-4 py-2 rounded-full flex items-center gap-2">
                    <User size={16} className="text-green-600" />
                    {currentUser.name.split(' ')[0]} 
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold flex items-center gap-1 transition"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4 border-l border-gray-200 pl-6">
                  <Link to="/login" className="text-gray-600 hover:text-green-600 font-semibold px-2 transition">Login</Link>
                  <Link to="/register" className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold transition shadow-lg shadow-green-200 hover:-translate-y-0.5">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {/* 🔥 Mobile Right Section (Cart + Hamburger) */}
            <div className="md:hidden flex items-center gap-2">
              
              {/* Mobile Cart Icon */}
              {!isFarmer && (
                <button 
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 text-gray-600 hover:text-green-600 focus:outline-none bg-gray-50 rounded-lg"
                >
                  <ShoppingCart size={22} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                className="text-gray-600 hover:text-green-600 p-2 focus:outline-none bg-gray-50 rounded-lg"
              >
                {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>

        {/* 📱 Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-2 shadow-2xl absolute w-full left-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto rounded-b-3xl">
            <Link to="/" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
              <Home size={18} /> Home
            </Link>
            <Link to="/products" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
              <Package size={18} /> Products
            </Link>
            
            {isFarmer && (
              <>
                <Link to="/dashboard" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
                <Link to="/add-product" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
                  <PlusCircle size={18} /> Add Crop
                </Link>
                <Link to="/farmer-orders" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
                  <ShoppingBag size={18} /> Orders Received
                </Link>
              </>
            )}

            {isBuyer && (
              <Link to="/my-orders" onClick={closeMenu} className="flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold p-3 rounded-xl hover:bg-green-50 transition">
                <ShoppingBag size={18} /> My Orders
              </Link>
            )}

            <div className="border-t border-gray-100 pt-4 mt-2">
              {currentUser ? (
                <div className="flex flex-col gap-3">
                  <div className="bg-green-50 p-3 rounded-xl flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                      {currentUser.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm leading-tight">{currentUser.name}</p>
                      <p className="text-[10px] text-green-600 uppercase font-black tracking-widest">{currentUser.role}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout} className="text-red-600 font-bold flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 px-4 py-3 rounded-xl transition w-full">
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3">
                  <Link to="/login" onClick={closeMenu} className="text-center text-gray-700 font-bold py-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition">Login</Link>
                  <Link to="/register" onClick={closeMenu} className="text-center text-white font-bold py-3 bg-green-600 rounded-xl shadow-lg shadow-green-200 hover:bg-green-700 transition">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* 🔥 Render Cart Modal here */}
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

export default Navbar;