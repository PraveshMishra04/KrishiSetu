import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Mail, Phone, MapPin } from 'lucide-react'; // 🔥 Yahan se brand icons hata diye

// 🔥 Custom SVG Icons (Lucide ne brand icons hata diye hain, isliye direct SVG best hai)
const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
  </svg>
);

const LinkedinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

function Footer() {
  const currentYear = new Date().getFullYear();

  // 🔥 Ab humare khud ke banaye hue icons use ho rahe hain
  const SOCIAL_LINKS = [
    { name: "Facebook", icon: FacebookIcon, href: "#", label: "Facebook" },
    { name: "Twitter", icon: TwitterIcon, href: "#", label: "Twitter" },
    { name: "LinkedIn", icon: LinkedinIcon, href: "#", label: "LinkedIn" },
  ];

  return (
    <footer className="bg-[#2A1B14] text-white pt-16 pb-8 px-6 md:px-20 border-t-8 border-green-700">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">

        {/* Brand Section */}
        <div className="md:col-span-1">
          <Link to="/" className="text-2xl font-bold flex items-center gap-2 mb-4 hover:text-green-400 transition-colors">
            <Sprout className="text-green-500" size={28} /> KrishiSetu
          </Link>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Connecting farmers directly with buyers for fresh, organic produce from local farms.
          </p>
          <div className="flex gap-4">
            {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition text-gray-400 hover:text-white"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><Link to="/" className="hover:text-green-400 transition">Home</Link></li>
            <li><Link to="/products" className="hover:text-green-400 transition">Products</Link></li>
            <li><Link to="/about" className="hover:text-green-400 transition">About Us</Link></li>
            <li><Link to="/" className="hover:text-green-400 transition">Contact</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-lg font-bold mb-4">Contact</h4>
          <ul className="space-y-4 text-gray-400 text-sm">
            <li className="flex items-start gap-3">
              <Mail size={18} className="text-green-500 shrink-0 mt-0.5" />
              <span>info@krishisetu.com</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone size={18} className="text-green-500 shrink-0 mt-0.5" />
              <span>+91-9876543210</span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={18} className="text-green-500 shrink-0 mt-0.5" />
              <span className="leading-tight">Gorakhpur, Uttar Pradesh</span>
            </li>
          </ul>
        </div>

        {/* FAQs & Help */}
        <div>
          <h4 className="text-lg font-bold mb-4">FAQs & Help</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><Link to="/faqs" className="hover:text-green-400 transition">FAQs</Link></li>
            <li><Link to="/support" className="hover:text-green-400 transition">Support</Link></li>
            <li><Link to="/terms" className="hover:text-green-400 transition">Terms & Conditions</Link></li>
            <li><Link to="/privacy" className="hover:text-green-400 transition">Privacy Policy</Link></li>
          </ul>
        </div>

      </div>

      <div className="max-w-6xl mx-auto border-t border-gray-700 pt-8 text-center text-gray-500 text-sm">
        © {currentYear} KrishiSetu. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;