"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Package,
  Download,
  Clock,
  RefreshCw,
  X,
} from "lucide-react";
import type {
  AdminSettlementGroup,
  AdminSettlementOrder,
} from "@/lib/api/admin-api";
import {
  approveAdminSettlementClearance,
  updateAdminSettlementDeductions,
} from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type PartnersPayoutTableProps = {
  currency: string;
  groups: AdminSettlementGroup[];
  isLoading: boolean;
  onChanged: () => Promise<void>;
};

function money(amountMinor: string, currency: string, negative = false) {
  if (amountMinor === "0") return formatMinorMoney({ amountMinor, currency });
  return formatMinorMoney({
    amountMinor: negative ? `-${amountMinor}` : amountMinor,
    currency,
  });
}

function orderDate(date: string | null) {
  if (!date) return "Date pending";
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function commissionRate(order: AdminSettlementOrder) {
  return order.commissionRateBps
    ? `${(order.commissionRateBps / 100).toFixed(2)}%`
    : "0%";
}

function clearanceTimeline(order: AdminSettlementOrder) {
  if (order.financeStatus === "ELIGIBLE") return "Eligible now";
  if (order.financeStatus === "HELD") return "On hold until return is resolved";
  if (order.financeStatus === "REVERSED") return "Reversed after refund";
  if (order.financeStatus !== "PENDING_CLEARANCE") return "Not earned yet";

  const target = order.eligibleAt || order.returnWindowExpiresAt;
  if (!target) return "Pending clearance";
  const ms = new Date(target).getTime() - Date.now();
  if (Number.isNaN(ms)) return "Pending clearance";
  if (ms <= 0) return "Ready for auto-clearance";

  const minutes = Math.ceil(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;
  if (days > 0) return `Clears in ${days}d ${hours}h`;
  if (hours > 0) return `Clears in ${hours}h ${remainingMinutes}m`;
  return `Clears in ${remainingMinutes}m`;
}

function majorToMinor(value: string) {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric) || numeric < 0) return "0";
  return String(Math.round(numeric * 100));
}

function minorToMajor(value: string) {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric)) return "0";
  return (numeric / 100).toFixed(2);
}

function calculatePreviewNetMinor(
  order: AdminSettlementOrder,
  commissionPercent: string,
  gatewayFeeMajor: string,
  shippingFeeMajor: string,
  deductionMajor: string,
) {
  const gross = BigInt(order.grossMinor || "0");
  const commissionBps = Math.max(0, Number(commissionPercent || 0) * 100);
  const commissionMinor = BigInt(
    Math.round((Number(order.grossMinor || 0) * commissionBps) / 10000),
  );
  const gatewayMinor = BigInt(majorToMinor(gatewayFeeMajor));
  const shippingMinor = BigInt(majorToMinor(shippingFeeMajor));
  const deductionMinor = BigInt(majorToMinor(deductionMajor));
  const net =
    gross - commissionMinor - gatewayMinor - shippingMinor - deductionMinor;
  return net > BigInt(0) ? net.toString() : "0";
}

function sumMinor(
  orders: AdminSettlementOrder[],
  key: "netMinor" | "pendingMinor",
) {
  return orders
    .reduce((total, order) => total + BigInt(order[key] || "0"), BigInt(0))
    .toString();
}

function LedgerColGroup() {
  return (
    <colgroup>
      <col style={{ width: "30%" }} />
      <col style={{ width: "10%" }} />
      <col style={{ width: "20%" }} />
      <col style={{ width: "12%" }} />
      <col style={{ width: "12%" }} />
      <col style={{ width: "10%" }} />
      <col style={{ width: "128px" }} />
    </colgroup>
  );
}

function ClearedColGroup() {
  return (
    <colgroup>
      <col style={{ width: "34%" }} />
      <col style={{ width: "24%" }} />
      <col style={{ width: "13%" }} />
      <col style={{ width: "13%" }} />
      <col style={{ width: "10%" }} />
      <col style={{ width: "128px" }} />
    </colgroup>
  );
}

function StatusBadge({ order }: { order: AdminSettlementOrder }) {
  const isCleared = order.status === "Cleared";
  const isUncleared = order.financeStatus === "NOT_EARNED";

  return (
    <span
      className={`inline-flex max-w-full items-center justify-center rounded-full px-2 py-1 text-center text-[9px] font-bold leading-none ${
        isCleared
          ? "bg-teal-950 text-white"
          : isUncleared
            ? "bg-rose-950 text-white"
            : "bg-orange-500/10 text-orange-400"
      }`}
    >
      {order.status}
    </span>
  );
}

