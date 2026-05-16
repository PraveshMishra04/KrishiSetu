import React from "react";
import { Link } from "react-router-dom";

function CTA() {
  return (
    <div className="bg-white py-20 px-6 md:px-20">
      <div className="bg-green-800 rounded-[3rem] overflow-hidden shadow-2xl max-w-6xl mx-auto flex flex-col md:flex-row items-center relative">

        {/* Left Side: Text & Buttons */}
        <div className="p-10 md:p-16 md:w-3/5 text-white z-10">
          <span className="bg-yellow-400 text-green-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest inline-block mb-6">
            Join KrishiSetu
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Be a Part of the <br /> Agri-Revolution
          </h2>
          <p className="text-green-100 text-lg mb-8">
            Empowering farmers • Connecting buyers <br />
            Building a stronger farming community
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            {/* 🔥 Farmer Registration Button */}
            <Link
              to="/register"
              state={{ role: "Farmer" }}
              className="bg-yellow-400 hover:bg-yellow-300 text-green-900 px-6 py-4 rounded-xl font-bold flex items-center justify-between gap-4 shadow-lg transition transform hover:-translate-y-1"
            >
              <div className="text-left">
                <div className="text-sm">Register as Farmer</div>
                <div className="text-xs font-normal">Start Selling Today</div>
              </div>
              <span>→</span>
            </Link>

            {/* 🔥 Buyer Registration Button (Text Fixed!) */}
            <Link
              to="/register"
              state={{ role: "Buyer" }}
              className="bg-white hover:bg-gray-100 text-green-900 px-6 py-4 rounded-xl font-bold flex items-center justify-between gap-4 shadow-lg transition transform hover:-translate-y-1"
            >
              <div className="text-left">
                <div className="text-sm">Register as Buyer</div>
                <div className="text-xs font-normal">Start Buying Fresh</div>
              </div>
              <span>→</span>
            </Link>
          </div>

          <p className="text-sm text-green-200 flex items-center gap-2">
            🔒 100% Safe • Secure • Trusted Platform
          </p>
        </div>

        {/* Right Side: Image */}
        <div className="md:w-2/5 h-64 md:absolute md:right-0 md:top-0 md:bottom-0 w-full relative">
          {/* Green Gradient Fade mapping over image */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-800 via-green-800/80 to-transparent z-10 hidden md:block"></div>
          <img
            src="https://images.unsplash.com/photo-1595841696650-6e3e5c9ea005?q=80&w=600&auto=format&fit=crop"
            alt="Happy Farmer and Buyers"
            className="w-full h-full object-cover object-left"
          />
        </div>

      </div>
    </div>
  );
}

export default CTA;