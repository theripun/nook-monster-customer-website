"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Package, Download, CheckCircle2, Clock, Landmark, FileText, Upload, User, History, Search, Calendar } from "lucide-react";

const HISTORY_GROUPS = [
  {
    id: "hg1",
    name: "May 08, 2024",
    records: [
      {
        id: "HIS-1",
        date: "May 08, 2024, 10:30 AM",
        partner: {
          name: "Tech Haven",
          bank: "Chase Bank (*4412)",
        },
        ordersCompleted: 124,
        totalOrders: 130,
        grossSales: "$52,500.00",
        deductions: "-$5,250.00",
        refunds: "-$450.00",
        netPayout: "$46,800.00",
        processedBy: "Ripun Basumatary",
        status: "Completed",
        proof: "receipt_PTN001_wk1.pdf",
        orders: [
          { id: "ORD-8921", date: "May 05, 10:30 AM", product: "Sony PlayStation 5", status: "Cleared", gross: "$499.00", commRate: "10%", commission: "-$49.90", otherFees: "-$5.00", net: "$444.10" },
          { id: "ORD-8922", date: "May 04, 04:15 PM", product: "MacBook Pro M3", status: "Cleared", gross: "$1,999.00", commRate: "8%", commission: "-$159.92", otherFees: "-$15.00", net: "$1,824.08" },
        ]
      },
      {
        id: "HIS-2",
        date: "May 08, 2024, 11:15 AM",
        partner: {
          name: "Game Central",
          bank: "Bank of America (*8821)",
        },
        ordersCompleted: 85,
        totalOrders: 92,
        grossSales: "$18,900.00",
        deductions: "-$1,890.00",
        refunds: "-$1,100.00",
        netPayout: "$15,910.00",
        processedBy: "Ripun Basumatary",
        status: "Completed",
        proof: null,
        orders: [
          { id: "ORD-7711", date: "May 06, 02:10 PM", product: "Nintendo Switch OLED", status: "Cleared", gross: "$349.00", commRate: "10%", commission: "-$34.90", otherFees: "-$4.00", net: "$310.10" },
        ]
      }
    ]
  },
  {
    id: "hg2",
    name: "May 01, 2024",
    records: [
      {
        id: "HIS-3",
        date: "May 01, 2024, 04:45 PM",
        partner: {
          name: "Audio Pro",
          bank: "Wells Fargo (*1129)",
        },
        ordersCompleted: 210,
        totalOrders: 215,
        grossSales: "$32,400.00",
        deductions: "-$4,860.00",
        refunds: "$0.00",
        netPayout: "$27,540.00",
        processedBy: "Ripun Basumatary",
        status: "Completed",
        proof: "receipt_PTN003_wk4.pdf",
        orders: [
          { id: "ORD-5531", date: "Apr 30, 08:30 AM", product: "Bose QuietComfort", status: "Cleared", gross: "$329.00", commRate: "15%", commission: "-$49.35", otherFees: "-$3.00", net: "$276.65" },
        ]
      }
    ]
  }
];

