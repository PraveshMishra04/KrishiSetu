import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Users, MessageSquare, LayoutDashboard, LogOut, 
  PieChart as ChartIcon, CheckCircle, AlertCircle, Clock, X
} from "lucide-react";
import { 
  PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend 
} from "recharts";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 🔥 Alert State for Status Updates
  const [alertInfo, setAlertInfo] = useState({ show: false, message: "", type: "" });
  
  // 🔥 Filter and Search States for Contacts
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const COLORS = ['#16a34a', '#ca8a04', '#2563eb', '#dc2626'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, contactsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/users", { withCredentials: true }),
        axios.get("http://localhost:5000/api/admin/contacts", { withCredentials: true })
      ]);

      setUsers(usersRes.data.users || []);
      setContacts(contactsRes.data.contacts || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching admin data", error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // 🔥 Update Status Function
  const updateContactStatus = async (contactId, newStatus) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/admin/contacts/${contactId}/status`, 
        { status: newStatus },
        { withCredentials: true }
      );

      if (response.data.success) {
        // Show Success Alert
        setAlertInfo({ 
          show: true, 
          message: `Status successfully updated to ${newStatus}!`, 
          type: "success" 
        });

        // Update local state to reflect UI change immediately
        setContacts(prevContacts => 
          prevContacts.map(contact => 
            contact._id === contactId ? { ...contact, status: newStatus } : contact
          )
        );
      }
    } catch (error) {
      console.error("Error updating status:", error);
      // Show Error Alert
      setAlertInfo({ 
        show: true, 
        message: "Failed to update status. Please try again.", 
        type: "error" 
      });
    }

    // Auto-hide alert after 3 seconds
    setTimeout(() => {
      setAlertInfo({ show: false, message: "", type: "" });
    }, 3000);
  };

  const buyersCount = users.filter(u => u.role === "Buyer").length;
  const farmersCount = users.filter(u => u.role === "Farmer").length;
  const openTickets = contacts.filter(c => c.status === "Open").length;
  const resolvedTickets = contacts.filter(c => c.status === "Resolved").length;

  const roleData = [
    { name: 'Buyers', value: buyersCount },
    { name: 'Farmers', value: farmersCount },
  ];

  const statusData = [
    { name: 'Open', value: openTickets },
    { name: 'In Progress', value: contacts.filter(c => c.status === "In Progress").length },
    { name: 'Resolved', value: resolvedTickets },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-800"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex relative">
      
      {/* 🔥 Dismissible Alert Component (Absolute positioned at top right) */}
      {alertInfo.show && (
        <div className={`absolute top-6 right-6 z-50 p-4 rounded-xl shadow-lg flex items-center gap-3 transition-all duration-300 transform translate-y-0 opacity-100 ${
          alertInfo.type === 'success' ? 'bg-green-100 border border-green-200 text-green-800' : 'bg-red-100 border border-red-200 text-red-800'
        }`}>
          {alertInfo.type === 'success' ? <CheckCircle size={20} className="text-green-600"/> : <AlertCircle size={20} className="text-red-600"/>}
          <p className="font-bold text-sm">{alertInfo.message}</p>
          <button onClick={() => setAlertInfo({ show: false, message: "", type: "" })} className="ml-2 text-gray-500 hover:text-gray-800">
            <X size={16} />
          </button>
        </div>
      )}

      {/* SIDEBAR */}
      <div className="w-64 bg-green-950 text-white flex flex-col fixed h-full shadow-2xl z-20">
        <div className="p-6 border-b border-green-800/50">
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <ChartIcon size={24} className="text-yellow-400" /> KrishiSetu
          </h2>
          <p className="text-xs text-green-300/70 mt-1 font-medium tracking-wider uppercase">Admin Panel</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'overview' ? 'bg-green-800 text-white shadow-lg' : 'text-green-300 hover:bg-green-900/50 hover:text-white'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'users' ? 'bg-green-800 text-white shadow-lg' : 'text-green-300 hover:bg-green-900/50 hover:text-white'}`}
          >
            <Users size={20} /> Registered Users
          </button>
          <button 
            onClick={() => setActiveTab("contacts")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'contacts' ? 'bg-green-800 text-white shadow-lg' : 'text-green-300 hover:bg-green-900/50 hover:text-white'}`}
          >
            <MessageSquare size={20} /> Contact Queries
            {openTickets > 0 && (
              <span className="ml-auto bg-yellow-400 text-green-900 text-xs px-2 py-0.5 rounded-full">{openTickets}</span>
            )}
          </button>
        </nav>

        <div className="p-4 border-t border-green-800/50">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-400 hover:bg-red-400/10 transition-all">
            <LogOut size={20} /> Secure Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 ml-64 p-8 lg:p-10">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
           <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-black text-gray-900 mb-8">System Overview</h1>
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                 <div className="p-4 bg-blue-50 text-blue-600 rounded-xl"><Users size={28} /></div>
                 <div>
                   <p className="text-sm font-bold text-gray-400 uppercase tracking-wide">Total Users</p>
                   <p className="text-3xl font-black text-gray-900">{users.length}</p>
                 </div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                 <div className="p-4 bg-green-50 text-green-600 rounded-xl"><Users size={28} /></div>
                 <div>
                   <p className="text-sm font-bold text-gray-400 uppercase tracking-wide">Total Buyers</p>
                   <p className="text-3xl font-black text-gray-900">{buyersCount}</p>
                 </div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                 <div className="p-4 bg-yellow-50 text-yellow-600 rounded-xl"><AlertCircle size={28} /></div>
                 <div>
                   <p className="text-sm font-bold text-gray-400 uppercase tracking-wide">Open Queries</p>
                   <p className="text-3xl font-black text-gray-900">{openTickets}</p>
                 </div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                 <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle size={28} /></div>
                 <div>
                   <p className="text-sm font-bold text-gray-400 uppercase tracking-wide">Resolved Queries</p>
                   <p className="text-3xl font-black text-gray-900">{resolvedTickets}</p>
                 </div>
               </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                 <h3 className="text-lg font-bold text-gray-900 mb-6">User Demographics</h3>
                 <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie data={roleData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                         {roleData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                         ))}
                       </Pie>
                       <Tooltip />
                       <Legend />
                     </PieChart>
                   </ResponsiveContainer>
                 </div>
               </div>

               <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                 <h3 className="text-lg font-bold text-gray-900 mb-6">Support Ticket Status</h3>
                 <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={statusData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                       <XAxis dataKey="name" axisLine={false} tickLine={false} />
                       <YAxis axisLine={false} tickLine={false} />
                       <Tooltip cursor={{fill: '#f3f4f6'}} />
                       <Bar dataKey="value" fill="#ca8a04" radius={[4, 4, 0, 0]} />
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
               </div>
             </div>
           </div>
        )}

        {/* TAB 2: USERS DIRECTORY */}
        {activeTab === "users" && (
          <div className="animate-in fade-in duration-500">
            <h1 className="text-3xl font-black text-gray-900 mb-8">Registered Buyers Data</h1>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                      <th className="p-4 font-bold">Name</th>
                      <th className="p-4 font-bold">Email & Phone</th>
                      <th className="p-4 font-bold">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.filter(u => u.role === "Buyer").map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4 font-bold text-gray-900">{user.name}</td>
                        <td className="p-4">
                          <div className="text-sm font-medium text-gray-800">{user.email}</div>
                          <div className="text-xs text-gray-500">{user.phone}</div>
                        </td>
                        <td className="p-4">
                          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{user.role}</span>
                        </td>
                      </tr>
                    ))}
                    {users.filter(u => u.role === "Buyer").length === 0 && (
                      <tr><td colSpan="3" className="p-8 text-center text-gray-500">No buyers found in database.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONTACT FORMS (UPGRADED WITH SEARCH & SORTING) */}
        {activeTab === "contacts" && (
          <div className="animate-in fade-in duration-500">
            
            {/* Header and Filter/Search Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <h1 className="text-3xl font-black text-gray-900">Support & Inquiries</h1>
              
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                {/* Search Bar */}
                <input 
                  type="text" 
                  placeholder="Search by name, email or subject..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-gray-200 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-green-500 w-full sm:w-64"
                />
                
                {/* Status Filter Dropdown */}
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-white border border-gray-200 text-sm font-bold rounded-xl px-4 py-2.5 outline-none focus:border-green-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              {contacts
                // 1. Filter Logic (Search by text and dropdown status)
                .filter(query => {
                  const matchesSearch = 
                    query.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    query.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    query.subject.toLowerCase().includes(searchQuery.toLowerCase());
                  
                  const matchesStatus = statusFilter === "All" || query.status === statusFilter;
                  
                  return matchesSearch && matchesStatus;
                })
                // 2. Sorting Logic (Open -> In Progress -> Resolved)
                .sort((a, b) => {
                  const statusPriority = { "Open": 1, "In Progress": 2, "Resolved": 3 };
                  return statusPriority[a.status] - statusPriority[b.status];
                })
                // 3. Map (Render the sorted and filtered contacts)
                .map((query) => {
                  // Determine Capsule Color based on Status
                  const statusColor = 
                    query.status === 'Open' ? 'bg-red-50 text-red-600 border-red-200' : 
                    query.status === 'In Progress' ? 'bg-yellow-50 text-yellow-600 border-yellow-200' : 
                    'bg-green-50 text-green-600 border-green-200';

                  return (
                    <div key={query._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-gray-900 text-lg">{query.subject}</h3>
                          {/* Dynamic Capsule Update */}
                          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusColor} transition-colors duration-300`}>
                            {query.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-4 rounded-xl italic">"{query.message}"</p>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1 font-medium"><Users size={14} /> {query.name}</span>
                          <span className="flex items-center gap-1 font-medium"><MessageSquare size={14} /> {query.email}</span>
                          <span className="flex items-center gap-1 font-medium"><Clock size={14} /> {new Date(query.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      {/* Action Dropdown */}
                      <div className="md:w-48 flex flex-col justify-center border-l border-gray-100 pl-6">
                        <label className="text-xs font-bold text-gray-400 uppercase mb-2">Update Status</label>
                        <select 
                          value={query.status}
                          onChange={(e) => updateContactStatus(query._id, e.target.value)} 
                          // Disable the dropdown entirely if it's already "Resolved"
                          disabled={query.status === 'Resolved'}
                          className={`w-full bg-gray-50 border text-sm rounded-xl px-3 py-2 outline-none font-bold transition-colors
                            ${query.status === 'Resolved' 
                              ? 'border-gray-200 text-gray-400 cursor-not-allowed bg-gray-100' 
                              : 'border-gray-300 focus:border-green-500 cursor-pointer text-gray-700 hover:border-green-400'
                            }`}
                        >
                          <option value="Open" disabled={query.status !== 'Open'}>Open</option>
                          <option value="In Progress" disabled={query.status === 'Resolved'}>In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        {/* Explaining why it's disabled */}
                        {query.status === 'Resolved' && (
                          <span className="text-[10px] text-gray-400 mt-1 italic text-center">Ticket Closed</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              
              {/* Show this if array is empty OR if search/filter yields no results */}
              {contacts.length === 0 || contacts.filter(q => (statusFilter === "All" || q.status === statusFilter) && (q.name.toLowerCase().includes(searchQuery.toLowerCase()) || q.email.toLowerCase().includes(searchQuery.toLowerCase()) || q.subject.toLowerCase().includes(searchQuery.toLowerCase()))).length === 0 ? (
                <div className="bg-white p-10 rounded-2xl border border-dashed border-gray-300 text-center">
                  <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-lg font-bold text-gray-500">No contact queries found matching your criteria.</p>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;