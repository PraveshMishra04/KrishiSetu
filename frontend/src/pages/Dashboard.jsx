import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Package, PlusCircle, ShoppingBag, IndianRupee, Clock, Filter
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from "recharts";
import Alert from '../components/Alert';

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

  // 🔥 Nayi State: Graph Filter ke liye
  const [timeFilter, setTimeFilter] = useState("monthly");

  const [alertInfo, setAlertInfo] = useState({ show: false, message: "", type: "" });

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // 🔥 useEffect mein 'timeFilter' ko dependency array mein daal diya
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true); // Filter change hone par loading dikhane ke liye

        // 🔥 API URL mein query parameter pass kar diya: ?filter=${timeFilter}
        const [statsRes, ordersRes] = await Promise.all([
          axios.get(`${API_URL}/api/orders/farmer/stats?filter=${timeFilter}`, { withCredentials: true }),
          axios.get(`${API_URL}/api/orders/farmer-orders`, { withCredentials: true })
        ]);

        setStats(statsRes.data.stats || {});
        setChartData(statsRes.data.chartData || []);
        setPieData(statsRes.data.pieData || []);
        setRecentOrders(ordersRes.data.orders ? ordersRes.data.orders.slice(0, 5) : []);
      } catch (error) {
        console.error("Dashboard data load nahi ho paya:", error);
        setAlertInfo({
          show: true,
          message: "Data load karne mein problem aayi. Kripya page refresh karein.",
          type: "error"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [API_URL, timeFilter]); // Jab bhi timeFilter change hoga, ye function wapas chalega

  const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444'];

  if (loading && recentOrders.length === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-600"></div>
    </div>
  );

  return (
    <div className="relative">

      {alertInfo.show && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ show: false, message: "", type: "" })}
        />
      )}

      {/* 📊 STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <StatCard icon={<IndianRupee />} label="Earnings" value={`₹${stats.totalEarnings || 0}`} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={<ShoppingBag />} label="Orders" value={stats.totalOrders || 0} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={<Package />} label="Products" value={stats.totalCrops || 0} color="text-yellow-600" bg="bg-yellow-50" />
        <StatCard icon={<Clock />} label="Pending" value={stats.pendingOrders || 0} color="text-purple-600" bg="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* 📈 BAR CHART */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative">

          {/* 🔥 Filter UI Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
            <h2 className="text-lg font-bold text-gray-900 capitalize">
              {timeFilter} Earnings
            </h2>

            <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl border border-gray-100">
              <Filter size={16} className="text-gray-400 ml-2" />
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="bg-transparent text-sm font-bold text-gray-700 outline-none cursor-pointer py-1.5 pr-2"
              >
                <option value="daily">Daily (Last 7 Days)</option>
                <option value="weekly">Weekly (Last 4 Weeks)</option>
                <option value="monthly">Monthly (This Year)</option>
              </select>
            </div>
          </div>

          <div className="h-64 md:h-72 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-600"></div>
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} dy={10} />
                  <YAxis hide />
                  <Tooltip cursor={{ fill: "#F8FAFC" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }} />
                  <Bar dataKey="sales" radius={[6, 6, 0, 0]} barSize={25} fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 font-medium">Not enough data to show chart</div>
            )}
          </div>
        </div>

        {/* 🍩 PIE CHART */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Order Status</h2>
          <div className="h-64 md:h-72 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 font-medium">No order data available</div>
            )}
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
                      <td className="py-4 pr-4 font-bold text-gray-900">{order.crop?.title || 'Unknown Crop'}</td>
                      <td className="py-4 pr-4 text-gray-600">{order.buyer?.name || 'Unknown Buyer'}</td>
                      <td className="py-4 pr-4 font-black text-gray-900">₹{order.totalAmount}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-full text-[8px] font-black uppercase ${order.orderStatus === "Delivered" ? "bg-green-100 text-green-700" :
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
    </div>
  );
}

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