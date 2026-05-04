import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Alert = ({ type = 'success', message, onClose }) => {
  
  // 5 second baad alert apne aap band ho jaye (Auto-dismiss)
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };

  const icons = {
    success: <CheckCircle className="text-green-500" size={20} />,
    error: <AlertCircle className="text-red-500" size={20} />,
    info: <Info className="text-blue-500" size={20} />,
  };

  return (
    <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl border-2 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-right-10 duration-300 ${styles[type]}`}>
      {icons[type]}
      <p className="font-bold text-sm">{message}</p>
      <button 
        onClick={onClose}
        className="ml-4 hover:rotate-90 transition-transform duration-200"
      >
        <X size={18} />
      </button>
    </div>
  );
};

export default Alert;