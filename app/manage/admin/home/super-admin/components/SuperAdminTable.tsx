"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Check, Search, ShieldCheck, UserPlus, FileSignature, ShieldAlert, AlertCircle, XCircle, Key } from "lucide-react";
import { useRouter } from "next/navigation";
import { getSuperadminUsers, changeUserPassword, registerSuperadmin, registerAdmin, getMe, logoutAll, updateAdminStatus, deleteAdminUser } from "@/lib/api/admin-api";

function formatTimeAgo(dateString: string | null, isActive: boolean) {
  if (isActive) return "Active Now";
  if (!dateString) return "Never";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? 's' : ''} ago`;
}

export default function SuperAdminTable() {
  const [rolesData, setRolesData] = useState<any[]>([]);
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["superadmin", "admin"]);
  const [searchQuery, setSearchQuery] = useState("");

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalMessage, setModalMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  const [addAdminModalOpen, setAddAdminModalOpen] = useState(false);
  const [addAdminRole, setAddAdminRole] = useState<'superadmin' | 'admin'>('admin');
  const [addAdminForm, setAddAdminForm] = useState({
    username: '', password: '', full_name: '', email_id: '', phone_number: '', secret_key: '', profile_picture_url: ''
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState<{ id: string, name: string } | null>(null);

  useEffect(() => {
    fetchUsers();
    getMe().then(data => {
      if (data.success) setCurrentUser(data.user);
    }).catch(console.error);
  }, []);

  const fetchUsers = async () => {
    try {
      setFetchError(null);
      const res = await getSuperadminUsers();
      if (res.success) {
        const users = res.users;
        const superAdmins = users.filter((u: any) => u.role === "superadmin");
        const admins = users.filter((u: any) => u.role === "admin");

        const formatAdmin = (u: any) => ({
          id: u.id,
          name: u.full_name || u.username,
          username: u.username,
          email: u.email_id || 'No email',
          profilePictureUrl: u.profile_picture_url,
          role: u.role === "superadmin" ? "Super Admin" : "Operations Manager",
          lastActive: formatTimeAgo(u.last_login_at, u.status === 'active' || u.is_active),
          rawLastLogin: u.last_login_at,
          status: u.status === 'active' || u.is_active ? "Active" : "Offline",
          permissions: {
            viewSettlements: true,
            approvePayouts: u.role === "superadmin",
            managePartners: true,
            manageAdmins: u.role === "superadmin",
            editProducts: u.role === "superadmin",
            viewAnalytics: true,
            manageCustomers: true,
            configureDiscounts: u.role === "superadmin",
            viewSystemLogs: u.role === "superadmin",
          }
        });

        setRolesData([
          {
            id: "superadmin",
            name: "Super Admins",
            admins: superAdmins.map(formatAdmin),
          },
          {
            id: "admin",
            name: "Operations Managers",
            admins: admins.map(formatAdmin),
          }
        ]);
      }
    } catch (error: any) {
      console.error("Failed to load users", error);
      setFetchError(error.message || "Failed to load users");
    }
  };

  const filteredGroups = rolesData.map(group => {
    const matchedAdmins = group.admins.filter((admin: any) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        admin.name.toLowerCase().includes(q) ||
        admin.email.toLowerCase().includes(q) ||
        admin.role.toLowerCase().includes(q)
      );
    });

    return {
      ...group,
      admins: matchedAdmins,
    };
  }).filter(group => group.admins.length > 0);

  useEffect(() => {
    if (searchQuery) {
      const gIds = filteredGroups.map(g => g.id);
      const rIds = filteredGroups.flatMap(g => g.admins.map((a: any) => a.id));
      setExpandedGroups(gIds);
      setExpandedRows(rIds);
    }
  }, [searchQuery]);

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

  const handlePermissionChange = (groupId: string, adminId: string, permKey: string) => {
    setRolesData(prev => prev.map(group => {
      if (group.id !== groupId) return group;
      return {
        ...group,
        admins: group.admins.map((admin: any) => {
          if (admin.id !== adminId) return admin;
          return {
            ...admin,
            permissions: {
              ...admin.permissions,
              [permKey]: !admin.permissions[permKey as keyof typeof admin.permissions]
            }
          };
        })
      };
    }));
  };

  const openPasswordModal = (adminId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedAdminId(adminId);
    setNewPassword("");
    setModalMessage(null);
    setPasswordModalOpen(true);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminId || !newPassword) return;

    setIsSubmitting(true);
    setModalMessage(null);

    try {
      await changeUserPassword(selectedAdminId, newPassword);
      setModalMessage({ type: 'success', text: 'Password changed successfully.' });

      if (currentUser && currentUser.id === selectedAdminId) {
        setIsLoggingOut(true);
        setTimeout(async () => {
          try { await logoutAll(); } catch (e) { }
          router.push('/manage/admin');
        }, 3500);
      } else {
        setNewPassword("");
        setTimeout(() => {
          setPasswordModalOpen(false);
        }, 2000);
      }
    } catch (err: any) {
      setModalMessage({ type: 'error', text: err.message || 'Failed to change password' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setModalMessage(null);

    try {
      if (addAdminRole === 'superadmin') {
        if (!addAdminForm.secret_key) {
          throw new Error("Secret key is required to register a superadmin.");
        }
        await registerSuperadmin({
          username: addAdminForm.username,
          password: addAdminForm.password,
          full_name: addAdminForm.full_name || undefined,
          email_id: addAdminForm.email_id || undefined,
          phone_number: addAdminForm.phone_number || undefined,
          profile_picture_url: addAdminForm.profile_picture_url || undefined
        }, addAdminForm.secret_key);
      } else {
        await registerAdmin({
          username: addAdminForm.username,
          password: addAdminForm.password,
          full_name: addAdminForm.full_name || undefined,
          email_id: addAdminForm.email_id || undefined,
          phone_number: addAdminForm.phone_number || undefined,
          profile_picture_url: addAdminForm.profile_picture_url || undefined
        });
      }

      setModalMessage({ type: 'success', text: `${addAdminRole === 'superadmin' ? 'Super Admin' : 'Admin'} registered successfully.` });
      setTimeout(() => {
        setAddAdminModalOpen(false);
        setAddAdminForm({ username: '', password: '', full_name: '', email_id: '', phone_number: '', secret_key: '', profile_picture_url: '' });
        fetchUsers();
      }, 2000);
    } catch (err: any) {
      setModalMessage({ type: 'error', text: err.message || 'Failed to register admin' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (adminId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'blocked' : 'active';
    try {
      await updateAdminStatus(adminId, newStatus);
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err.message || 'Failed to update admin status');
    }
  };

  const handleDeleteUser = (adminId: string, adminName: string) => {
    setAdminToDelete({ id: adminId, name: adminName });
    setDeleteModalOpen(true);
    setModalMessage(null);
  };

  const executeDeleteUser = async () => {
    if (!adminToDelete) return;
    setIsSubmitting(true);
    setModalMessage(null);
    try {
      await deleteAdminUser(adminToDelete.id);
      setModalMessage({ type: 'success', text: 'Admin deleted successfully.' });
      setTimeout(() => {
        setDeleteModalOpen(false);
        setAdminToDelete(null);
        fetchUsers();
      }, 1500);
    } catch (err: any) {
      setModalMessage({ type: 'error', text: err.message || 'Failed to delete user' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-[#000] border-[3px] border-[#fff]/5 rounded-2xl overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

        <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/5 relative bg-white/[0.01]">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Search bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" />
              <input
                type="text"
                placeholder="Search admins, roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#000] border-[3px] font-bold border-[#fff]/5 focus:border-teal-900/50 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder:text-[#666] outline-none w-[220px] transition-all"
              />
            </div>

            <button className="flex items-center gap-2 bg-[#000] hover:bg-[#111] border-[3px] border-[#fff]/5 hover:border-white/10 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer">
              <FileSignature className="w-4 h-4" /> Create Policy
            </button>

            <button
              onClick={() => { setAddAdminModalOpen(true); setModalMessage(null); }}
              disabled={!!fetchError}
              className="flex items-center gap-2 bg-[#000] hover:bg-[#000] border-[3px] border-[#fff]/5 hover:border-white/10 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UserPlus className="w-4 h-4" /> Add New Admin
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[#666] text-xs uppercase tracking-wider bg-white/[0.02]">
                <th className="p-4 font-semibold w-12"></th>
                <th className="p-4 font-semibold">Name & Email</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Last Active</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center w-48">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm text-white">
              {fetchError ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <ShieldAlert className="w-12 h-12 mb-4 text-rose-500/80" />
                      <h3 className="text-lg font-bold text-white mb-2">Access Denied</h3>
                      <p className="text-xs text-[#888] max-w-sm mx-auto leading-relaxed">
                        {fetchError}
                      </p>
                      <button onClick={fetchUsers} className="mt-6 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer">
                        Retry
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#666]">
                    {rolesData.length === 0 ? "Loading admins..." : "No admins found for the selected filters."}
                  </td>
                </tr>
              ) : (
                filteredGroups.map((group) => (
                  <React.Fragment key={group.id}>
                    {/* Group Header Row */}
                    <tr className="bg-white/[0.02] border-y border-white/5">
                      <td colSpan={6} className="p-4">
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
                          <span className="text-[#888] text-[10px] font-bold uppercase tracking-wider mr-5">
                            {group.admins.length} Admin{group.admins.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </td>
                    </tr>

                    {expandedGroups.includes(group.id) && group.admins.map((admin: any) => {
                      const isExpanded = expandedRows.includes(admin.id);

                      return (
                        <React.Fragment key={admin.id}>
                          {/* Main Row */}
                          <tr
                            className={`transition-colors cursor-pointer ${isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'}`}
                            onClick={() => toggleRow(admin.id)}
                          >
                            <td className="p-4">
                              {isExpanded ? <ChevronUp className="w-4 h-4 text-[#888]" /> : <ChevronDown className="w-4 h-4 text-[#888]" />}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-xs overflow-hidden shrink-0">
                                  {admin.profilePictureUrl ? (
                                    <img src={admin.profilePictureUrl} alt={admin.name} className="w-full h-full object-cover" />
                                  ) : (
                                    admin.name.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div>
                                  <div className="font-semibold text-white text-sm">
                                    {admin.name}
                                    {admin.username && (
                                      <span className="text-[#fff] text-xs font-semibold ml-2">@{admin.username}</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-[#888] font-semibold mt-0.5">
                                    {admin.email}
                                  </div>
                                  <div className="text-[9px] text-[#666] font-semibold mt-0.5" title="User ID">
                                    ID: {admin.id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="bg-[#fff]/10 px-2 py-1 rounded text-[10px] font-bold uppercase text-white">
                                {admin.role}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="text-[12px] font-medium text-[#ccc]">
                                {admin.lastActive}
                              </div>
                              {admin.rawLastLogin && (
                                <div className="text-[9px] text-[#666] font-medium mt-0.5">
                                  {new Date(admin.rawLastLogin).toLocaleString()}
                                </div>
                              )}
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${admin.status === 'Active' ? 'bg-teal-900 text-white' : 'bg-rose-900 text-white'}`}>
                                {admin.status}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                className="bg-white/10 hover:bg-white/20 text-white rounded-full px-4 py-1.5 text-[10px] font-bold transition-colors cursor-pointer uppercase flex items-center justify-center gap-1.5 w-full whitespace-nowrap"
                                onClick={(e) => openPasswordModal(admin.id, e)}
                              >
                                <Key className="w-3 h-3" /> Change Password
                              </button>
                            </td>
                          </tr>

                          {/* Collapsed Sub-table (Permissions) */}
                          {isExpanded && (
                            <tr className="bg-black border-b border-white/5">
                              <td colSpan={6} className="p-0">
                                <div className="p-6 md:p-8 bg-white/[0.01] border-t border-white/5 shadow-inner">

                                  <div className="flex items-center justify-between mb-6">
                                    <h4 className="text-white text-sm font-bold flex items-center gap-2">
                                      <ShieldCheck className="w-5 h-5 text-[#fff]" />
                                      Access & Policy Settings
                                    </h4>
                                    <button className="bg-teal-950 hover:bg-teal-900 text-white text-[10px] font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer">
                                      Save Access Settings
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {/* Permission Checkbox Cards */}
                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.viewSettlements}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'viewSettlements')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">View Settlements</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to view all partner payouts and settlement histories.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.approvePayouts}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'approvePayouts')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">Approve Payouts</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to lock and approve ready payouts for processing.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.managePartners}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'managePartners')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">Manage Partners</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to onboard, suspend, or update partner details.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.editProducts}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'editProducts')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">Edit Products</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to manage product inventory and modify pricing limits.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.viewAnalytics}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'viewAnalytics')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">View Analytics</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to view internal dashboards and financial reports.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.manageCustomers}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'manageCustomers')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">Manage Customers</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to view and edit customer data and support inquiries.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.configureDiscounts}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'configureDiscounts')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">Configure Discounts</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to create and manage promotional campaigns.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-white/5 bg-[#050505] hover:bg-white/[0.02] transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-[#555] rounded-[4px] checked:bg-teal-900 checked:border-teal-900 transition-all cursor-pointer peer"
                                          checked={admin.permissions.viewSystemLogs}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'viewSystemLogs')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-teal-900 transition-colors">View System Logs</div>
                                        <div className="text-[10px] text-[#888] mt-1 font-medium leading-relaxed">Allow admin to view technical system logs and audit trails.</div>
                                      </div>
                                    </label>

                                    <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-red-500/10 bg-red-500/5 hover:bg-red-500/10 transition-colors cursor-pointer group">
                                      <div className="relative flex items-center justify-center mt-0.5">
                                        <input
                                          type="checkbox"
                                          className="appearance-none w-4 h-4 border-2 border-red-500/50 rounded-[4px] checked:bg-red-500 checked:border-red-500 transition-all cursor-pointer peer"
                                          checked={admin.permissions.manageAdmins}
                                          onChange={() => handlePermissionChange(group.id, admin.id, 'manageAdmins')}
                                        />
                                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" strokeWidth={4} />
                                      </div>
                                      <div>
                                        <div className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">Manage Admins</div>
                                        <div className="text-[10px] text-red-200/60 mt-1 font-medium leading-relaxed">Critical access: Allow admin to assign roles or revoke access to others.</div>
                                      </div>
                                    </label>
                                  </div>

                                  <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-[#fff] text-[10px] font-semibold">
                                      <AlertCircle className="w-4 h-4" /> Policy is immediately enforced on save.
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <button
                                        onClick={() => handleUpdateStatus(admin.id, admin.status)}
                                        className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                                      >
                                        <AlertCircle className="w-4 h-4" /> {admin.status === 'Active' ? 'Block Access' : 'Unblock Access'}
                                      </button>
                                      <button
                                        onClick={() => handleDeleteUser(admin.id, admin.name)}
                                        className="flex items-center gap-2 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                                      >
                                        <XCircle className="w-4 h-4" /> Delete Admin
                                      </button>
                                    </div>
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

      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity">
          <div className="bg-[#050505] border-[3px] border-[#fff]/5 rounded-2xl p-8 w-full max-w-md shadow-2xl relative overflow-hidden">
            {isLoggingOut ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-6 animate-in fade-in zoom-in duration-500">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-[#111] border-t-teal-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Check className="w-8 h-8 text-teal-500 opacity-0 animate-[ping_1.5s_ease-in-out_infinite_alternate]" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-white font-bold text-xl tracking-tight">Security Updated</h3>
                  <p className="text-[#888] text-xs max-w-[200px] leading-relaxed mx-auto">
                    Your password was changed successfully. Logging out all active sessions...
                  </p>
                </div>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold text-white mb-2">Change Password</h3>
                <p className="text-xs text-[#888] mb-6">Enter a new secure password for this administrator. Their current sessions will be immediately revoked.</p>

                {modalMessage && (
                  <div className={`mb-6 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${modalMessage.type === 'success' ? 'bg-teal-900/20 text-teal-400' : 'bg-red-500/20 text-red-400'}`}>
                    <AlertCircle className="w-4 h-4" />
                    {modalMessage.text}
                  </div>
                )}

                <form onSubmit={handleChangePassword}>
                  <div className="flex flex-col gap-2 mb-6">
                    <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">New Password</label>
                    <input
                      type="text"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setPasswordModalOpen(false)}
                      className="px-5 py-2.5 rounded-lg text-xs font-bold text-[#888] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !newPassword}
                      className="px-5 py-2.5 rounded-lg text-xs font-bold bg-white text-black hover:bg-[#eee] transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                    >
                      {isSubmitting ? 'Saving...' : 'Save Password'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {addAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
          <div className="bg-[#050505] border-[3px] border-[#fff]/5 rounded-2xl p-8 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-2">Add New Administrator</h3>
            <p className="text-xs text-[#888] mb-6">Register a new Admin or Superadmin to the platform.</p>

            {modalMessage && (
              <div className={`mb-6 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${modalMessage.type === 'success' ? 'bg-teal-900/20 text-teal-400' : 'bg-red-500/20 text-red-400'}`}>
                <AlertCircle className="w-4 h-4" />
                {modalMessage.text}
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Role</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={addAdminRole === 'admin'}
                      onChange={() => setAddAdminRole('admin')}
                      className="accent-teal-500"
                    />
                    <span className="text-sm font-semibold text-white">Operations Manager (Admin)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value="superadmin"
                      checked={addAdminRole === 'superadmin'}
                      onChange={() => setAddAdminRole('superadmin')}
                      className="accent-teal-500"
                    />
                    <span className="text-sm font-semibold text-white">Super Admin</span>
                  </label>
                </div>
              </div>

              {addAdminRole === 'superadmin' && (
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Superadmin Secret Key</label>
                  <input
                    type="password"
                    placeholder="Enter the registration secret"
                    value={addAdminForm.secret_key}
                    onChange={(e) => setAddAdminForm({ ...addAdminForm, secret_key: e.target.value })}
                    className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Username</label>
                  <input
                    type="text"
                    placeholder="Username"
                    value={addAdminForm.username}
                    onChange={(e) => setAddAdminForm({ ...addAdminForm, username: e.target.value })}
                    className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Password</label>
                  <input
                    type="password"
                    placeholder="Password"
                    value={addAdminForm.password}
                    onChange={(e) => setAddAdminForm({ ...addAdminForm, password: e.target.value })}
                    className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={addAdminForm.full_name}
                  onChange={(e) => setAddAdminForm({ ...addAdminForm, full_name: e.target.value })}
                  className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Profile Picture URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/pic.jpg (Optional)"
                  value={addAdminForm.profile_picture_url}
                  onChange={(e) => setAddAdminForm({ ...addAdminForm, profile_picture_url: e.target.value })}
                  className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    placeholder="Email"
                    value={addAdminForm.email_id}
                    onChange={(e) => setAddAdminForm({ ...addAdminForm, email_id: e.target.value })}
                    className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+1234567890"
                    value={addAdminForm.phone_number}
                    onChange={(e) => setAddAdminForm({ ...addAdminForm, phone_number: e.target.value })}
                    className="bg-[#000] border-[3px] font-bold border-[#fff]/5 rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#555] outline-none focus:border-teal-900/50 transition-colors w-full"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAddAdminModalOpen(false)}
                  className="px-5 py-2.5 rounded-lg text-xs font-bold text-[#888] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-lg text-xs font-bold bg-white text-black hover:bg-[#eee] transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? 'Registering...' : 'Register Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteModalOpen && adminToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity">
          <div className="bg-[#050505] border-[3px] border-[#fff]/5 rounded-2xl p-8 w-full max-w-md shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/10 border-2 border-rose-500/20 mb-6 mx-auto">
              <ShieldAlert className="w-8 h-8 text-rose-500" />
            </div>

            <h3 className="text-white font-bold text-xl text-center mb-2">Delete Admin</h3>
            <p className="text-[#888] text-sm text-center mb-6">
              Are you sure you want to permanently delete <strong className="text-white">{adminToDelete.name}</strong>? This action cannot be undone.
            </p>

            {modalMessage && (
              <div className={`mb-6 p-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2 ${modalMessage.type === 'success'
                ? 'bg-teal-500/10 border-teal-500/20 text-teal-400'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}>
                {modalMessage.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                {modalMessage.text}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setAdminToDelete(null);
                  setModalMessage(null);
                }}
                className="px-5 py-2.5 rounded-lg text-xs font-bold text-[#888] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteUser}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-rose-950 text-white hover:bg-rose-900 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
