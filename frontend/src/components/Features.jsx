import React from 'react';

function Features() {
  // Data ko ek array mein rakh liya taaki code clean rahe
  const featuresData = [
    {
      icon: "🚫",
      title: "No Middleman",
      desc: "Direct farmer to buyer connection. Better profit for farmers."
    },
    {
      icon: "🌱", // Image mein patte bane hain, uski jagah ye emoji mast lagega
      title: "Fresh Products",
      desc: "Farm fresh & organic produce. Directly from source."
    },
    {
      icon: "₹",
      title: "Fair Pricing",
      desc: "No extra commission. Best price for both sides."
    },
    {
      icon: "🚚",
      title: "Direct Delivery",
      desc: "Fast and reliable delivery. Straight from farm to your home."
    }
  ];

  return (
    <div className="min-h-screen bg-green-50 py-20 px-6 md:px-20">
      
      {/* Heading */}
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4">
          Why Choose KrishiSetu?
        </h2>
        <p className="text-gray-600 text-lg md:text-xl font-medium">
          Connecting farmers and buyers directly with trust and transparency
        </p>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {featuresData.map((item, index) => (
          <div 
            key={index} 
            className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-green-100 flex flex-col items-center text-center"
          >
            <div className="text-4xl bg-green-100 h-20 w-20 flex items-center justify-center rounded-full mb-6 text-green-700 shadow-inner">
              {item.icon}
            </div>
            <h3 className="text-xl font-bold text-green-900 mb-3">{item.title}</h3>
            <p className="text-gray-600 font-medium leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Features;