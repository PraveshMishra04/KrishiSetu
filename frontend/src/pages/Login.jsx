import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Alert from '../components/Alert'; // 🔥 Apna custom dismissible alert

function Login() {
  const [formData, setFormData] = useState({ loginId: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ type: "", message: "" });

  const navigate = useNavigate();
  const location = useLocation();

  // 🔥 Agar ProtectedRoute ne user ko yahan bheja hai (bina login), toh alert dikhao
  useEffect(() => {
    if (location.state?.warning) {
      setAlertInfo({ type: "error", message: location.state.warning });
      // Warning dikhane ke baad URL state se hata do taaki refresh pe dobara na aaye
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAlertInfo({ type: "", message: "" }); // Reset alert

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        formData,
        { withCredentials: true }
      );

      const user = response.data.user;

      // Token aur User Data save karo
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      setAlertInfo({ type: "success", message: `Welcome back, ${user.name}! Redirecting...` });

      // 🔥 Smart Redirection with 1.5s delay to show success message
      setTimeout(() => {
        // Pata karo ki user kahan jana chahta tha
        const from = location.state?.from?.pathname;

        if (from) {
          navigate(from, { replace: true }); // Wapas us page par bhejo jahan se aaya tha
        } else if (user.isAdmin) {
          navigate("/admin", { replace: true }); // Admin seedha dashboard pe
        } else if (user.role === "Farmer") {
          navigate("/dashboard", { replace: true }); // Farmer apne dashboard pe
        } else {
          navigate("/", { replace: true }); // Buyer landing page pe
        }
      }, 1500);

    } catch (error) {
      console.error("Login Error:", error);
      setAlertInfo({
        type: "error",
        message: error.response?.data?.message || "Invalid Credentials. Please try again."
      });
      setIsLoading(false); // Sirf error hone pe false karenge, success pe page waise hi change ho jayega
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">

      {/* 🔥 Apna Dismissible Alert Render */}
      {alertInfo.message && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ type: "", message: "" })}
        />
      )}

      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-green-900">
            Welcome Back
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Login with Email or Phone Number
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md space-y-4">
            <input
              type="text"
              name="loginId"
              value={formData.loginId}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Email or Phone Number"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100 transition-colors"
            />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Password"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-green-600 hover:bg-green-700 shadow-lg transition-all disabled:bg-gray-400 disabled:shadow-none hover:-translate-y-0.5 disabled:hover:translate-y-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="text-center mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-green-600 hover:text-green-500 transition-colors">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;