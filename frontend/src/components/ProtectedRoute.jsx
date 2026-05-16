import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
  // useLocation se hume current URL milta hai
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user'));

  // 1. Agar user login hi nahi hai
  if (!user) {
    // PRO-TIP: 'from' state bhej kar hum URL yaad rakh rahe hain 
    // taaki login ke baad user wapas wahin redirect ho sake jahan wo jaana chahta tha!
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          warning: "Please login to access this page."
        }}
        replace
      />
    );
  }

  // 2. Agar page par aane ke liye specific role chahiye, aur user ka role wo nahi hai
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Browser ka ghatiya alert() hata diya hai!
    // Ab hum error message ko 'state' ke zariye Home page par bhej rahe hain
    // Taaki Home page us error ko catch karke tumhara stylish <Alert/> dikha sake.
    return (
      <Navigate
        to="/"
        state={{
          warning: `Access Denied: This page is restricted to ${allowedRoles.join(' & ')}.`
        }}
        replace
      />
    );
  }

  // 3. Agar sab sahi hai, toh page load hone do
  return children;
}

export default ProtectedRoute;