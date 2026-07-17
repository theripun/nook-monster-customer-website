"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, MessageCircle, Plus, RefreshCw, Search } from "lucide-react";
import {
  createBuyerSupportTicket,
  getBuyerSupportTickets,
  type BuyerSupportTicket,
} from "@/lib/api/buyer-api";

const TOPICS = [
  "Order issue",
  "Payment issue",
  "Return or refund",
  "Delivery issue",
  "Account issue",
  "General",
];

const statusStyle: Record<string, string> = {
  OPEN: "bg-neutral-100 text-neutral-800",
  IN_REVIEW: "bg-amber-100 text-amber-800",
  WAITING_ON_USER: "bg-blue-100 text-blue-800",
  RESOLVED: "bg-emerald-100 text-emerald-800",
  CLOSED: "bg-neutral-100 text-neutral-500",
};

export default function BuyerSupportPage() {
  const [tickets, setTickets] = useState<BuyerSupportTicket[]>([]);
  const [category, setCategory] = useState(TOPICS[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchTickets = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    const res = await getBuyerSupportTickets();
    if (res?.success) {
      setTickets(res.data || []);
      setError("");
    } else {
      setError(res?.message || "Please sign in to view support tickets");
    }
    if (showLoader) setLoading(false);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void fetchTickets(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((ticket) =>
      [ticket.subject, ticket.message, ticket.category, ticket.status]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [tickets, search]);

  const submit = async () => {
    setSaving(true);
    const res = await createBuyerSupportTicket({
      category,
      subject: subject.trim(),
      message: message.trim(),
      priority: category === "Payment issue" ? "HIGH" : "NORMAL",
      context: { page: "/account/support" },
    });
    if (res?.success) {
      setTickets((current) => [res.data, ...current]);
      setSubject("");
      setMessage("");
      setError("");
    } else {
      setError(res?.message || "Failed to raise support ticket");
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-white px-4 py-10 text-black sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight">Support</h1>
          <p className="mt-2 max-w-xl text-sm text-neutral-500">
            Raise a ticket and track updates from the Nook team.
          </p>
        </header>

        {error ? (
          <div className="flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        ) : null}

        <section className="border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 p-5">
            <h2 className="text-lg font-semibold">Raise ticket</h2>
          </div>
          <div className="grid gap-5 p-5 md:grid-cols-[240px_minmax(0,1fr)]">
            <div className="grid gap-2">
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setCategory(topic)}
                  className={`flex items-center gap-3 border px-4 py-3 text-left text-sm font-semibold ${
                    category === topic
                      ? "border-black bg-black text-white"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  {topic}
                </button>
              ))}
            </div>
            <div className="grid gap-4">
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                maxLength={160}
                placeholder="Subject"
                className="border border-neutral-200 px-4 py-3 text-sm font-medium outline-none focus:border-black"
              />
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={5000}
                rows={6}
                placeholder="Add order IDs, payment reference, issue details, or anything support should know."
                className="resize-none border border-neutral-200 px-4 py-3 text-sm font-medium leading-6 outline-none focus:border-black"
              />
              <button
                onClick={submit}
                disabled={saving || subject.trim().length < 3 || message.trim().length < 10}
                className="inline-flex w-fit items-center gap-2 bg-black px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Raise ticket
              </button>
            </div>
          </div>
        </section>

        <section className="border border-neutral-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">Your tickets</h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search"
                  className="h-10 border border-neutral-200 pl-9 pr-3 text-sm outline-none focus:border-black"
                />
              </div>
              <button onClick={() => void fetchTickets(false)} className="h-10 border border-neutral-200 px-3" aria-label="Refresh">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
          {loading ? (
            <div className="flex h-44 items-center justify-center text-sm text-neutral-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading tickets
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">No support tickets found.</div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {filtered.map((ticket) => (
                <article key={ticket.id} className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 text-[11px] font-bold ${statusStyle[ticket.status] || statusStyle.OPEN}`}>
                      {ticket.status.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs font-medium text-neutral-500">{ticket.category}</span>
                    <span className="text-xs text-neutral-400">{new Date(ticket.created_at).toLocaleString()}</span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{ticket.subject}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{ticket.message}</p>
                  {ticket.admin_response ? (
                    <p className="mt-3 border-l-2 border-emerald-600 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">
                      {ticket.admin_response}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
