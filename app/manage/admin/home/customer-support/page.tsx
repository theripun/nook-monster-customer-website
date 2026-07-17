"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  Loader2,
  RefreshCw,
  Search,
  User,
} from "lucide-react";
import {
  getAdminSupportTickets,
  updateAdminSupportTicket,
  type AdminSupportTicket,
} from "@/lib/api/admin-api";

const statusTone: Record<string, string> = {
  OPEN: "bg-rose-950 text-rose-200",
  IN_REVIEW: "bg-orange-950 text-orange-200",
  WAITING_ON_USER: "bg-blue-950 text-blue-200",
  RESOLVED: "bg-emerald-950 text-emerald-200",
  CLOSED: "bg-neutral-800 text-neutral-300",
};

function text(value: unknown, fallback = "-") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function snapshotValue(ticket: AdminSupportTicket, path: string) {
  return path.split(".").reduce<unknown>((cursor, key) => {
    if (!cursor || typeof cursor !== "object") return undefined;
    return (cursor as Record<string, unknown>)[key];
  }, ticket.reporter_snapshot);
}

function reporterName(ticket: AdminSupportTicket) {
  return ticket.reporter_type === "PARTNER"
    ? text(snapshotValue(ticket, "store.name"), text(snapshotValue(ticket, "partner.fullName"), "Partner"))
    : text(snapshotValue(ticket, "buyer.fullName"), "Buyer");
}

