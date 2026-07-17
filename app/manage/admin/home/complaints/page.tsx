"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, RefreshCw, Search, Store, User } from "lucide-react";
import { ADMIN_COMPLAINT_EVENTS_URL, getAdminComplaints, updateAdminComplaint } from "@/lib/api/admin-api";

type ComplaintRow = {
  complaint: {
    id: string;
    complainant_type: "PARTNER" | "BUYER";
    subject: string;
    message: string;
    status: string;
    admin_response?: string | null;
    created_at: string;
  };
  orderNumber: string;
  storeOrderNumber: string;
  partnerName?: string | null;
  storeName?: string | null;
};

const statusTone: Record<string, string> = {
  OPEN: "bg-rose-950 text-rose-200",
  IN_REVIEW: "bg-orange-950 text-orange-200",
  RESOLVED: "bg-emerald-950 text-emerald-200",
  CLOSED: "bg-neutral-800 text-neutral-300",
};

export default function AdminComplaintsPage() {
  const [rows, setRows] = useState<ComplaintRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("OPEN");
  const [response, setResponse] = useState("");

  const fetchComplaints = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const result = await getAdminComplaints();
      setRows(result.data || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load complaints");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchComplaints(true);
    const events = new EventSource(ADMIN_COMPLAINT_EVENTS_URL, { withCredentials: true });
    const refresh = () => void fetchComplaints(false);
    events.addEventListener("complaint.created", refresh);
    events.addEventListener("complaint.updated", refresh);
    const fallback = window.setInterval(() => {
      if (document.visibilityState === "visible") void fetchComplaints(false);
    }, 15000);
    return () => {
      events.close();
      window.clearInterval(fallback);
    };
  }, [fetchComplaints]);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return rows;
    return rows.filter((row) => [
      row.complaint.subject,
      row.complaint.message,
      row.orderNumber,
      row.storeOrderNumber,
      row.partnerName,
      row.storeName,
    ].filter(Boolean).join(" ").toLowerCase().includes(value));
  }, [rows, search]);

  const partnerComplaints = filtered.filter((row) => row.complaint.complainant_type === "PARTNER");
  const buyerComplaints = filtered.filter((row) => row.complaint.complainant_type === "BUYER");
  const selected = rows.find((row) => row.complaint.id === selectedId) || null;

  const selectComplaint = (row: ComplaintRow) => {
    setSelectedId(row.complaint.id);
    setStatus(row.complaint.status);
    setResponse(row.complaint.admin_response || "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateAdminComplaint(selected.complaint.id, status, response);
      await fetchComplaints(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save complaint");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-black p-6 text-white lg:p-8">
      <header className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="mt-2 text-2xl font-semibold">Complaints</h1>
          <p className="mt-2 text-sm text-neutral-500">Partner and buyer cases update in real time.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-neutral-600" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search complaints" className="h-11 w-72 border border-white/10 bg-[#080808] pl-10 pr-3 text-sm outline-none focus:border-white/40" />
          </div>
          <button onClick={() => fetchComplaints(false)} className="h-11 border border-white/10 px-4 hover:border-white/40" aria-label="Refresh"><RefreshCw className="h-4 w-4" /></button>
        </div>
      </header>

      {error && <div className="mb-5 border border-red-900 bg-red-950/30 p-3 text-sm text-red-200">{error}</div>}
      {loading ? (
        <div className="flex h-80 items-center justify-center border border-white/10 text-neutral-500"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading complaints</div>
      ) : (
        <div className="grid min-h-[650px] grid-cols-1 border border-white/10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(360px,0.9fr)]">
          <ComplaintColumn title="Partner" icon={<Store className="h-4 w-4" />} rows={partnerComplaints} selectedId={selectedId} onSelect={selectComplaint} />
          <ComplaintColumn title="Buyer" icon={<User className="h-4 w-4" />} rows={buyerComplaints} selectedId={selectedId} onSelect={selectComplaint} />
          <section className="border-t border-white/10 bg-[#050505] p-6 xl:border-l xl:border-t-0">
            {!selected ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-neutral-600">Select a partner or buyer complaint<br />to review the full conversation.</div>
            ) : (
              <div className="flex h-full flex-col">
                <div>
                  <span className={`px-2.5 py-1 text-[10px] font-black ${statusTone[selected.complaint.status] || statusTone.OPEN}`}>{selected.complaint.status.replace(/_/g, " ")}</span>
                  <h2 className="mt-4 text-xl font-black">{selected.complaint.subject}</h2>
                  <p className="mt-1 text-xs text-neutral-500">{selected.storeOrderNumber} · {selected.orderNumber}</p>
                  <div className="mt-5 border-l-2 border-rose-900 bg-black p-4 text-sm leading-6 text-neutral-200 whitespace-pre-wrap">{selected.complaint.message}</div>
                </div>
                <div className="mt-7 space-y-4">
                  <div>
                    <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-neutral-500">Status</label>
                    <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 w-full border border-white/10 bg-black px-3 text-sm outline-none">
                      <option value="OPEN">Open</option><option value="IN_REVIEW">In review</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Closed</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-neutral-500">Response visible to complainant</label>
                    <textarea value={response} onChange={(event) => setResponse(event.target.value)} rows={7} maxLength={5000} className="w-full resize-none border border-white/10 bg-black p-3 text-sm leading-6 outline-none focus:border-white/40" placeholder="Write an update or resolution..." />
                  </div>
                  <button onClick={save} disabled={saving} className="w-full bg-white py-3 text-sm font-semibold text-black disabled:opacity-50">{saving ? "Saving..." : "Save and send update"}</button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function ComplaintColumn({ title, icon, rows, selectedId, onSelect }: { title: string; icon: React.ReactNode; rows: ComplaintRow[]; selectedId: string | null; onSelect: (row: ComplaintRow) => void }) {
  return (
    <section className="border-b border-white/10 xl:border-b-0 xl:border-r">
      <div className="flex h-14 items-center justify-between border-b border-white/10 bg-[#080808] px-5">
        <div className="flex items-center gap-2 text-sm font-black">{icon}{title}</div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-black">{rows.length}</span>
      </div>
      <div className="max-h-[594px] divide-y divide-white/10 overflow-y-auto">
        {rows.length === 0 && <div className="p-10 text-center text-sm text-neutral-600">No {title.toLowerCase()} complaints</div>}
        {rows.map((row) => (
          <button key={row.complaint.id} onClick={() => onSelect(row)} className={`block w-full p-5 text-left transition-colors ${selectedId === row.complaint.id ? "bg-white/10" : "hover:bg-white/[0.04]"}`}>
            <div className="flex items-start justify-between gap-3">
              <p className="line-clamp-1 text-sm font-bold">{row.complaint.subject}</p>
              <span className={`shrink-0 px-2 py-0.5 text-[9px] font-black ${statusTone[row.complaint.status] || statusTone.OPEN}`}>{row.complaint.status.replace(/_/g, " ")}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-500">{row.complaint.message}</p>
            <div className="mt-3 flex justify-between text-[10px] font-bold text-neutral-600"><span>{row.storeOrderNumber}</span><span>{new Date(row.complaint.created_at).toLocaleString()}</span></div>
          </button>
        ))}
      </div>
    </section>
  );
}
