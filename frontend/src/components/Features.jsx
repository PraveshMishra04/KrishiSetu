import React from 'react';
// 🔥 Professional icons import kar liye
import { ShieldBan, Leaf, IndianRupee, Truck } from 'lucide-react';

// 🔥 Data ko component ke bahar nikal diya (Performance Optimization)
const FEATURES_DATA = [
  {
    icon: ShieldBan,
    title: "No Middleman",
    desc: "Direct farmer to buyer connection. Better profit for farmers."
  },
  {
    icon: Leaf,
    title: "Fresh Products",
    desc: "Farm fresh & organic produce. Directly from source."
  },
  {
    icon: IndianRupee,
    title: "Fair Pricing",
    desc: "No extra commission. Best price for both sides."
  },
  {
    icon: Truck,
    title: "Direct Delivery",
    desc: "Fast and reliable delivery. Straight from farm to your home."
  }
];

function Features() {
  return (
    // Removed min-h-screen so it flows naturally as a section on the landing page
    <div className="bg-green-50 py-20 px-6 md:px-20">

      {/* Header Section */}
      <div className="text-center mb-16">
        <span className="bg-yellow-400 text-green-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest inline-block mb-4">
          Core Values
        </span>
        <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4">
          Why Choose KrishiSetu?
        </h2>
        <p className="text-gray-600 text-lg md:text-xl font-medium max-w-2xl mx-auto">
          Connecting farmers and buyers directly with trust and transparency
        </p>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
        {FEATURES_DATA.map(({ icon: Icon, title, desc }, index) => (
          <div
            key={index}
            className="group bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-green-100 flex flex-col items-center text-center"
          >
            {/* Icon Container with hover color flip */}
            <div className="bg-green-100 h-20 w-20 flex items-center justify-center rounded-full mb-6 text-green-700 shadow-inner group-hover:bg-green-600 group-hover:text-white transition-colors duration-300">
              <Icon size={32} strokeWidth={2.5} />
            </div>

            <h3 className="text-xl font-bold text-green-900 mb-3">{title}</h3>
            <p className="text-gray-600 font-medium leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Features;