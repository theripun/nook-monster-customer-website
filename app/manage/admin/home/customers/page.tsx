"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { getAdminBuyers, getAdminBuyerOverviewStats, updateAdminBuyerStatus } from "@/lib/api/admin-api";
import { Users, UserCheck, UserPlus, UserX, Search, Ban, PauseCircle, CheckCircle2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import CustomerModal from "./components/CustomerModal";

const chartData = [
  { name: 'Jan', new: 400, active: 2400 },
  { name: 'Feb', new: 300, active: 1398 },
  { name: 'Mar', new: 200, active: 9800 },
  { name: 'Apr', new: 278, active: 3908 },
  { name: 'May', new: 189, active: 4800 },
  { name: 'Jun', new: 239, active: 3800 },
  { name: 'Jul', new: 349, active: 4300 },
];

const formatCurrency = (value: any) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));

const formatNumber = (value: any) => new Intl.NumberFormat('en-IN').format(Number(value || 0));

const formatDate = (value: any) => value
  ? new Date(value).toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' })
  : "N/A";

const toTitleStatus = (status?: string) => {
  if (!status) return "Unknown";
  if (status === 'blocked') return 'Banned';
  if (status === 'suspended') return 'On Hold';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const [customers, setCustomers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total_customers: 0,
    active_customers: 0,
    new_customers: 0,
    restricted_customers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updatingCustomerId, setUpdatingCustomerId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, [page, searchTerm]);

  async function load() {
    setLoading(true);
    try {
      const [buyersRes, statsRes] = await Promise.all([
        getAdminBuyers(page, 20, searchTerm),
        getAdminBuyerOverviewStats(),
      ]);
      if (statsRes.success) setStats(statsRes.data);
      if (buyersRes.success) {
        const formatted = buyersRes.data.items.map((c: any) => ({
          id: c.id,
          name: c.name || "Unknown",
          email: c.email || "N/A",
          avatar: c.avatar || (c.name ? c.name.substring(0, 2).toUpperCase() : "U"),
          phone: c.phone || "N/A",
          phoneVerified: c.phone_verified,
          location: c.city && c.country_code ? `${c.city}, ${c.country_code}` : "N/A",
          orders: Number(c.orders || 0),
          spent: formatCurrency(c.spent),
          spentRaw: Number(c.spent || 0),
          status: toTitleStatus(c.status),
          rawStatus: c.status,
          lastOrder: formatDate(c.lastOrder),
          joined: formatDate(c.joined),
          lastLoginAt: formatDate(c.lastLoginAt),
        }));
        setCustomers(formatted);
        setTotal(buyersRes.data.total);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(customerId: string, status: 'active' | 'blocked' | 'suspended') {
    setUpdatingCustomerId(customerId);
    try {
      await updateAdminBuyerStatus(customerId, status, status === 'blocked' ? 'Admin banned customer account' : status === 'suspended' ? 'Admin placed customer account on hold' : 'Admin uplifted customer restriction');
      await load();
      if (selectedCustomer?.id === customerId) {
        setSelectedCustomer((current: any) => current ? { ...current, rawStatus: status, status: toTitleStatus(status) } : current);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to update customer status");
    } finally {
      setUpdatingCustomerId(null);
    }
  }

  const statCards = [
    { title: "Total Customers", value: formatNumber(stats.total_customers), description: "All registered accounts.", icon: Users, color: "text-white", bg: "bg-[#111]" },
    { title: "Active Customers", value: formatNumber(stats.active_customers), description: "Recent login or order activity.", icon: UserCheck, color: "text-white", bg: "bg-[#111]" },
    { title: "New Customers", value: formatNumber(stats.new_customers), description: "Added this month.", icon: UserPlus, color: "text-[#ccc]", bg: "bg-[#111]" },
    { title: "Restricted", value: formatNumber(stats.restricted_customers), description: "Banned or on hold.", icon: UserX, color: "text-[#666]", bg: "bg-[#050505]" },
  ];

  const filteredCustomers = customers;

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 pb-12 mt-6">

      {/* Header */}
      <div className="mb-8 px-8">
        <h1 className="text-2xl font-semibold text-white mb-20">Customers Overview</h1>
        {/* <p className="text-[#888] text-sm">
          Manage customer profiles, order activity, account status, and support history.
        </p> */}
      </div>

      {/* Top Section: Stats & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-8 mb-8">

        {/* Left: Stats Grid */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-black border-[3px] border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl border border-white/5 flex items-center justify-center ${stat.bg}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <span className="text-xl font-bold text-white">{stat.value}</span>
                </div>
                <div>
                  <h3 className="text-[#fff] font-medium text-xs mb-1">{stat.title}</h3>
                  <p className="text-[#666] text-[10px] leading-relaxed">{stat.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Chart */}
        <div className="lg:col-span-7 bg-black border-[3px] border-white/5 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-white text-base font-medium">Customer Acquisition</h2>
              <p className="text-[#666] text-xs mt-1">Monthly new vs active customers</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                <span className="text-white">Active</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#333]"></div>
                <span className="text-[#888]">New</span>
              </div>
            </div>
          </div>
          <div className="flex-1 w-full h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ffc8ff" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#666666" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#000000ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#555', fontSize: 10, fontWeight: 500 }} dy={10} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#555', fontSize: 10, fontWeight: 500 }} dx={-10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #222', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#fff', fontWeight: 600 }}
                  labelStyle={{ color: '#888', marginBottom: '4px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="active" stroke="#000000ff" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" activeDot={{ r: 6, fill: "#000000ff", stroke: "#000", strokeWidth: 3 }} />
                <Area type="monotone" dataKey="new" stroke="#000000ff" strokeWidth={3} fillOpacity={1} fill="url(#colorNew)" activeDot={{ r: 6, fill: "#000000ff", stroke: "#000", strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Table Section */}
      <div className="px-8">
        <div className="bg-black border-[3px] border-white/5 rounded-2xl overflow-hidden">
          <div className="p-6 border-b-[3px] border-white/5 flex items-center justify-between">
            <h2 className="text-white text-base font-medium">All Customers</h2>
            <div className="flex gap-4 items-center">
              <div className="relative">
                <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-[#000] border-3 border-white/5 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder:text-[#666] focus:outline-none focus:border-[#fff]/10 w-[200px]"
                />
              </div>
              <button className="text-xs font-semibold text-[#fff] bg-[#000] border-3 border-[#fff]/5 px-4 py-2 rounded-lg hover:bg-[#111]/80 transition-colors shrink-0">
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto min-h-[500px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-[3px] border-white/5 bg-[#050505]">
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Customer</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Phone</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Location</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Orders</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Total Spent</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Status</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Last Order</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider">Joined</th>
                  <th className="p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-[3px] divide-white/5">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#111]/50 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#111] flex items-center justify-center text-white font-bold text-xs">
                          {customer.avatar}
                        </div>
                        <div>
                          <button onClick={() => setSelectedCustomer(customer)} className="text-white font-medium text-sm hover:underline text-left cursor-pointer">
                            {customer.name}
                          </button>
                          <div className="text-[#888] text-[11px]">{customer.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-[#ccc]">
                      <div className="flex items-center gap-2">
                        {customer.phone}
                        {customer.phoneVerified && (
                          <span className="bg-[#00ffc8]/10 text-[#00ffc8] text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wider">OTP</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-xs text-[#ccc]">{customer.location}</td>
                    <td className="p-4 text-xs text-white font-medium">{customer.orders}</td>
                    <td className="p-4 text-xs text-white font-bold">{customer.spent}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-[4px] text-[10px] font-bold tracking-widest uppercase
                        ${customer.status === 'Active' ? 'bg-[#00ffc8]/10 text-[#00ffc8]' :
                          customer.status === 'New' ? 'bg-[#2196f3]/10 text-[#2196f3]' :
                            customer.status === 'Suspended' || customer.status === 'On Hold' ? 'bg-[#ff9800]/10 text-[#ff9800]' :
                              'bg-[#f44336]/10 text-[#f44336]'}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-[#888]">{customer.lastOrder}</td>
                    <td className="p-4 text-xs text-[#888]">{customer.joined}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {customer.rawStatus !== 'blocked' && (
                          <button
                            disabled={updatingCustomerId === customer.id}
                            onClick={() => handleStatusChange(customer.id, 'blocked')}
                            className="text-[#888] hover:text-[#f44336] p-2 rounded-lg hover:bg-[#f44336]/10 transition-colors disabled:opacity-40"
                            title="Ban customer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                        {customer.rawStatus !== 'suspended' && customer.rawStatus !== 'blocked' && (
                          <button
                            disabled={updatingCustomerId === customer.id}
                            onClick={() => handleStatusChange(customer.id, 'suspended')}
                            className="text-[#888] hover:text-[#ff9800] p-2 rounded-lg hover:bg-[#ff9800]/10 transition-colors disabled:opacity-40"
                            title="Hold account"
                          >
                            <PauseCircle className="w-4 h-4" />
                          </button>
                        )}
                        {customer.rawStatus !== 'active' && (
                          <button
                            disabled={updatingCustomerId === customer.id}
                            onClick={() => handleStatusChange(customer.id, 'active')}
                            className="text-[#888] hover:text-[#00ffc8] p-2 rounded-lg hover:bg-[#00ffc8]/10 transition-colors disabled:opacity-40"
                            title="Uplift restriction"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-[#666] text-sm">No customers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t-[3px] border-white/5 flex items-center justify-between bg-[#0a0a0a]">
            <div className="text-[#888] text-xs">
              Showing <span className="text-white font-medium">{(page - 1) * 20 + 1}</span> to <span className="text-white font-medium">{Math.min(page * 20, total)}</span> of <span className="text-white font-medium">{total}</span> customers
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg bg-[#111] border border-white/5 text-[#888] text-xs font-medium hover:text-white hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Previous
              </button>
              <div className="flex items-center gap-1 px-2">
                <button className="w-7 h-7 rounded-lg bg-white/10 text-white text-xs font-bold flex items-center justify-center border border-white/10">{page}</button>
              </div>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page * 20 >= total}
                className="px-3 py-1.5 rounded-lg bg-[#111] border border-white/5 text-[#888] text-xs font-medium hover:text-white hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedCustomer && (
        <CustomerModal
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          onStatusChanged={load}
        />
      )}
    </div>
  );
}