function TimelineCell({
  order,
  currency,
  cleared,
}: {
  order: AdminSettlementOrder;
  currency: string;
  cleared: boolean;
}) {
  const showPending = order.financeStatus === "PENDING_CLEARANCE";
  const showEligibleDate = Boolean(order.eligibleAt);

  return (
    <div className="space-y-1 leading-snug">
      <div className="font-bold text-white">{clearanceTimeline(order)}</div>
      {showPending ? (
        <div className="text-[10px] font-medium text-[#777]">
          Pending: {money(order.pendingMinor, currency)}
        </div>
      ) : null}
      {showEligibleDate ? (
        <div className="text-[10px] font-medium text-[#777]">
          {cleared ? "Eligible:" : "Eligible at:"} {orderDate(order.eligibleAt)}
        </div>
      ) : null}
    </div>
  );
}

function DeductionsCell({
  order,
  currency,
}: {
  order: AdminSettlementOrder;
  currency: string;
}) {
  return (
    <div className="space-y-1 text-right leading-snug">
      <div className="font-bold text-white">
        {money(order.commissionMinor, currency, true)}
      </div>
      <div className="text-[10px] font-medium text-[#777]">
        {commissionRate(order)} commission
      </div>
      <div className="text-[10px] font-medium text-[#777]">
        {money(order.gatewayFeesMinor, currency, true)} gateway/fees
      </div>
      <div className="text-[10px] font-medium text-[#777]">
        {money(order.shippingFeeMinor, currency, true)} shipment fee
      </div>
    </div>
  );
}

function OrderActions({
  order,
  savingId,
  onApprove,
  onEditFees,
}: {
  order: AdminSettlementOrder;
  savingId: string | null;
  onApprove: (order: AdminSettlementOrder) => void;
  onEditFees: (order: AdminSettlementOrder) => void;
}) {
  const saving = savingId === order.financialId;
  const canApprove = order.financeStatus === "PENDING_CLEARANCE";
  return (
    <div className="flex w-[112px] flex-col items-stretch gap-2">
      <button
        type="button"
        disabled={saving}
        onClick={() => onEditFees(order)}
        className="w-full cursor-pointer whitespace-nowrap rounded-none border border-white bg-white px-2.5 py-1.5 text-[10px] font-bold text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving" : "Edit fees"}
      </button>
      {canApprove ? (
        <button
          type="button"
          disabled={saving}
          onClick={() => onApprove(order)}
          className="w-full cursor-pointer whitespace-normal rounded-none border border-white bg-white px-2.5 py-1.5 text-[10px] font-bold leading-tight text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Approve clearance
        </button>
      ) : (
        <span className="w-full rounded-none border border-white/10 bg-black px-2.5 py-1.5 text-center text-[10px] font-bold leading-tight text-[#777]">
          {order.financeStatus === "NOT_EARNED"
            ? "Awaiting delivery"
            : "No clearance"}
        </span>
      )}
    </div>
  );
}

