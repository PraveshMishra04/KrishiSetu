import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
  // LocalStorage se user check karo
  const user = JSON.parse(localStorage.getItem('user'));

  // 1. Agar user login hi nahi hai, toh seedha Login page par bhej do
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Agar page par aane ke liye specific role chahiye, aur user ka role wo nahi hai
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    alert("Access Denied: Ye page sirf Farmers ke liye hai.");
    return <Navigate to="/" replace />; // Wapas Home ya Products page par bhej do
  }

  // 3. Agar sab sahi hai, toh page load hone do
  return children;
}

export default ProtectedRoute;