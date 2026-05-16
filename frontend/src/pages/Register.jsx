import React, { useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Alert from '../components/Alert'; // 🔥 Apna custom dismissible alert

function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState(location.state?.role || 'Buyer');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    address: ''
  });

  // 🔥 Naye States Loading aur Alert ke liye
  const [isLoading, setIsLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAlertInfo({ type: '', message: '' });

    try {
      await axios.post(`${API_URL}/api/auth/register`, {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        role: role,
        address: role === 'Farmer' ? formData.address : undefined
      });

      // 🔥 Success Alert aur Redirection
      setAlertInfo({ type: 'success', message: 'Registration Successful! Redirecting to login...' });

      setFormData({ name: '', phone: '', email: '', password: '', address: '' });

      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error) {
      console.error("Registration Error:", error);
      setAlertInfo({
        type: 'error',
        message: error.response?.data?.message || "Registration Failed. Please try again."
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">

      {/* 🔥 Alert Render */}
      {alertInfo.message && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ type: '', message: '' })}
        />
      )}

      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-green-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join our community as a {role}
          </p>
        </div>

        {/* Role Selection Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('Buyer')}
            disabled={isLoading}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${role === 'Buyer' ? 'bg-white text-green-700 shadow' : 'text-gray-500 hover:text-gray-700'} disabled:opacity-50`}
          >
            I am a Buyer
          </button>
          <button
            type="button"
            onClick={() => setRole('Farmer')}
            disabled={isLoading}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${role === 'Farmer' ? 'bg-white text-green-700 shadow' : 'text-gray-500 hover:text-gray-700'} disabled:opacity-50`}
          >
            I am a Farmer
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md space-y-4">
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Full Name"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100 transition-colors"
            />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Mobile Number (10 digits)"
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100 transition-colors"
            />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Email Address"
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

            {role === 'Farmer' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  placeholder="Complete Address"
                  className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm disabled:bg-gray-100 transition-colors"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-green-600 hover:bg-green-700 shadow-lg transition-all disabled:bg-gray-400 disabled:shadow-none hover:-translate-y-0.5 disabled:hover:translate-y-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Registering...
              </>
            ) : (
              `Sign Up as ${role}`
            )}
          </button>
        </form>

        {/* 🔥 Add Login Link for Better Navigation */}
        <div className="text-center mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-green-600 hover:text-green-500 transition-colors">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;