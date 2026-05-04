import React, { useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

function Register() {
  const location = useLocation();
  const [role, setRole] = useState(location.state?.role || 'Buyer');
  
  // 🔥 State mein 'email' add kar diya
  const [formData, setFormData] = useState({
    name: '',
    phone: '', 
    email: '', // Naya field
    password: '',
    address: '' 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    try {
      // 🔥 Backend ko ab email bhi bhejenge
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name: formData.name,
        phone: formData.phone,
        email: formData.email, // Naya data
        password: formData.password,
        role: role,
        address: role === 'Farmer' ? formData.address : undefined
      });

      alert("Registration Successful! Data saved in Database.");
      console.log(response.data);
      
      // Fields clear karo
      setFormData({ name: '', phone: '', email: '', password: '', address: '' });
      
    } catch (error) {
      console.error("Registration Error:", error);
      alert("Error: " + (error.response?.data?.message || "Registration Failed"));
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-green-900">
            Create your account
          </h2>
        </div>

        {/* Role Selection Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            type="button"
            onClick={() => setRole('Buyer')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${role === 'Buyer' ? 'bg-white text-green-700 shadow' : 'text-gray-500'}`}
          >
            I am a Buyer
          </button>
          <button 
            type="button"
            onClick={() => setRole('Farmer')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${role === 'Farmer' ? 'bg-white text-green-700 shadow' : 'text-gray-500'}`}
          >
            I am a Farmer
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Full Name" 
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm" 
            />
            <input 
              type="tel" 
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="Mobile Number (10 digits)" 
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm" 
            />
            
            {/* 🔥 Naya Email Input */}
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Email Address" 
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm" 
            />

            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Password" 
              className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm" 
            />
            
            {role === 'Farmer' && (
              <input 
                type="text" 
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                placeholder="Complete Address" 
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 text-gray-900 focus:outline-none focus:border-green-500 sm:text-sm" 
              />
            )}
          </div>

          <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-green-600 hover:bg-green-700 shadow-lg transition">
            Sign Up as {role}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;