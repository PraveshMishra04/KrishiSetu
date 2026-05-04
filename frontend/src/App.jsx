import React from "react";
// 🔥 1. Navigate ko upar baaki react-router-dom imports ke sath add kar diya
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import FarmerLayout from "./components/FarmerLayout";

// Pages
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddProduct from "./pages/AddProduct";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import MyOrders from "./pages/MyOrders";
import FarmerOrders from "./pages/FarmerOrders";
import EditProduct from "./pages/EditProduct";
import AdminDashboard from "./pages/AdminDashboard";
import Checkout from "./pages/Checkout";

// 🔥 2. Naya AdminRoute Component yahan banaya hai (Taala/Lock)
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  // Agar user logged in nahi hai, ya admin nahi hai, toh seedha Home par phek do
  if (!user || !user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const location = useLocation();

  const farmerRoutes = [
    "/dashboard",
    "/add-product",
    "/farmer-orders",
    "/edit-product",
    "/dashboard/products",
  ];
  const isFarmerPage = farmerRoutes.some((path) =>
    location.pathname.startsWith(path),
  );

  // Admin URL check karo
  const isAdminPage = location.pathname.startsWith("/admin");

  // Agar Farmer ya Admin page hai, toh normal Navbar aur Footer hide kar do
  const hideNavAndFooter = isFarmerPage || isAdminPage;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Hide/Show logic updated */}
      {!hideNavAndFooter && <Navbar />}

      <div className="flex-grow">
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* 👑 SECURED ADMIN ROUTE (Yahan AdminRoute wrapper lagaya hai) */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* 🚜 FARMER SECURE ROUTES */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["Farmer"]}>
                <FarmerLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/farmer-orders" element={<FarmerOrders />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/edit-product/:id" element={<EditProduct />} />
            <Route path="/dashboard/products" element={<Products />} />
          </Route>

          {/* 🛒 BUYER SECURE ROUTES */}
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute allowedRoles={["Buyer"]}>
                <MyOrders />
              </ProtectedRoute>
            }
          />
          {/* CHECKOUT ROUTE */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={["Buyer"]}>
                <Checkout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>

      {/* Hide/Show logic updated */}
      {!hideNavAndFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
