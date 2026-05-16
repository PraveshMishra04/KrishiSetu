import React from 'react';
import { Tractor, Smartphone, Truck, CheckCircle2 } from 'lucide-react';

// 🔥 Data array ko bahar nikal diya (DRY & Performance Optimized)
const STEPS_DATA = [
  {
    stepNum: "1",
    icon: Tractor,
    title: "Farmer Lists Product",
    desc: "Adds fresh produce with price directly from the farm.",
    tag: "Verified Farmer"
  },
  {
    stepNum: "2",
    icon: Smartphone,
    title: "Buyer Places Order",
    desc: "Selects product & confirms order via app.",
    tag: "Secure Payment"
  },
  {
    stepNum: "3",
    icon: Truck,
    title: "Direct Delivery",
    desc: "Product is delivered straight to your home.",
    tag: "Fast & Reliable"
  }
];

function HowItWorks() {
  return (
    <div className="bg-white py-20 px-6 md:px-20 relative">

      {/* Headings */}
      <div className="text-center mb-16">
        <span className="bg-yellow-400 text-green-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest">
          Simple Process
        </span>
        <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mt-4 mb-2">
          How It Works
        </h2>
        <p className="text-gray-500 text-lg">
          From farm to your home — in just 3 simple steps
        </p>
      </div>

      {/* Steps Container */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-12 relative max-w-5xl mx-auto">

        {/* Dashed Line Background (Sirf desktop par dikhegi) */}
        <div className="hidden md:block absolute top-20 left-1/4 right-1/4 border-t-2 border-dashed border-green-300 z-0"></div>

        {STEPS_DATA.map(({ stepNum, icon: Icon, title, desc, tag }, index) => (
          <div key={index} className="group flex flex-col items-center text-center relative z-10 w-full md:w-1/3">

            {/* Step Number Badge */}
            <div className="absolute -top-4 bg-green-900 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 border-white z-20 group-hover:bg-yellow-400 group-hover:text-green-900 transition-colors duration-300">
              {stepNum}
            </div>

            {/* Big Icon Circle (Removed faulty max-h-screen) */}
            <div className="bg-green-50 border-4 border-green-100 w-40 h-40 rounded-full flex items-center justify-center text-green-700 shadow-inner mb-6 group-hover:scale-105 group-hover:border-green-300 transition-transform duration-300">
              <Icon size={56} strokeWidth={1.5} />
            </div>

            {/* Text Details */}
            <h3 className="text-2xl font-bold text-green-900 mb-2">{title}</h3>
            <p className="text-gray-500 mb-4">{desc}</p>
            <span className="bg-green-100 text-green-800 text-sm font-bold px-4 py-1 rounded-full flex items-center gap-2">
              <CheckCircle2 size={16} className="text-green-600" /> {tag}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Trust Line */}
      <div className="mt-16 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-gray-50 border border-gray-200 rounded-full px-8 py-3 text-sm font-semibold text-gray-700 shadow-sm">
          <span className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-green-500" /> No Middleman</span>
          <span className="hidden sm:inline text-gray-300">•</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-green-500" /> 100% Transparency</span>
          <span className="hidden sm:inline text-gray-300">•</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-green-500" /> Support Local Farmers</span>
        </div>
      </div>

    </div>
  );
}

export default HowItWorks;