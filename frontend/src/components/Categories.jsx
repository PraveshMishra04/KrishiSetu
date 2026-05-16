import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// 🔥 1. Moved static data OUTSIDE the component
// Isse React is array ko har re-render par dobara nahi banayega (Memory Optimized)
const CATEGORY_DATA = [
  {
    title: "Grains",
    icon: "🌾",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e8ac?q=80&w=600&auto=format&fit=crop",
  },
  {
    title: "Vegetables",
    icon: "🥕",
    image: "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?q=80&w=600&auto=format&fit=crop",
  },
  {
    title: "Fruits",
    icon: "🍎",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=600&auto=format&fit=crop",
  },
  {
    title: "Dairy",
    icon: "🥛",
    image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?q=80&w=600&auto=format&fit=crop",
  },
  {
    title: "Pulses",
    icon: "🫘",
    image: "https://images.unsplash.com/photo-1585996838426-60de385290ed?q=80&w=600&auto=format&fit=crop",
  },
  {
    title: "Others",
    icon: "🍯",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=600&auto=format&fit=crop",
  },
];

function Categories() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({});
  const [isLoading, setIsLoading] = useState(true); // 🔥 2. Added loading state

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Pro-Tip for future: Replace hardcoded localhost with import.meta.env.VITE_API_URL
        const res = await axios.get("http://localhost:5000/api/crops/category-stats");
        if (res.data.success) {
          setCounts(res.data.stats);
        }
      } catch (err) {
        console.error("Error fetching category stats:", err);
      } finally {
        setIsLoading(false); // API complete ho gayi, ab loading hata do
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="bg-white py-20 px-6 md:px-20">
      <div className="text-center mb-12">
        <span className="bg-yellow-400 text-green-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest">
          Explore
        </span>
        <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mt-4 mb-2">
          Shop by Category
        </h2>
        <p className="text-gray-500 text-lg">
          Fresh from farms — handpicked for you
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {CATEGORY_DATA.map((cat, index) => {
          const itemCount = counts[cat.title] || 0;

          return (
            <div
              key={index}
              onClick={() => navigate(`/products?category=${cat.title}`)}
              className="relative h-80 rounded-3xl overflow-hidden group cursor-pointer shadow-md hover:shadow-2xl transition-all duration-300"
            >
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-green-900 via-green-900/60 to-transparent"></div>

              <div className="absolute bottom-0 left-0 w-full p-6 text-center text-white flex flex-col items-center">
                <span className="text-4xl mb-2 drop-shadow-md">{cat.icon}</span>
                <h3 className="text-2xl font-bold mb-3 tracking-wide">{cat.title}</h3>

                {/* 🔥 Show "Loading..." instead of 0 flashing while API is running */}
                <span className="bg-yellow-400 text-green-900 text-sm font-bold px-4 py-1 rounded-full shadow-sm transition-all">
                  {isLoading ? (
                    "Loading..."
                  ) : (
                    `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'} Available`
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center mt-12">
        <button
          onClick={() => navigate("/products")}
          className="bg-green-900 hover:bg-green-800 text-white px-8 py-4 rounded-full font-bold transition duration-300 flex items-center gap-2 mx-auto shadow-xl hover:-translate-y-1"
        >
          View All Products <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default Categories;