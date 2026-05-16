import React, { useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import {
  Home, Package, PlusCircle, ShoppingBag, LogOut, Sprout, Menu, X
} from "lucide-react";

function FarmerLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token"); // Assuming you store a token too
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  // 🔥 1. Navigation Links Array (Makes code DRY and scalable)
  const NAV_LINKS = [
    { path: "/dashboard", label: "Dashboard", icon: Home },
    { path: "/dashboard/products", label: "Products", icon: Package },
    { path: "/farmer-orders", label: "Orders", icon: ShoppingBag },
    { path: "/add-product", label: "Add Product", icon: PlusCircle },
  ];

  const SidebarContent = () => (
    <>
      {/* Sidebar Header */}
      <div className="p-6 border-b border-green-800/50 mb-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group transition-all">
          <div className="bg-green-600 p-2 rounded-xl shadow-lg">
            <Sprout className="text-white" size={24} />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">KrishiSetu</span>
        </Link>
        <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-green-300">
          <X size={24} />
        </button>
      </div>

      {/* 🔥 2. Mapped Navigation Links */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {NAV_LINKS.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            onClick={() => setIsSidebarOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive(path)
                ? 'bg-green-800/50 text-white'
                : 'text-green-100 hover:bg-green-800/30'
              }`}
          >
            <Icon size={20} /> {label}
          </Link>
        ))}
      </nav>

      {/* Sidebar Footer (Logout) */}
      <div className="p-4 border-t border-green-800/50">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 text-red-400 hover:text-red-300 px-4 py-2 font-medium transition w-full"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden relative">

      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 md:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      >
        <aside
          className={`absolute left-0 top-0 h-full w-64 bg-[#0A3A2A] text-white transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <SidebarContent />
        </aside>
      </div>

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-[#0A3A2A] text-white flex-shrink-0 hidden md:flex flex-col">
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white h-20 px-4 md:px-8 flex items-center justify-between border-b border-gray-100 flex-shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg md:text-xl font-bold text-gray-800">
              Welcome, {user?.name?.split(" ")[0] || "Kisan"}!
            </h1>
          </div>
        </header>

        {/* Dynamic Page Content (Outlet) */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default FarmerLayout;