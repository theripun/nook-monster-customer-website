"use client";

import React, { useState } from "react";
import { Search, Mail, Phone, MessageSquareQuote, ShieldCheck, User } from "lucide-react";

const TEAM_MEMBERS = [
  {
    id: 1,
    name: "Alex Sterling",
    role: "CEO & Founder",
    email: "alex.sterling@nook.monster",
    phone: "+1 (555) 019-8234",
    message: "Always focus on the player experience first. If the game isn't fun, the analytics don't matter.",
    avatarBg: "bg-white",
    avatarIcon: "text-black"
  },
  {
    id: 2,
    name: "Samira Jones",
    role: "Lead Engineer",
    email: "samira.jones@nook.monster",
    phone: "+1 (555) 234-9011",
    message: "Please submit all infrastructure requests through the Jira portal by 3PM EST.",
    avatarBg: "bg-white",
    avatarIcon: "text-black"
  },
  {
    id: 3,
    name: "David Chen",
    role: "Head of Support",
    email: "david.chen@nook.monster",
    phone: "+1 (555) 883-2009",
    message: "Support SLAs are currently at 2 hours. Escalate VIP tickets directly to me.",
    avatarBg: "bg-white",
    avatarIcon: "text-black"
  },
  {
    id: 4,
    name: "Elena Rodriguez",
    role: "Game Economy Designer",
    email: "elena.rodriguez@nook.monster",
    phone: "+1 (555) 442-1992",
    message: "Looking for feedback on the new reward multipliers. Check the staging environment.",
    avatarBg: "bg-white",
    avatarIcon: "text-black"
  },
  {
    id: 5,
    name: "Marcus Wright",
    role: "Operations Manager",
    email: "marcus.wright@nook.monster",
    phone: "+1 (555) 991-0304",
    message: "Office is closed this Friday for the public holiday. Server maintenance scheduled for Sunday.",
    avatarBg: "bg-white",
    avatarIcon: "text-black"
  }
];

export default function PhoneBookList() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMembers = TEAM_MEMBERS.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-[#888]" />
        </div>
        <input
          type="text"
          placeholder="Search team members by name, role, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-black border-[3px] border-white/5 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-white/10 transition-colors placeholder:text-[#555]"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="bg-black border-[3px] border-white/5 rounded-3xl p-6 flex flex-col gap-6 hover:bg-[#050505] hover:border-white/10 transition-all duration-300"
          >
            {/* Header */}
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${member.avatarBg}`}>
                {member.id === 1 ? (
                  <ShieldCheck className={`w-7 h-7 ${member.avatarIcon}`} />
                ) : (
                  <User className={`w-7 h-7 ${member.avatarIcon}`} />
                )}
              </div>
              <div className="flex flex-col">
                <h3 className="text-white font-semibold text-lg">{member.name}</h3>
                <span className="text-[#888] text-sm font-medium">{member.role}</span>
              </div>
            </div>

            {/* Contact Info */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5">
                <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#aaa]" />
                </div>
                <a href={`mailto:${member.email}`} className="text-[#ddd] text-sm hover:text-white truncate">
                  {member.email}
                </a>
              </div>
              <div className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5">
                <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#aaa]" />
                </div>
                <a href={`tel:${member.phone}`} className="text-[#ddd] text-sm hover:text-white">
                  {member.phone}
                </a>
              </div>
            </div>


          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="w-full py-20 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#111] flex items-center justify-center mb-4">
            <Search className="w-8 h-8 text-[#444]" />
          </div>
          <h3 className="text-white text-lg font-medium mb-1">No team members found</h3>
          <p className="text-[#666]">Try adjusting your search terms.</p>
        </div>
      )}
    </div>
  );
}