function FeeEditModal({
  order,
  currency,
  saving,
  onClose,
  onSubmit,
}: {
  order: AdminSettlementOrder;
  currency: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (input: {
    commissionRateBps: number;
    gatewayFeeMinor: string;
    shippingFeeMinor: string;
    deductionMinor: string;
    reason: string;
  }) => void;
}) {
  const [commissionPercent, setCommissionPercent] = useState(
    String(order.commissionRateBps / 100),
  );
  const [gatewayFee, setGatewayFee] = useState(
    minorToMajor(order.gatewayFeesMinor),
  );
  const [shippingFee, setShippingFee] = useState(
    minorToMajor(order.shippingFeeMinor),
  );
  const [hasDeduction, setHasDeduction] = useState(false);
  const [deduction, setDeduction] = useState("0.00");
  const [reason, setReason] = useState("Settlement adjustment");
  const deductionValue = hasDeduction ? deduction : "0";
  const previewNetMinor = calculatePreviewNetMinor(
    order,
    commissionPercent,
    gatewayFee,
    shippingFee,
    deductionValue,
  );
  const commissionMinor = majorToMinor(
    String(
      (Number(order.grossMinor || 0) * Number(commissionPercent || 0)) / 10000,
    ),
  );
  const needsReason = hasDeduction;
  const canSave = !saving && (!needsReason || reason.trim().length >= 6);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close fee editor"
      />
      <div className="relative w-full max-w-2xl border border-white/10 bg-black text-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 p-6">
          <div>
            <h3 className="text-xl font-bold">Edit settlement fees</h3>
            <p className="mt-2 max-w-xl text-xs font-semibold leading-5 text-[#888]">
              {order.id} • {order.product}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-white/10 bg-black p-2 text-white hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
              Commission percentage
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={commissionPercent}
              onChange={(event) => setCommissionPercent(event.target.value)}
              className="mt-2 w-full rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
              Gateway fee
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={gatewayFee}
              onChange={(event) => setGatewayFee(event.target.value)}
              className="mt-2 w-full rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
              Shipping fee
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={shippingFee}
              onChange={(event) => setShippingFee(event.target.value)}
              className="mt-2 w-full rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 border border-white/10 p-4">
            <input
              type="checkbox"
              checked={hasDeduction}
              onChange={(event) => setHasDeduction(event.target.checked)}
              className="h-4 w-4 cursor-pointer accent-white"
            />
            <span className="text-sm font-bold">Add extra deduction</span>
          </label>

          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
              Extra deduction
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              disabled={!hasDeduction}
              value={deduction}
              onChange={(event) => setDeduction(event.target.value)}
              className="mt-2 w-full rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white disabled:cursor-not-allowed disabled:opacity-40"
            />
          </label>

          {needsReason ? (
            <label className="block md:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Deduction reason
              </span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={4}
                className="mt-2 w-full resize-none rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold leading-6 text-white outline-none focus:border-white"
              />
            </label>
          ) : null}
        </div>

        <div className="grid gap-3 border-y border-white/10 bg-white/[0.02] p-6 sm:grid-cols-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#666]">
              Gross
            </div>
            <div className="mt-1 text-sm font-bold text-white">
              {money(order.grossMinor, currency)}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#666]">
              Commission
            </div>
            <div className="mt-1 text-sm font-bold text-white">
              {money(commissionMinor, currency, true)}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#666]">
              Fees & deductions
            </div>
            <div className="mt-1 text-sm font-bold text-white">
              {money(
                String(
                  BigInt(majorToMinor(gatewayFee)) +
                    BigInt(majorToMinor(shippingFee)) +
                    BigInt(majorToMinor(deductionValue)),
                ),
                currency,
                true,
              )}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#666]">
              Partner earns
            </div>
            <div className="mt-1 text-lg font-black text-white">
              {money(previewNetMinor, currency)}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-none border border-white/10 bg-black px-5 py-3 text-xs font-bold text-white hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() =>
              onSubmit({
                commissionRateBps: Math.round(
                  Number(commissionPercent || 0) * 100,
                ),
                gatewayFeeMinor: majorToMinor(gatewayFee),
                shippingFeeMinor: majorToMinor(shippingFee),
                deductionMinor: majorToMinor(deductionValue),
                reason: reason.trim() || "Settlement adjustment",
              })
            }
            className="cursor-pointer rounded-none border border-white bg-white px-5 py-3 text-xs font-bold text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving" : "Save fees"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ClearanceApprovalModal({
  title,
  description,
  defaultReason,
  saving,
  onClose,
  onSubmit,
}: {
  title: string;
  description: string;
  defaultReason: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState(defaultReason);
  const canSubmit = !saving && reason.trim().length >= 6;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close approval modal"
      />
      <div className="relative w-full max-w-xl border border-white/10 bg-black text-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 p-6">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#aaa]">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-white/10 bg-black p-2 text-white hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
              Approval reason
            </span>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={5}
              className="mt-2 w-full resize-none rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold leading-6 text-white outline-none focus:border-white"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 p-6">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-none border border-white/10 bg-black px-5 py-3 text-xs font-bold text-white hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onSubmit(reason.trim())}
            className="cursor-pointer rounded-none border border-white bg-white px-5 py-3 text-xs font-bold text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Approving" : "Approve clearance"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PartnersPayoutTable({
  currency,
  groups,
  isLoading,
  onChanged,
}: PartnersPayoutTableProps) {
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  const [lockedGroups, setLockedGroups] = useState<
    Record<string, { locked: boolean; adminName?: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feeModalOrder, setFeeModalOrder] =
    useState<AdminSettlementOrder | null>(null);
  const [approvalModal, setApprovalModal] = useState<{
    title: string;
    description: string;
    defaultReason: string;
    savingKey: string;
    orders: AdminSettlementOrder[];
  } | null>(null);

  const toggleGroupLock = (groupId: string) => {
    setLockedGroups((prev) => {
      const isLocked = prev[groupId]?.locked;
      return {
        ...prev,
        [groupId]: {
          locked: !isLocked,
          adminName: !isLocked ? "Admin (You)" : undefined,
        },
      };
    });
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId],
    );
  };

  const toggleRow = (id: string) => {
    setExpandedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
    );
  };

  type LedgerSection = "cleared" | "paid" | "uncleared";

  const sectionKey = (partnerId: string, section: LedgerSection) =>
    `${partnerId}:${section}`;

  const isSectionOpen = (
    partnerId: string,
    section: LedgerSection,
    defaultOpen: boolean,
  ) => expandedSections[sectionKey(partnerId, section)] ?? defaultOpen;

  const toggleSection = (
    partnerId: string,
    section: LedgerSection,
    defaultOpen: boolean,
  ) => {
    const key = sectionKey(partnerId, section);
    setExpandedSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? defaultOpen),
    }));
  };

  const visibleGroups = groups.length ? groups : [];

  const approveOrders = async (
    orders: AdminSettlementOrder[],
    reason: string,
    savingKey: string,
  ) => {
    setSavingId(savingKey);
    setActionError(null);
    try {
      for (const order of orders) {
        await approveAdminSettlementClearance(order.financialId, reason);
      }
      setApprovalModal(null);
      await onChanged();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to approve clearance",
      );
    } finally {
      setSavingId(null);
    }
  };

  const approveClearance = (order: AdminSettlementOrder) => {
    setActionError(null);
    setApprovalModal({
      title: "Approve early clearance",
      description:
        "This moves the order to eligible payout now and closes the buyer return window for this item.",
      defaultReason: "Admin approved early clearance",
      savingKey: order.financialId,
      orders: [order],
    });
  };

  const approvePartnerClearance = async (
    partnerName: string,
    orders: AdminSettlementOrder[],
  ) => {
    const pendingOrders = orders.filter(
      (order) => order.financeStatus === "PENDING_CLEARANCE",
    );
    if (pendingOrders.length === 0) {
      setActionError(
        "This partner has no pending-clearance orders to approve.",
      );
      return;
    }
    setActionError(null);
    setApprovalModal({
      title: "Approve partner clearance",
      description: `This moves ${pendingOrders.length} uncleared order(s) for ${partnerName} to eligible payout and closes buyer return windows for those items.`,
      defaultReason: "Admin approved early clearance",
      savingKey: `partner:${partnerName}`,
      orders: pendingOrders,
    });
  };

  const editFees = (order: AdminSettlementOrder) => {
    setActionError(null);
    setFeeModalOrder(order);
  };

  const saveFees = async (
    order: AdminSettlementOrder,
    input: {
      commissionRateBps: number;
      gatewayFeeMinor: string;
      deductionMinor: string;
      reason: string;
    },
  ) => {
    setSavingId(order.financialId);
    setActionError(null);
    try {
      await updateAdminSettlementDeductions(order.financialId, input);
      setFeeModalOrder(null);
      await onChanged();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to update fees",
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="bg-black border-[3px] border-white/5 rounded-2xl p-6 mb-12 mx-8 overflow-hidden">
      {feeModalOrder ? (
        <FeeEditModal
          order={feeModalOrder}
          currency={currency}
          saving={savingId === feeModalOrder.financialId}
          onClose={() => setFeeModalOrder(null)}
          onSubmit={(input) => void saveFees(feeModalOrder, input)}
        />
      ) : null}
      {approvalModal ? (
        <ClearanceApprovalModal
          title={approvalModal.title}
          description={approvalModal.description}
          defaultReason={approvalModal.defaultReason}
          saving={savingId === approvalModal.savingKey}
          onClose={() => setApprovalModal(null)}
          onSubmit={(reason) =>
            void approveOrders(
              approvalModal.orders,
              reason,
              approvalModal.savingKey,
            )
          }
        />
      ) : null}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-white text-lg font-medium">
            Partner Settlement Ledger
          </h2>
          <div className="text-[#888] text-xs mt-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Cycle:{" "}
            <span className="text-white font-medium">
              Current eligible ledger
            </span>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-[#000] hover:bg-[#000] border-[3px] border-[#fff]/5 hover:border-white/10 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer">
          <Download className="w-4 h-4" /> Export Ledger
        </button>
      </div>
      {actionError ? (
        <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-950/20 px-4 py-3 text-xs font-semibold text-rose-100">
          {actionError}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-[#666] text-xs uppercase tracking-wider bg-white/[0.02]">
              <th className="p-4 font-semibold w-12"></th>
              <th className="p-4 font-semibold">Partner & Bank</th>
              <th className="p-4 font-semibold">Orders Cleared</th>
              <th className="p-4 font-semibold text-right">Gross Sales</th>
              <th className="p-4 font-semibold text-right">
                Platform Deductions
              </th>
              <th className="p-4 font-semibold text-right">Refunds/Holds</th>
              <th className="p-4 font-semibold text-right">Net Payout</th>
              <th className="p-4 font-semibold text-center w-36">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm text-white">
            {isLoading ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-10 text-center text-[#888] font-semibold"
                >
                  Loading settlement ledger...
                </td>
              </tr>
            ) : null}
            {!isLoading && visibleGroups.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-10 text-center text-[#888] font-semibold"
                >
                  No finance ledger data is available yet.
                </td>
              </tr>
            ) : null}
            {!isLoading &&
              visibleGroups.map((group) => (
                <React.Fragment key={group.id}>
                  <tr className="bg-white/[0.02] border-y border-white/5">
                    <td colSpan={8} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => toggleGroup(group.id)}
                            className="text-[#888] hover:text-white transition-colors cursor-pointer"
                          >
                            {expandedGroups.includes(group.id) ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          <span
                            className="bg-white/10 text-white text-[10px] uppercase font-bold px-2 py-1 rounded cursor-pointer hover:bg-white/20 transition-colors"
                            onClick={() => toggleGroup(group.id)}
                          >
                            {group.name} ({group.partners.length})
                          </span>

                          <div className="flex items-center gap-2 bg-black border-3 border-white/5 rounded-full px-2.5 py-1">
                            <button
                              onClick={() => toggleGroupLock(group.id)}
                              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-300 cursor-pointer ${
                                lockedGroups[group.id]?.locked
                                  ? "bg-white"
                                  : "bg-white/5"
                              }`}
                            >
                              <span
                                className={`inline-flex h-3.5 w-3.5 transform rounded-full transition-transform duration-300 items-center justify-center ${
                                  lockedGroups[group.id]?.locked
                                    ? "translate-x-4 bg-black"
                                    : "translate-x-1 bg-white"
                                }`}
                              ></span>
                            </button>
                            <span
                              className={`text-[10px] font-bold min-w-[120px] transition-colors ${lockedGroups[group.id]?.locked ? "text-white" : "text-[#888]"}`}
                            >
                              {lockedGroups[group.id]?.locked
                                ? `Locked by ${lockedGroups[group.id]?.adminName}`
                                : "Unlocked"}
                            </span>
                          </div>
                          <button
                            className="flex items-center justify-center p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#888] hover:text-white transition-colors cursor-pointer"
                            title="Refresh Payout Data"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button className="flex items-center gap-1.5 mr-5 text-[#fff] hover:text-white/80 transition-colors text-[10px] font-bold uppercase tracking-wider">
                          <Download className="w-3.5 h-3.5" /> Export
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedGroups.includes(group.id) &&
                    group.partners.map((partner) => {
                      const isExpanded = expandedRows.includes(partner.id);
                      const paidOutOrders = partner.orders.filter(
                        (order) => order.financeStatus === "PAID_OUT",
                      );
                      const activeClearedOrders = partner.orders.filter(
                        (order) => order.financeStatus !== "PAID_OUT",
                      );

                      return (
                        <React.Fragment key={partner.id}>
                          {/* Main Row */}
                          <tr
                            className={`transition-colors cursor-pointer ${isExpanded ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"}`}
                            onClick={() => toggleRow(partner.id)}
                          >
                            <td className="p-4">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-[#888]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[#888]" />
                              )}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div>
                                  <div className="font-semibold text-white text-sm">
                                    {partner.name}
                                  </div>
                                  <div className="text-[10px] text-[#888] font-semibold mt-1 flex items-center gap-1">
                                    {partner.displayId} • {partner.bank}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="text-[12px] text-[#ccc]">
                                <span className="text-white font-medium">
                                  {partner.ordersCompleted}
                                </span>{" "}
                                / {partner.totalOrders} Cleared
                              </div>
                            </td>
                            <td className="p-4 text-right font-semibold text-white">
                              {money(partner.grossSalesMinor, currency)}
                            </td>
                            <td className="p-4 text-right text-white font-bold">
                              {money(partner.deductionsMinor, currency, true)}
                            </td>
                            <td className="p-4 text-right text-white font-bold">
                              {money(partner.refundsHoldsMinor, currency, true)}
                            </td>
                            <td className="p-4 text-right">
                              <span className="text-white font-bold text-base">
                                {money(partner.netPayoutMinor, currency)}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                className="bg-teal-950 hover:bg-teal-900 text-teal-400 border border-teal-900/50 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void approvePartnerClearance(
                                    partner.name,
                                    partner.unclearedOrders,
                                  );
                                }}
                              >
                                {savingId === `partner:${partner.name}`
                                  ? "Approving"
                                  : "Approve"}
                              </button>
                            </td>
                          </tr>

                          {/* Collapsed Sub-table */}
                          {isExpanded && (
                            <tr className="bg-black border-b border-white/5">
                              <td colSpan={8} className="p-0">
                                <div className="p-4 bg-white/[0.01] border-t border-white/5 shadow-inner">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleSection(
                                        partner.id,
                                        "cleared",
                                        activeClearedOrders.length > 0,
                                      )
                                    }
                                    className="mb-3 flex w-full items-center justify-between rounded-none border border-white/5 bg-white/[0.02] px-4 py-3 text-left"
                                  >
                                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#888]">
                                      {isSectionOpen(
                                        partner.id,
                                        "cleared",
                                        activeClearedOrders.length > 0,
                                      ) ? (
                                        <ChevronUp className="h-4 w-4" />
                                      ) : (
                                        <ChevronDown className="h-4 w-4" />
                                      )}
                                      <Package className="h-4 w-4" />
                                      Cleared order breakdown
                                    </span>
                                    <span className="text-[11px] font-bold text-white">
                                      {activeClearedOrders.length} rows •{" "}
                                      {money(
                                        sumMinor(
                                          activeClearedOrders,
                                          "netMinor",
                                        ),
                                        currency,
                                      )}
                                    </span>
                                  </button>

                                  {isSectionOpen(
                                    partner.id,
                                    "cleared",
                                    activeClearedOrders.length > 0,
                                  ) ? (
                                    <div className="border border-white/5 rounded-none overflow-hidden bg-[#050505]">
                                      <table className="w-full table-fixed text-left">
                                        <ClearedColGroup />
                                        <thead>
                                          <tr className="border-b border-white/5 text-[#555] text-[10px] uppercase tracking-wider bg-black">
                                            <th className="px-3 py-2 font-semibold">
                                              Order ID, Date & Product
                                            </th>
                                            <th className="px-3 py-2 font-semibold">
                                              Payout Timeline
                                            </th>
                                            <th className="px-3 py-2 font-semibold text-right">
                                              Gross Amount
                                            </th>
                                            <th className="px-3 py-2 font-semibold text-right">
                                              Deductions
                                            </th>
                                            <th className="px-3 py-2 font-semibold text-right text-white">
                                              Net Earnings
                                            </th>
                                            <th className="px-3 py-2 font-semibold text-center">
                                              Actions
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-xs text-[#aaa]">
                                          {activeClearedOrders.length === 0 ? (
                                            <tr>
                                              <td
                                                colSpan={6}
                                                className="p-4 text-center text-[#666] font-semibold"
                                              >
                                                No cleared order lines for this
                                                partner.
                                              </td>
                                            </tr>
                                          ) : null}
                                          {activeClearedOrders.map((order) => (
                                            <tr
                                              key={
                                                order.financialId ||
                                                `${partner.id}:cleared:${order.id}`
                                              }
                                              className="hover:bg-white/[0.02] transition-colors"
                                            >
                                              <td className="px-3 py-2">
                                                <div className="break-words font-bold leading-snug text-white">
                                                  {order.id}
                                                </div>
                                                <div className="text-[10px] font-medium text-[#666] mt-0.5">
                                                  {orderDate(order.date)}
                                                </div>
                                                <div className="mt-2 break-words text-[11px] font-semibold leading-snug text-white/90">
                                                  {order.product}
                                                </div>
                                              </td>
                                              <td className="px-3 py-2">
                                                <TimelineCell
                                                  order={order}
                                                  currency={currency}
                                                  cleared
                                                />
                                              </td>
                                              <td className="px-3 py-2 text-right font-bold text-white">
                                                {money(
                                                  order.grossMinor,
                                                  currency,
                                                )}
                                              </td>
                                              <td className="px-3 py-2">
                                                <DeductionsCell
                                                  order={order}
                                                  currency={currency}
                                                />
                                              </td>
                                              <td className="px-3 py-2 text-right text-[13px] font-bold text-white">
                                                {money(
                                                  order.netMinor,
                                                  currency,
                                                )}
                                              </td>
                                              <td className="px-3 py-2 align-middle">
                                                <OrderActions
                                                  order={order}
                                                  savingId={savingId}
                                                  onApprove={approveClearance}
                                                  onEditFees={editFees}
                                                />
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  ) : null}

                                  {paidOutOrders.length > 0 ? (
                                    <div className="mt-5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          toggleSection(
                                            partner.id,
                                            "paid",
                                            false,
                                          )
                                        }
                                        className="mb-3 flex w-full items-center justify-between rounded-none border border-white/5 bg-white/[0.02] px-4 py-3 text-left"
                                      >
                                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#888]">
                                          {isSectionOpen(
                                            partner.id,
                                            "paid",
                                            false,
                                          ) ? (
                                            <ChevronUp className="h-4 w-4" />
                                          ) : (
                                            <ChevronDown className="h-4 w-4" />
                                          )}
                                          <Package className="h-4 w-4" />
                                          Paid out orders
                                        </span>
                                        <span className="text-[11px] font-bold text-white">
                                          {paidOutOrders.length} rows •{" "}
                                          {money(
                                            sumMinor(paidOutOrders, "netMinor"),
                                            currency,
                                          )}
                                        </span>
                                      </button>

                                      {isSectionOpen(
                                        partner.id,
                                        "paid",
                                        false,
                                      ) ? (
                                        <div className="overflow-hidden rounded-none border border-white/5 bg-[#050505]">
                                          <table className="w-full table-fixed text-left">
                                            <ClearedColGroup />
                                            <thead>
                                              <tr className="border-b border-white/5 bg-black text-[10px] uppercase tracking-wider text-[#555]">
                                                <th className="px-3 py-2 font-semibold">
                                                  Order ID, Date & Product
                                                </th>
                                                <th className="px-3 py-2 font-semibold">
                                                  Paid Timeline
                                                </th>
                                                <th className="px-3 py-2 text-right font-semibold">
                                                  Gross Amount
                                                </th>
                                                <th className="px-3 py-2 text-right font-semibold">
                                                  Deductions
                                                </th>
                                                <th className="px-3 py-2 text-right font-semibold text-white">
                                                  Paid Amount
                                                </th>
                                                <th className="px-3 py-2 text-center font-semibold">
                                                  Action
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5 text-xs text-[#aaa]">
                                              {paidOutOrders.map((order) => (
                                                <tr
                                                  key={
                                                    order.financialId ||
                                                    `${partner.id}:paid:${order.id}`
                                                  }
                                                  className="transition-colors hover:bg-white/[0.02]"
                                                >
                                                  <td className="px-3 py-2">
                                                    <div className="break-words font-bold leading-snug text-white">
                                                      {order.id}
                                                    </div>
                                                    <div className="mt-0.5 text-[10px] font-medium text-[#666]">
                                                      {orderDate(order.date)}
                                                    </div>
                                                    <div className="mt-2 break-words text-[11px] font-semibold leading-snug text-white/90">
                                                      {order.product}
                                                    </div>
                                                  </td>
                                                  <td className="px-3 py-2">
                                                    <div className="space-y-1 leading-snug">
                                                      <div className="font-bold text-white">
                                                        Paid out
                                                      </div>
                                                      <div className="text-[10px] font-medium text-[#777]">
                                                        Eligible:{" "}
                                                        {orderDate(
                                                          order.eligibleAt,
                                                        )}
                                                      </div>
                                                    </div>
                                                  </td>
                                                  <td className="px-3 py-2 text-right font-bold text-white">
                                                    {money(
                                                      order.grossMinor,
                                                      currency,
                                                    )}
                                                  </td>
                                                  <td className="px-3 py-2">
                                                    <DeductionsCell
                                                      order={order}
                                                      currency={currency}
                                                    />
                                                  </td>
                                                  <td className="px-3 py-2 text-right text-[13px] font-bold text-white">
                                                    {money(
                                                      order.netMinor,
                                                      currency,
                                                    )}
                                                  </td>
                                                  <td className="px-3 py-2 text-center text-[10px] font-bold text-[#777]">
                                                    Paid history
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </div>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {partner.unclearedOrders &&
                                    partner.unclearedOrders.length > 0 && (
                                      <div className="mt-5">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            toggleSection(
                                              partner.id,
                                              "uncleared",
                                              true,
                                            )
                                          }
                                          className="mb-3 flex w-full items-center justify-between rounded-none border border-white/5 bg-white/[0.02] px-4 py-3 text-left"
                                        >
                                          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#888]">
                                            {isSectionOpen(
                                              partner.id,
                                              "uncleared",
                                              true,
                                            ) ? (
                                              <ChevronUp className="h-4 w-4" />
                                            ) : (
                                              <ChevronDown className="h-4 w-4" />
                                            )}
                                            <Clock className="h-4 w-4" />
                                            Uncleared orders
                                          </span>
                                          <span className="text-[11px] font-bold text-white">
                                            {partner.unclearedOrders.length}{" "}
                                            rows •{" "}
                                            {money(
                                              sumMinor(
                                                partner.unclearedOrders,
                                                "pendingMinor",
                                              ),
                                              currency,
                                            )}{" "}
                                            pending
                                          </span>
                                        </button>

                                        {isSectionOpen(
                                          partner.id,
                                          "uncleared",
                                          true,
                                        ) ? (
                                          <div className="border border-white/5 rounded-none overflow-hidden bg-[#050505]">
                                            <table className="w-full table-fixed text-left">
                                              <LedgerColGroup />
                                              <thead>
                                                <tr className="border-b border-white/5 text-[#555] text-[10px] uppercase tracking-wider bg-black">
                                                  <th className="px-3 py-2 font-semibold">
                                                    Order ID, Date & Product
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold">
                                                    Status
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold">
                                                    Payout Timeline
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold text-right">
                                                    Gross Amount
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold text-right">
                                                    Deductions
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold text-right text-white">
                                                    Net Earnings
                                                  </th>
                                                  <th className="px-3 py-2 font-semibold text-center">
                                                    Actions
                                                  </th>
                                                </tr>
                                              </thead>
                                              <tbody className="divide-y divide-white/5 text-xs text-[#aaa]">
                                                {partner.unclearedOrders.map(
                                                  (order) => (
                                                    <tr
                                                      key={
                                                        order.financialId ||
                                                        `${partner.id}:uncleared:${order.id}`
                                                      }
                                                      className="hover:bg-white/[0.02] transition-colors"
                                                    >
                                                      <td className="px-3 py-2">
                                                        <div className="break-words font-bold leading-snug text-white">
                                                          {order.id}
                                                        </div>
                                                        <div className="text-[10px] font-medium text-[#666] mt-0.5">
                                                          {orderDate(
                                                            order.date,
                                                          )}
                                                        </div>
                                                        <div className="mt-2 break-words text-[11px] font-semibold leading-snug text-white/90">
                                                          {order.product}
                                                        </div>
                                                      </td>
                                                      <td className="px-3 py-2 align-middle">
                                                        <StatusBadge
                                                          order={order}
                                                        />
                                                      </td>
                                                      <td className="px-3 py-2">
                                                        <TimelineCell
                                                          order={order}
                                                          currency={currency}
                                                          cleared={false}
                                                        />
                                                      </td>
                                                      <td className="px-3 py-2 text-right font-bold text-white">
                                                        {money(
                                                          order.grossMinor,
                                                          currency,
                                                        )}
                                                      </td>
                                                      <td className="px-3 py-2">
                                                        <DeductionsCell
                                                          order={order}
                                                          currency={currency}
                                                        />
                                                      </td>
                                                      <td className="px-3 py-2 text-right text-[13px] font-bold text-white">
                                                        {money(
                                                          order.netMinor,
                                                          currency,
                                                        )}
                                                      </td>
                                                      <td className="px-3 py-2 align-middle">
                                                        <OrderActions
                                                          order={order}
                                                          savingId={savingId}
                                                          onApprove={
                                                            approveClearance
                                                          }
                                                          onEditFees={editFees}
                                                        />
                                                      </td>
                                                    </tr>
                                                  ),
                                                )}
                                              </tbody>
                                            </table>
                                          </div>
                                        ) : null}
                                      </div>
                                    )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                </React.Fragment>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
