import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react"; // 🔥 Spinner ke liye

import ProtectedRoute from "./components/ProtectedRoute";
import FarmerLayout from "./components/FarmerLayout";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// 🔥 PRO-LEVEL: Lazy Loading all pages to reduce initial bundle size (Lightning Fast Load)
const Home = lazy(() => import("./pages/Home"));
const Register = lazy(() => import("./pages/Register"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AddProduct = lazy(() => import("./pages/AddProduct"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const FarmerOrders = lazy(() => import("./pages/FarmerOrders"));
const EditProduct = lazy(() => import("./pages/EditProduct"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Checkout = lazy(() => import("./pages/Checkout"));

// 🔥 1. Custom AdminRoute Component (Security Lock)
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user || !user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// 🔥 2. Auto Scroll to Top on Route Change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
};

// 🔥 3. Global Loading Spinner for Suspense
const GlobalLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
    <Loader2 className="animate-spin text-green-600 mb-4" size={48} strokeWidth={2.5} />
    <p className="text-green-800 font-extrabold text-lg tracking-wide">Loading KrishiSetu...</p>
  </div>
);

function AppContent() {
  const location = useLocation();

  const farmerRoutes = [
    "/dashboard",
    "/add-product",
    "/farmer-orders",
    "/edit-product",
    "/dashboard/products",
  ];

  const isFarmerPage = farmerRoutes.some((path) => location.pathname.startsWith(path));
  const isAdminPage = location.pathname.startsWith("/admin");

  // Agar Farmer ya Admin page hai, toh normal Navbar aur Footer hide kar do
  const hideNavAndFooter = isFarmerPage || isAdminPage;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <ScrollToTop /> {/* Route change par automatically upar scroll karega */}

      {!hideNavAndFooter && <Navbar />}

      <div className="flex-grow">
        {/* Suspense is required when using React.lazy */}
        <Suspense fallback={<GlobalLoader />}>
          <Routes>
            {/* 🌍 PUBLIC ROUTES */}
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetails />} />

            {/* 👑 SECURED ADMIN ROUTE */}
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

            {/* 💳 CHECKOUT ROUTE */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute allowedRoles={["Buyer"]}>
                  <Checkout />
                </ProtectedRoute>
              }
            />

            {/* 🚫 CATCH-ALL ROUTE (404 Page Not Found) */}
            <Route
              path="*"
              element={
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                  <h1 className="text-6xl font-black text-gray-200 mb-4">404</h1>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h2>
                  <p className="text-gray-500 mb-6">The page you are looking for doesn't exist or has been moved.</p>
                  <a href="/" className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition">Go to Homepage</a>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </div>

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