export default function CustomerSupportPage() {
  const [tickets, setTickets] = useState<AdminSupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("OPEN");
  const [priority, setPriority] = useState("NORMAL");
  const [response, setResponse] = useState("");

  const fetchTickets = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const result = await getAdminSupportTickets({
        status: statusFilter || undefined,
        q: search.trim() || undefined,
      });
      setTickets(result);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load support tickets");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => void fetchTickets(true), 0);
    return () => window.clearTimeout(timer);
  }, [fetchTickets]);

  const partnerTickets = useMemo(
    () => tickets.filter((ticket) => ticket.reporter_type === "PARTNER"),
    [tickets],
  );
  const buyerTickets = useMemo(
    () => tickets.filter((ticket) => ticket.reporter_type === "BUYER"),
    [tickets],
  );
  const selected = tickets.find((ticket) => ticket.id === selectedId) || null;

  const selectTicket = (ticket: AdminSupportTicket) => {
    setSelectedId(ticket.id);
    setStatus(ticket.status);
    setPriority(ticket.priority);
    setResponse(ticket.admin_response || "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await updateAdminSupportTicket(selected.id, {
        status,
        priority,
        response,
      });
      setTickets((current) =>
        current.map((ticket) => (ticket.id === updated.id ? updated : ticket)),
      );
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update support ticket");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-black p-6 text-white lg:p-8">
      <header className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="mt-2 text-2xl font-semibold">Customer Support</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Partner and buyer support queues with reporter details attached.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-neutral-600" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tickets"
              className="h-11 w-72 border border-white/10 bg-[#080808] pl-10 pr-3 text-sm outline-none focus:border-white/40"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 border border-white/10 bg-[#080808] px-3 text-sm outline-none focus:border-white/40"
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_REVIEW">In review</option>
            <option value="WAITING_ON_USER">Waiting on user</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <button
            onClick={() => void fetchTickets(false)}
            className="h-11 border border-white/10 px-4 hover:border-white/40"
            aria-label="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {error ? (
        <div className="mb-5 flex items-center gap-2 border border-red-900 bg-red-950/30 p-3 text-sm text-red-200">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="flex h-80 items-center justify-center border border-white/10 text-neutral-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading support tickets
        </div>
      ) : (
        <div className="grid min-h-[700px] grid-cols-1 border border-white/10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(400px,0.95fr)]">
          <TicketColumn
            title="Partner Support"
            icon={<Briefcase className="h-4 w-4" />}
            tickets={partnerTickets}
            selectedId={selectedId}
            onSelect={selectTicket}
          />
          <TicketColumn
            title="Buyer Support"
            icon={<User className="h-4 w-4" />}
            tickets={buyerTickets}
            selectedId={selectedId}
            onSelect={selectTicket}
          />
          <section className="border-t border-white/10 bg-[#050505] p-6 xl:border-l xl:border-t-0">
            {!selected ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-neutral-600">
                Select a partner or buyer ticket
                <br />
                to review details and resolve.
              </div>
            ) : (
              <div className="flex h-full flex-col">
                <div>
                  <span className={`px-2.5 py-1 text-[10px] font-black ${statusTone[selected.status] || statusTone.OPEN}`}>
                    {selected.status.replace(/_/g, " ")}
                  </span>
                  <h2 className="mt-4 text-xl font-black">{selected.subject}</h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    {selected.category} · {reporterName(selected)} · {new Date(selected.created_at).toLocaleString()}
                  </p>
                  <div className="mt-5 whitespace-pre-wrap border-l-2 border-rose-900 bg-black p-4 text-sm leading-6 text-neutral-200">
                    {selected.message}
                  </div>
                </div>

                <div className="mt-6 grid gap-3 border border-white/10 bg-black p-4 text-xs text-neutral-400">
                  <Info label="Reporter ID" value={selected.reporter_user_id} />
                  {selected.reporter_type === "PARTNER" ? (
                    <>
                      <Info label="Store" value={text(snapshotValue(selected, "store.name"))} />
                      <Info label="Handle" value={text(snapshotValue(selected, "store.handle"))} />
                      <Info label="Partner phone" value={text(snapshotValue(selected, "partner.phone"))} />
                      <Info label="Partner email" value={text(snapshotValue(selected, "partner.email"))} />
                      <Info label="KYC status" value={text(snapshotValue(selected, "onboarding.status"))} />
                    </>
                  ) : (
                    <>
                      <Info label="Buyer" value={text(snapshotValue(selected, "buyer.fullName"))} />
                      <Info label="Buyer phone" value={text(snapshotValue(selected, "buyer.phone"))} />
                      <Info label="Buyer email" value={text(snapshotValue(selected, "buyer.email"))} />
                      <Info label="Default city" value={text(snapshotValue(selected, "defaultAddress.city"))} />
                    </>
                  )}
                </div>

                <div className="mt-7 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      <span className="mb-2 block text-[10px] font-black uppercase tracking-wider text-neutral-500">Status</span>
                      <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 w-full border border-white/10 bg-black px-3 text-sm outline-none">
                        <option value="OPEN">Open</option>
                        <option value="IN_REVIEW">In review</option>
                        <option value="WAITING_ON_USER">Waiting on user</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </label>
                    <label>
                      <span className="mb-2 block text-[10px] font-black uppercase tracking-wider text-neutral-500">Priority</span>
                      <select value={priority} onChange={(event) => setPriority(event.target.value)} className="h-11 w-full border border-white/10 bg-black px-3 text-sm outline-none">
                        <option value="LOW">Low</option>
                        <option value="NORMAL">Normal</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    <span className="mb-2 block text-[10px] font-black uppercase tracking-wider text-neutral-500">Response visible to customer</span>
                    <textarea value={response} onChange={(event) => setResponse(event.target.value)} rows={7} maxLength={5000} className="w-full resize-none border border-white/10 bg-black p-3 text-sm leading-6 outline-none focus:border-white/40" placeholder="Write an update or resolution..." />
                  </label>
                  <button onClick={save} disabled={saving} className="w-full bg-white py-3 text-sm font-semibold text-black disabled:opacity-50">
                    {saving ? "Saving..." : "Save and send update"}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function TicketColumn({
  title,
  icon,
  tickets,
  selectedId,
  onSelect,
}: {
  title: string;
  icon: React.ReactNode;
  tickets: AdminSupportTicket[];
  selectedId: string | null;
  onSelect: (ticket: AdminSupportTicket) => void;
}) {
  return (
    <section className="border-b border-white/10 xl:border-b-0 xl:border-r">
      <div className="flex h-14 items-center justify-between border-b border-white/10 bg-[#080808] px-5">
        <div className="flex items-center gap-2 text-sm font-black">{icon}{title}</div>
        <span className="bg-white/10 px-2.5 py-1 text-[10px] font-black">{tickets.length}</span>
      </div>
      <div className="max-h-[644px] divide-y divide-white/10 overflow-y-auto">
        {tickets.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-600">No {title.toLowerCase()} tickets</div>
        ) : null}
        {tickets.map((ticket) => (
          <button key={ticket.id} onClick={() => onSelect(ticket)} className={`block w-full p-5 text-left transition-colors ${selectedId === ticket.id ? "bg-white/10" : "hover:bg-white/[0.04]"}`}>
            <div className="flex items-start justify-between gap-3">
              <p className="line-clamp-1 text-sm font-bold">{ticket.subject}</p>
              <span className={`shrink-0 px-2 py-0.5 text-[9px] font-black ${statusTone[ticket.status] || statusTone.OPEN}`}>{ticket.status.replace(/_/g, " ")}</span>
            </div>
            <p className="mt-1 text-[11px] font-bold text-neutral-500">{reporterName(ticket)} · {ticket.category}</p>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-500">{ticket.message}</p>
            <div className="mt-3 flex justify-between text-[10px] font-bold text-neutral-600">
              <span>{ticket.priority}</span>
              <span>{new Date(ticket.created_at).toLocaleString()}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-neutral-600">{label}</span>
      <span className="text-right font-semibold text-neutral-200">{value}</span>
    </div>
  );
}
