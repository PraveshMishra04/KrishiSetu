import React from "react";
import { Link } from "react-router-dom";
// 🔥 Emojis ki jagah professional icons use kar rahe hain
import { Leaf, Tractor, ShieldBan, Sprout, Handshake } from "lucide-react";

// 🔥 Highlights ko array mein daal diya (DRY Principle)
const HIGHLIGHTS = [
  { icon: ShieldBan, text: "Zero Middlemen" },
  { icon: Sprout, text: "100% Organic" },
  { icon: Handshake, text: "Fair Trade Pricing" }
];

function Hero() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div
      className="relative w-full min-h-[calc(100vh-60px)] flex items-center justify-center overflow-hidden bg-green-900 bg-cover bg-center bg-no-repeat"
      style={{
        // 🔥 PRO-TIP: Unsplash images bina width aur quality tag ke 5MB-10MB ki ho sakti hain. 
        // Website slow na ho isliye w=1920 aur q=80 lagana zaroori hai!
        backgroundImage: `url("https://images.unsplash.com/photo-1569880153113-76e33fc52d5f?q=80&w=1920&auto=format&fit=crop")`
      }}
    >
      {/* Dark Overlay for Text Readability */}
      <div className="absolute inset-0 bg-black/50 z-0"></div>

      {/* Content Container (Centered) */}
      <div className="relative z-10 text-center px-6 md:px-12 flex flex-col items-center w-full max-w-4xl space-y-8 mt-10">

        {/* Top Badge */}
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-sm font-bold px-5 py-2 rounded-full backdrop-blur-md text-white shadow-sm">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          Welcome to KrishiSetu
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tight text-white drop-shadow-lg">
          Fresh From Farm to <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400">
            Your Kitchen
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-lg md:text-xl text-gray-200 max-w-2xl font-medium leading-relaxed drop-shadow-md">
          Buy 100% organic, fresh produce directly from farmers. No middlemen, fair prices, and pure quality delivered straight to your door.
        </p>

        {/* Buttons */}
        <div className="flex flex-wrap justify-center gap-5 pt-4">
          <Link
            to="/products"
            className="bg-green-600 hover:bg-green-500 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-1 transition-all duration-300 w-max"
          >
            <Leaf size={20} /> Explore Products
          </Link>

          {!user && (
            <Link
              to="/register"
              state={{ role: "Farmer" }}
              className="bg-yellow-500 hover:bg-yellow-400 text-green-950 px-8 py-4 rounded-xl font-black flex items-center gap-2 shadow-lg hover:-translate-y-1 transition-all duration-300 w-max"
            >
              <Tractor size={20} /> Join as Farmer
            </Link>
          )}
        </div>

        {/* Features/Highlights mapped cleanly */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 pt-12 mt-8 border-t border-white/20 w-full">
          {HIGHLIGHTS.map(({ icon: Icon, text }, index) => (
            <div key={index} className="flex flex-col items-center gap-3 group cursor-default">
              <div className="text-white bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-green-500/40 transition-colors duration-300">
                <Icon size={32} strokeWidth={2} />
              </div>
              <span className="text-sm font-bold text-white tracking-wide">{text}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Hero;