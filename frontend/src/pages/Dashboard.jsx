import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Package, PlusCircle, ShoppingBag, IndianRupee, Clock
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from "recharts";

function Dashboard() {
  const [stats, setStats] = useState({
    totalEarnings: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCrops: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const statsRes = await axios.get("http://localhost:5000/api/orders/farmer/stats", { withCredentials: true });
        const ordersRes = await axios.get("http://localhost:5000/api/orders/farmer-orders", { withCredentials: true });

        setStats(statsRes.data.stats);
        setChartData(statsRes.data.chartData || []);
        setPieData(statsRes.data.pieData || []);
        setRecentOrders(ordersRes.data.orders.slice(0, 5));
        setLoading(false);
      } catch (error) {
        console.error("Dashboard data load nahi ho paya:", error);
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444'];

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
    </div>
  );

  return (
    <>
      {/* 📊 STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <StatCard icon={<IndianRupee />} label="Earnings" value={`₹${stats.totalEarnings}`} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={<ShoppingBag />} label="Orders" value={stats.totalOrders} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={<Package />} label="Products" value={stats.totalCrops} color="text-yellow-600" bg="bg-yellow-50" />
        <StatCard icon={<Clock />} label="Pending" value={stats.pendingOrders} color="text-purple-600" bg="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* 📈 BAR CHART */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Monthly Earnings</h2>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} dy={10} />
                <YAxis hide />
                <Tooltip cursor={{ fill: "#F8FAFC" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }} />
                <Bar dataKey="sales" radius={[6, 6, 0, 0]} barSize={25} fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 🍩 PIE CHART */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Order Status</h2>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{fontSize: '10px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 📝 RECENT ORDERS TABLE */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
            <Link to="/farmer-orders" className="text-sm font-bold text-green-700">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-50 uppercase text-[10px] font-bold">
                  <th className="pb-3 pr-4">Product</th>
                  <th className="pb-3 pr-4">Buyer</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.length === 0 ? (
                  <tr><td colSpan="4" className="py-10 text-center text-gray-400">No orders yet.</td></tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50 transition whitespace-nowrap">
                      <td className="py-4 pr-4 font-bold text-gray-900">{order.crop?.title}</td>
                      <td className="py-4 pr-4 text-gray-600">{order.buyer?.name}</td>
                      <td className="py-4 pr-4 font-black text-gray-900">₹{order.totalAmount}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-full text-[8px] font-black uppercase ${
                          order.orderStatus === "Delivered" ? "bg-green-100 text-green-700" : 
                          order.orderStatus === "Pending" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 🚀 QUICK ACTIONS */}
        <div className="lg:col-span-1">
          <div className="bg-green-700 rounded-[2.5rem] p-6 md:p-8 text-white shadow-xl relative overflow-hidden h-full flex flex-col justify-center min-h-[250px]">
            <div className="relative z-10">
              <h3 className="font-black text-xl md:text-2xl mb-4 leading-tight">Nayi Fasal Taiyar Hai?</h3>
              <Link to="/add-product" className="inline-flex items-center gap-2 bg-white text-green-800 font-bold px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg hover:bg-green-50 transition-all active:scale-95 text-sm">
                <PlusCircle size={18} /> Add Product
              </Link>
            </div>
            <Package className="absolute -right-8 -bottom-8 text-white/10" size={150} />
          </div>
        </div>
      </div>
    </>
  );
}

// Chota reusable card component
const StatCard = ({ icon, label, value, color, bg }) => (
  <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-2 sm:gap-4 hover:shadow-md transition text-center sm:text-left">
    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl ${bg} flex items-center justify-center ${color} shrink-0`}>
      {React.cloneElement(icon, { size: 20 })}
    </div>
    <div className="min-w-0 w-full">
      <p className="text-[8px] md:text-[10px] text-gray-400 font-black uppercase tracking-widest truncate">{label}</p>
      <h3 className="text-sm md:text-xl font-black text-gray-900 truncate">{value}</h3>
    </div>
  </div>
);

export default Dashboard;