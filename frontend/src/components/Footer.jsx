import React from 'react';

function Footer() {
  return (
    <footer className="bg-[#2A1B14] text-white pt-16 pb-8 px-6 md:px-20 border-t-8 border-green-700">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        
        {/* Brand Section */}
        <div className="md:col-span-1">
          <div className="text-2xl font-bold flex items-center gap-2 mb-4">
            🌱 KrishiSetu
          </div>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Connecting farmers directly with buyers for fresh, organic produce from local farms.
          </p>
          <div className="flex gap-4">
            {/* Social Icons (Dummy) */}
            <a href="#" className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition">f</a>
            <a href="#" className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition">t</a>
            <a href="#" className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition">in</a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><a href="#" className="hover:text-green-400 transition">Home</a></li>
            <li><a href="#" className="hover:text-green-400 transition">Products</a></li>
            <li><a href="#" className="hover:text-green-400 transition">About Us</a></li>
            <li><a href="#" className="hover:text-green-400 transition">Contact</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-lg font-bold mb-4">Contact</h4>
          <ul className="space-y-4 text-gray-400 text-sm">
            <li className="flex items-center gap-2"><span>✉️</span> info@krishisetu.com</li>
            <li className="flex items-center gap-2"><span>📞</span> +91-9876543210</li>
            <li className="flex items-center gap-2"><span>📍</span> Gorakhpur, Uttar Pradesh</li>
          </ul>
        </div>

        {/* FAQs & Help */}
        <div>
          <h4 className="text-lg font-bold mb-4">FAQs & Help</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><a href="#" className="hover:text-green-400 transition">FAQs</a></li>
            <li><a href="#" className="hover:text-green-400 transition">Support</a></li>
            <li><a href="#" className="hover:text-green-400 transition">Terms & Conditions</a></li>
            <li><a href="#" className="hover:text-green-400 transition">Privacy Policy</a></li>
          </ul>
        </div>

      </div>

      {/* Copyright Line */}
      <div className="max-w-6xl mx-auto border-t border-gray-700 pt-8 text-center text-gray-500 text-sm">
        © 2026 KrishiSetu. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;