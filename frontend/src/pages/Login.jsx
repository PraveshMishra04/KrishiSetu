import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [formData, setFormData] = useState({ loginId: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate(); 

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData, 
        { withCredentials: true }
      );

      const user = response.data.user;

      // Token aur User Data save karo
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      alert(`Welcome back, ${user.name}!`);

      // 🔥 Role ke hisaab se Redirection
      if (user.isAdmin) {
        // Admin seedha dashboard pe
        window.location.href = "/admin";
      } else if (user.role === "Farmer") {
        // Farmer apne dashboard pe
        window.location.href = "/dashboard"; 
      } else {
        // Buyer (ya koi aur) landing page pe
        window.location.href = "/";
      }

    } catch (error) {
      console.error("Login Error:", error);
      alert("Error: " + (error.response?.data?.message || "Invalid Credentials"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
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
          <div className="rounded-md shadow-sm space-y-4">
            <input
              type="text" 
              name="loginId"
              value={formData.loginId}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Email or Phone Number"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100"
            />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Password"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-green-600 hover:bg-green-700 shadow-lg transition disabled:bg-gray-400"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-green-600 hover:text-green-500">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;