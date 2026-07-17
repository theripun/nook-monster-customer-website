"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getPartnerFinanceHolds,
  getPartnerFinanceItems,
  getPartnerFinanceOverview,
  requestPartnerEarlyClearance,
  type PartnerFinanceHold,
  type PartnerFinanceItem,
  type PartnerFinanceOverview,
} from "@/lib/api/partner-finance-api";
import { formatMinorMoney } from "@/lib/money";

const STATUSES = [
  { key: "", label: "All" },
  { key: "PENDING_CLEARANCE", label: "Pending" },
  { key: "ELIGIBLE", label: "Eligible" },
  { key: "HELD", label: "On hold" },
  { key: "REVERSED", label: "Reversed" },
];

function statusLabel(status: string) {
  if (status === "PENDING_CLEARANCE") return "Pending clearance";
  if (status === "ELIGIBLE") return "Eligible payout";
  if (status === "HELD") return "On hold";
  if (status === "REVERSED") return "Reversed";
  if (status === "RECOVERABLE") return "Recoverable";
  return "Not earned";
}

function formatDateTime(value: string | null) {
  if (!value) return "Date pending";
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function clearanceRemaining(value: string | null) {
  if (!value) return "Clearance date pending";
  const ms = new Date(value).getTime() - Date.now();
  if (Number.isNaN(ms)) return "Clearance date pending";
  if (ms <= 0) return "Ready for auto-clearance";
  const minutes = Math.ceil(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes % 60}m left`;
  return `${minutes}m left`;
}

function signedMoney(amountMinor: string, currency: string) {
  if (amountMinor === "0") {
    return formatMinorMoney({ amountMinor, currency });
  }
  return formatMinorMoney({ amountMinor: `-${amountMinor}`, currency });
}

function StateCard({
  title,
  value,
  caption,
}: {
  title: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm">
      <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.16em] text-neutral-500">
        {title}
      </p>
      <p className="mt-1.5 text-xl font-black leading-none text-neutral-950">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-neutral-500">{caption}</p>
    </div>
  );
}

function EarlyClearanceModal({
  item,
  isSubmitting,
  onClose,
  onSubmit,
}: {
  item: PartnerFinanceItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("Requesting faster payout clearance");
  const canSubmit = !isSubmitting && reason.trim().length >= 6;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close early payout request"
      />
      <div className="relative w-full max-w-xl border border-neutral-200 bg-white p-6 text-neutral-950 shadow-2xl">
        <h3 className="text-xl font-black">Request get paid early</h3>
        <p className="mt-2 text-sm font-semibold text-neutral-500">
          {item.storeOrderNumber} • {item.product.name}
        </p>
        <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          This asks admin to clear the payout before the return window ends.
          Admin may approve it with an early clearance fee.
        </p>
        <label className="mt-5 block">
          <span className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            Request reason
          </span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={5}
            className="mt-2 w-full resize-none rounded-none border border-neutral-300 bg-white p-3 text-sm font-bold outline-none focus:border-neutral-950"
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-none border border-neutral-300 bg-white px-5 py-3 text-xs font-black text-neutral-950 hover:bg-neutral-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onSubmit(reason.trim())}
            className="cursor-pointer rounded-none border border-neutral-950 bg-neutral-950 px-5 py-3 text-xs font-black text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Requesting" : "Send request"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DisabledState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
      <p className="text-sm font-bold uppercase tracking-[0.2em]">
        Finance unavailable
      </p>
      <h2 className="mt-3 text-2xl font-black">Partner finance is disabled</h2>
      <p className="mt-2 max-w-2xl text-sm">{message}</p>
    </div>
  );
}

export default function PartnerFinancePage() {
  const [overview, setOverview] = useState<PartnerFinanceOverview | null>(null);
  const [items, setItems] = useState<PartnerFinanceItem[]>([]);
  const [holds, setHolds] = useState<PartnerFinanceHold[]>([]);
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [requestingEarlyId, setRequestingEarlyId] = useState<string | null>(
    null,
  );
  const [earlyClearanceItem, setEarlyClearanceItem] =
    useState<PartnerFinanceItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [disabledMessage, setDisabledMessage] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const loadFinance = useCallback(
    async (refresh = false) => {
      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const [overviewData, itemData, holdData] = await Promise.all([
          getPartnerFinanceOverview("30d"),
          getPartnerFinanceItems({ status: status || undefined, limit: 20 }),
          getPartnerFinanceHolds(),
        ]);
        setOverview(overviewData);
        setItems(itemData.items);
        setHolds(holdData.holds);
        setDisabledMessage(null);
        setLastUpdatedAt(new Date().toISOString());
      } catch (err) {
        const code =
          err instanceof Error
            ? (err as Error & { code?: string }).code
            : undefined;
        const message =
          err instanceof Error ? err.message : "Failed to load finance data";
        if (code === "PARTNER_FINANCE_DISABLED") {
          setDisabledMessage(message);
          setOverview(null);
          setItems([]);
          setHolds([]);
        } else {
          setError(message);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [status],
  );

  useEffect(() => {
    void Promise.resolve().then(() => loadFinance(false));
  }, [loadFinance]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadFinance(true);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [loadFinance]);

  const currency = overview?.currency || "INR";
  const summary = overview?.summary;
  const hasNoEarnings =
    !isLoading && !disabledMessage && !error && items.length === 0;
  const hasApprovedAwaitingRefund = useMemo(
    () =>
      holds.some(
        (hold) =>
          hold.expectedNextAction.state === "AWAITING_REFUND_COMPLETION",
      ),
    [holds],
  );

  const requestEarlyClearance = async (
    item: PartnerFinanceItem,
    reason: string,
  ) => {
    setRequestingEarlyId(item.financialId);
    setError(null);
    try {
      await requestPartnerEarlyClearance(item.financialId, reason);
      setEarlyClearanceItem(null);
      await loadFinance(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to request early clearance",
      );
    } finally {
      setRequestingEarlyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-50 p-4 text-neutral-950">
      {earlyClearanceItem ? (
        <EarlyClearanceModal
          item={earlyClearanceItem}
          isSubmitting={requestingEarlyId === earlyClearanceItem.financialId}
          onClose={() => setEarlyClearanceItem(null)}
          onSubmit={(reason) =>
            void requestEarlyClearance(earlyClearanceItem, reason)
          }
        />
      ) : null}
      <section className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-neutral-950 p-4 text-white md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-300">
              Partner Finance
            </p>
            <h1 className="mt-2 text-2xl font-black">Finance & Payouts</h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-neutral-300">
              Ledger-backed earnings, pending clearance, eligible funds, and
              return holds. Refund reversal and payouts are not active in this
              stage.
            </p>
          </div>
          <button
            type="button"
            disabled
            className="rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold text-white/70"
            title="Instant withdrawals are not currently available."
          >
            Withdraw Now disabled
          </button>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-3 text-xs text-neutral-600">
          Instant withdrawals are not currently available. Eligible earnings
          will be processed through scheduled settlements.
        </div>

        {disabledMessage ? <DisabledState message={disabledMessage} /> : null}

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-950">
            <p className="font-bold">Could not load finance data</p>
            <p className="mt-1 text-sm">{error}</p>
            <button
              type="button"
              onClick={() => void loadFinance(false)}
              className="mt-4 rounded-xl bg-red-950 px-4 py-2 text-sm font-bold text-white"
            >
              Retry
            </button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-2xl bg-neutral-200"
              />
            ))}
          </div>
        ) : null}

        {!isLoading && summary ? (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-9">
            <StateCard
              title="Gross income"
              value={formatMinorMoney({
                amountMinor: summary.totalIncomeMinor,
                currency,
              })}
              caption="Delivered order value before commission, tax, and fees."
            />
            <StateCard
              title="Earned after deductions"
              value={formatMinorMoney({
                amountMinor: summary.totalNetEarningMinor,
                currency,
              })}
              caption="Total delivered earnings after platform deductions."
            />
            <StateCard
              title="Pending clearance"
              value={formatMinorMoney({
                amountMinor: summary.pendingClearanceMinor,
                currency,
              })}
              caption="Waiting for return window expiry."
            />
            <StateCard
              title="Eligible payout"
              value={formatMinorMoney({
                amountMinor: summary.eligiblePayoutMinor,
                currency,
              })}
              caption="Not reserved, held, or paid."
            />
            <StateCard
              title="Holds & disputes"
              value={formatMinorMoney({
                amountMinor: summary.heldMinor,
                currency,
              })}
              caption="Unavailable while returns are reviewed."
            />
            <StateCard
              title="Refunds & adjustments"
              value={formatMinorMoney({
                amountMinor: summary.refundsAndAdjustmentsMinor,
                currency,
              })}
              caption="Refund reversal is not implemented yet."
            />
            <StateCard
              title="Processing payout"
              value={formatMinorMoney({
                amountMinor: summary.processingPayoutMinor,
                currency,
              })}
              caption="Zero until payout reservation exists."
            />
            <StateCard
              title="Paid out"
              value={formatMinorMoney({
                amountMinor: summary.paidOutMinor,
                currency,
              })}
              caption="Real paid-out ledger movements only."
            />
            <StateCard
              title="Recoverable"
              value={formatMinorMoney({
                amountMinor: summary.recoverableMinor,
                currency,
              })}
              caption="Real recoverable balance only."
            />
          </div>
        ) : null}

        {hasApprovedAwaitingRefund ? (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-950">
            <p className="font-bold">
              Return approved awaiting refund completion
            </p>
            <p className="mt-1 text-sm">
              The amount remains on hold until the authoritative refund
              completion event is processed. It is not shown as refunded.
            </p>
          </div>
        ) : null}

        {hasNoEarnings ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center">
            <p className="text-xl font-black">No earnings yet</p>
            <p className="mt-2 text-sm text-neutral-500">
              Delivered, finance-eligible order items will appear here once the
              ledger creates earnings.
            </p>
          </div>
        ) : null}

        {!disabledMessage && !isLoading ? (
          <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <h2 className="text-lg font-black">Order earnings</h2>
                  <p className="text-xs text-neutral-500">
                    Gross amount appears after delivery. Eligible payout only
                    includes cleared earnings.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setStatus(option.key)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        status === option.key
                          ? "bg-neutral-950 text-white"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {items.map((item) => (
                  <article
                    key={item.financialId}
                    className="border border-neutral-200 bg-white p-3"
                  >
                    <div className="grid gap-3 xl:grid-cols-[1.3fr_1fr]">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-black">
                              {item.product.name}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-neutral-500">
                              {item.storeOrderNumber} •{" "}
                              {formatDateTime(item.orderDate)} • Qty{" "}
                              {item.quantity.delivered}/{item.quantity.ordered}
                            </p>
                          </div>
                          <span className="border border-neutral-200 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-neutral-700">
                            {statusLabel(item.financeStatus)}
                          </span>
                        </div>

                        {item.financeStatus === "PENDING_CLEARANCE" ? (
                          <div className="mt-3 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                            <p className="font-black">
                              Auto eligible in{" "}
                              {clearanceRemaining(item.eligibleAt)}
                            </p>
                            <p className="mt-1">
                              Eligible at {formatDateTime(item.eligibleAt)}.
                              Return window: {item.returnWindowDays} day(s).
                            </p>
                            <button
                              type="button"
                              disabled={requestingEarlyId === item.financialId}
                              onClick={() => setEarlyClearanceItem(item)}
                              className="mt-2 cursor-pointer rounded-none border border-neutral-950 bg-neutral-950 px-3 py-1.5 text-xs font-black text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {requestingEarlyId === item.financialId
                                ? "Requesting"
                                : "Request get paid early"}
                            </button>
                          </div>
                        ) : null}

                        {item.financeStatus === "HELD" ? (
                          <p className="mt-3 border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                            On hold because a return or dispute is active.
                          </p>
                        ) : null}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Gross amount
                          </p>
                          <p className="mt-0.5 font-black">
                            {formatMinorMoney({
                              amountMinor: item.amounts.grossMinor,
                              currency: item.currency,
                            })}
                          </p>
                        </div>
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Net earned
                          </p>
                          <p className="mt-0.5 font-black">
                            {formatMinorMoney({
                              amountMinor: item.amounts.netEarningMinor,
                              currency: item.currency,
                            })}
                          </p>
                        </div>
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Commission
                          </p>
                          <p className="mt-0.5 font-black">
                            {signedMoney(
                              item.amounts.commissionMinor,
                              item.currency,
                            )}
                          </p>
                        </div>
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Tax / gateway
                          </p>
                          <p className="mt-0.5 font-black">
                            {signedMoney(
                              String(
                                BigInt(item.amounts.taxMinor || "0") +
                                  BigInt(item.amounts.gatewayFeesMinor || "0"),
                              ),
                              item.currency,
                            )}
                          </p>
                        </div>
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Eligible payout
                          </p>
                          <p className="mt-0.5 font-black">
                            {formatMinorMoney({
                              amountMinor: item.amounts.eligibleMinor,
                              currency: item.currency,
                            })}
                          </p>
                        </div>
                        <div className="border border-neutral-100 bg-neutral-50 p-2.5">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-500">
                            Pending clearance
                          </p>
                          <p className="mt-0.5 font-black">
                            {formatMinorMoney({
                              amountMinor: item.amounts.pendingMinor,
                              currency: item.currency,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <aside className="space-y-3">
              <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                <h2 className="text-base font-black">Holds & disputes</h2>
                <div className="mt-3 space-y-2">
                  {holds.length === 0 ? (
                    <p className="text-sm text-neutral-500">No active holds.</p>
                  ) : (
                    holds.map((hold) => (
                      <div
                        key={hold.holdId}
                        className="rounded-xl bg-neutral-50 p-3"
                      >
                        <p className="text-sm font-bold">
                          {hold.product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {hold.orderNumber} • Qty {hold.affectedQuantity}
                        </p>
                        <p className="mt-1 font-black">
                          {formatMinorMoney({
                            amountMinor: hold.heldAmountMinor,
                            currency: hold.currency,
                          })}
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {hold.expectedNextAction.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                <h2 className="text-base font-black">Finance timeline</h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  Select an item-specific timeline from the item API in the next
                  UI refinement. Current page polling already reflects delivery,
                  clearance, and return state changes.
                </p>
              </div>
            </aside>
          </section>
        ) : null}

        <p className="text-xs text-neutral-500">
          {isRefreshing ? "Refreshing…" : "Idle"} • Last updated{" "}
          {lastUpdatedAt
            ? new Date(lastUpdatedAt).toLocaleTimeString("en-IN")
            : "not yet"}
        </p>
      </section>
    </main>
  );
}