export default function LedgerHistoryTable() {
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const filteredGroups = HISTORY_GROUPS.map(group => {
    // Determine if date matches
    let dateMatches = true;
    if (dateFilter) {
      // Create date object from 'yyyy-mm-dd' taking timezone into account carefully, or just simple substring match.
      // Easiest is to format dateFilter to "MMM DD, YYYY" string matching our mock data format
      const d = new Date(dateFilter + "T00:00:00");
      const formattedDateFilter = d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

      // Allow match if group name matches, or we just bypass group name and check records
      dateMatches = group.name === formattedDateFilter;
    }

    const matchedRecords = group.records.filter(record => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        record.partner.name.toLowerCase().includes(q) ||
        record.partner.bank.toLowerCase().includes(q) ||
        record.id.toLowerCase().includes(q) ||
        record.date.toLowerCase().includes(q)
      );
    });

    return {
      ...group,
      records: matchedRecords,
      isDateMatch: dateMatches
    };
  }).filter(group => (dateFilter ? group.isDateMatch && group.records.length > 0 : group.records.length > 0));

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev =>
      prev.includes(groupId) ? prev.filter(id => id !== groupId) : [...prev, groupId]
    );
  };

  const toggleRow = (id: string) => {
    setExpandedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (searchQuery || dateFilter) {
      const gIds = filteredGroups.map(g => g.id);
      const rIds = filteredGroups.flatMap(g => g.records.map(r => r.id));
      setExpandedGroups(gIds);
      setExpandedRows(rIds);
    } else {
      setExpandedGroups([]);
      setExpandedRows([]);
    }
  }, [searchQuery, dateFilter]);

  return (
    <div className="bg-[#000] border-[3px] border-[#fff]/5 rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

      <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-end gap-4 border-b border-white/5 relative bg-white/[0.01]">
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" />
            <input
              type="text"
              placeholder="Search partners, dates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#000] border-[3px] font-bold border-[#fff]/5 focus:border-[#009474]/50 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder:text-[#666] outline-none w-[220px] transition-all"
            />
          </div>

          {/* Calendar Input */}
          <div className="relative">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-[#000] font-bold border-[3px] border-[#fff]/5 uppercase focus:border-[#009474]/50 rounded-lg px-3 py-2 text-xs text-white outline-none h-9 w-[150px] transition-all cursor-pointer [color-scheme:dark]"
            />
          </div>

          <button className="flex items-center gap-2 bg-[#000] hover:bg-[#000] border-[3px] border-[#fff]/5 hover:border-white/10 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer">
            <Download className="w-4 h-4" /> Export All Records
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-[#666] text-xs uppercase tracking-wider bg-white/[0.02]">
              <th className="p-4 font-semibold w-12"></th>
              <th className="p-4 font-semibold">Date & Time</th>
              <th className="p-4 font-semibold">Partner & Bank</th>
              <th className="p-4 font-semibold">Orders Cleared</th>
              <th className="p-4 font-semibold text-right">Gross Sales</th>
              <th className="p-4 font-semibold text-right">Net Payout</th>
              <th className="p-4 font-semibold text-right">Processed By</th>
              <th className="p-4 font-semibold text-center w-36">Proof</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm text-white">
            {filteredGroups.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-[#666]">
                  No history records found for the selected filters.
                </td>
              </tr>
            ) : (
              filteredGroups.map((group) => (
                <React.Fragment key={group.id}>
                  {/* Group Header Row */}
                  <tr className="bg-white/[0.02] border-y border-white/5">
                    <td colSpan={8} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => toggleGroup(group.id)}
                            className="text-[#888] hover:text-white transition-colors cursor-pointer"
                          >
                            {expandedGroups.includes(group.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <span
                            className="bg-white/10 text-white text-[10px] uppercase font-bold px-2 py-1 rounded cursor-pointer hover:bg-white/20 transition-colors"
                            onClick={() => toggleGroup(group.id)}
                          >
                            {group.name}
                          </span>
                        </div>
                        <button className="flex items-center gap-1.5 mr-5 text-[#fff] hover:text-white/80 transition-colors text-[10px] font-bold uppercase tracking-wider">
                          <Download className="w-3.5 h-3.5" /> Export Group
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedGroups.includes(group.id) && group.records.map((record) => {
                    const isExpanded = expandedRows.includes(record.id);

                    return (
                      <React.Fragment key={record.id}>
                        {/* Main Row */}
                        <tr
                          className={`transition-colors cursor-pointer ${isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'}`}
                          onClick={() => toggleRow(record.id)}
                        >
                          <td className="p-4">
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-[#888]" /> : <ChevronDown className="w-4 h-4 text-[#888]" />}
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-white">{record.date.split(',')[0]}</div>
                            <div className="text-[10px] text-[#888] mt-0.5">{record.date.split(',')[1]?.trim() + ", " + record.date.split(',')[2]?.trim()}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div>
                                <div className="font-semibold text-white text-sm">{record.partner.name}</div>
                                <div className="text-[10px] text-[#888] font-semibold mt-1 flex items-center gap-1">
                                  {record.partner.bank}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-[14px] font-medium text-white">
                              {record.ordersCompleted}
                            </div>
                          </td>
                          <td className="p-4 text-right font-semibold text-white">{record.grossSales}</td>
                          <td className="p-4 text-right">
                            <span className="text-[#fff] font-bold text-base">
                              {record.netPayout}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <User className="w-3.5 h-3.5 text-[#555]" />
                              <span className="text-[#aaa] font-medium text-xs">{record.processedBy}</span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              className="bg-teal-950 hover:bg-teal-900 text-teal-400 border border-teal-900/50 rounded-full px-4 py-1.5 text-[10px] font-bold transition-colors cursor-pointer uppercase flex items-center justify-center gap-1.5 w-full"
                              onClick={(e) => e.stopPropagation()}
                            >
                              View Proof
                            </button>
                          </td>
                        </tr>

                        {/* Collapsed Sub-table */}
                        {isExpanded && (
                          <tr className="bg-black border-b border-white/5">
                            <td colSpan={8} className="p-0">
                              <div className="p-6 bg-white/[0.01] border-t border-white/5 shadow-inner">



                                {/* <h4 className="text-[#888] text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Package className="w-4 h-4" />
                                Order-Level Details
                              </h4> */}
                                <div className="border-3 border-white/5 rounded-xl overflow-hidden bg-[#050505]">
                                  <table className="w-full text-left">
                                    <thead>
                                      <tr className="border-b border-white/5 text-[#555] text-[10px] uppercase tracking-wider bg-black">
                                        <th className="p-3 font-semibold">Order ID & Date</th>
                                        <th className="p-3 font-semibold">Product</th>
                                        <th className="p-3 font-semibold">Status</th>
                                        <th className="p-3 font-semibold text-right">Gross Amount</th>
                                        <th className="p-3 font-semibold text-right">Commission Rate</th>
                                        <th className="p-3 font-semibold text-right">Comm. Deducted</th>
                                        <th className="p-3 font-semibold text-right">Gateway Fees</th>
                                        <th className="p-3 font-semibold text-right text-white">Net Earnings</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-xs text-[#aaa]">
                                      {record.orders.map((order) => (
                                        <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                                          <td className="p-3">
                                            <div className="font-bold text-white">{order.id}</div>
                                            <div className="text-[10px] font-medium text-[#666] mt-0.5">{order.date}</div>
                                          </td>
                                          <td className="p-3 text-white">{order.product}</td>
                                          <td className="p-3">
                                            <span className={`px-2 py-1.5 rounded-full text-[9px] font-bold bg-teal-950 text-[#fff]`}>
                                              {order.status}
                                            </span>
                                          </td>
                                          <td className="p-3 text-right font-bold text-white">{order.gross}</td>
                                          <td className="p-3 text-right font-bold text-[#fff]">{order.commRate}</td>
                                          <td className="p-3 text-right text-white font-bold">{order.commission}</td>
                                          <td className="p-3 text-right text-white font-bold">{order.otherFees}</td>
                                          <td className="p-3 text-[14px] text-right font-bold text-[#009474]">{order.net}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              )))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
