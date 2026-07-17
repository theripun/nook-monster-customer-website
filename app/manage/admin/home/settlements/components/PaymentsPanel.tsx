"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, ExternalLink, Upload, X } from "lucide-react";
import type {
  AdminPayoutPayment,
  AdminSettlementGroup,
  AdminSettlementPartner,
} from "@/lib/api/admin-api";
import {
  getAdminPayoutPayments,
  markAdminPayoutPaid,
} from "@/lib/api/admin-api";
import { formatMinorMoney } from "@/lib/money";

type PaymentRecord = {
  partnerId: string;
  method: string;
  transactionId: string;
  paidAt: string;
  screenshotName: string;
  note: string;
};

const PAYMENT_METHODS = [
  {
    id: "bank_transfer",
    label: "Bank transfer",
    hint: "NEFT / RTGS / IMPS from your banking portal",
    dashboardUrl: "",
  },
  {
    id: "upi",
    label: "UPI",
    hint: "Pay to the partner UPI ID from onboarding",
    dashboardUrl: "",
  },
  {
    id: "razorpay",
    label: "Razorpay",
    hint: "Manual payout through Razorpay dashboard",
    dashboardUrl: "https://dashboard.razorpay.com/",
  },
  {
    id: "cashfree",
    label: "Cashfree",
    hint: "Manual payout through Cashfree merchant dashboard",
    dashboardUrl: "https://merchant.cashfree.com/merchants/login",
  },
  {
    id: "other",
    label: "Other",
    hint: "Any other payout provider or manual transfer channel",
    dashboardUrl: "",
  },
] as const;

type PaymentsPanelProps = {
  currency: string;
  groups: AdminSettlementGroup[];
  isLoading: boolean;
};

function money(amountMinor: string, currency: string) {
  return formatMinorMoney({ amountMinor, currency });
}

function formatTimestamp(value: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

function TransferModal({
  partner,
  currency,
  onClose,
  onSave,
}: {
  partner: AdminSettlementPartner;
  currency: string;
  onClose: () => void;
  onSave: (record: PaymentRecord) => Promise<void>;
}) {
  const [transactionId, setTransactionId] = useState("");
  const [method, setMethod] =
    useState<(typeof PAYMENT_METHODS)[number]["id"]>("bank_transfer");
  const [now, setNow] = useState(() => new Date());
  const [screenshotName, setScreenshotName] = useState("");
  const [note, setNote] = useState(
    "Paid manually after verifying payout account",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const canSave =
    transactionId.trim().length >= 4 && screenshotName.trim().length > 0;
  const selectedMethod =
    PAYMENT_METHODS.find((option) => option.id === method) ??
    PAYMENT_METHODS[0];
  const account = partner.payoutAccount;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close transfer modal"
      />
      <div className="relative grid w-full max-w-5xl grid-cols-1 border border-white/10 bg-black text-white shadow-2xl md:grid-cols-[0.9fr_1.1fr]">
        <div className="border-b border-white/10 p-6 md:border-b-0 md:border-r">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">Transfer payout</h3>
              <p className="mt-2 text-xs font-semibold text-[#888]">
                Manual payout through selected payment provider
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

          <div className="mt-8 space-y-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
                Partner
              </p>
              <p className="mt-1 text-lg font-black">{partner.name}</p>
              <p className="mt-1 text-xs font-semibold text-[#777]">
                {partner.displayId} • {partner.bank}
              </p>
            </div>
            <div className="border border-white/10 p-4">
              <div className="mb-4 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#888]" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
                  Payout account from onboarding
                </p>
              </div>
              {account?.bankName ||
              account?.accountNumberMasked ||
              account?.upiId ? (
                <div className="grid gap-3 text-xs font-semibold">
                  <div>
                    <p className="text-[#777]">Account holder</p>
                    <p className="mt-1 text-white">
                      {account.accountHolderName || partner.name}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[#777]">Bank</p>
                      <p className="mt-1 text-white">
                        {account.bankName || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#777]">Account</p>
                      <p className="mt-1 text-white">
                        {account.accountNumberMasked || "Not provided"}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[#777]">IFSC</p>
                      <p className="mt-1 text-white">
                        {account.ifscCode || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#777]">UPI</p>
                      <p className="mt-1 text-white">
                        {account.upiId || "Not provided"}
                      </p>
                    </div>
                  </div>
                  {account.branchName ? (
                    <div>
                      <p className="text-[#777]">Branch</p>
                      <p className="mt-1 text-white">{account.branchName}</p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#777]">
                  No payout account found in partner onboarding.
                </p>
              )}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
                Final payable
              </p>
              <p className="mt-1 text-4xl font-black">
                {money(partner.netPayoutMinor, currency)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-white/10 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
                  Gross sales
                </p>
                <p className="mt-1 text-sm font-bold">
                  {money(partner.grossSalesMinor, currency)}
                </p>
              </div>
              <div className="border border-white/10 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
                  Deductions
                </p>
                <p className="mt-1 text-sm font-bold">
                  -{money(partner.deductionsMinor, currency)}
                </p>
              </div>
            </div>
            {selectedMethod.dashboardUrl ? (
              <a
                href={selectedMethod.dashboardUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-white bg-white px-4 py-3 text-xs font-bold text-black hover:bg-white/90"
              >
                Open {selectedMethod.label} dashboard{" "}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="p-6">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#777]">
            Transaction record
          </h4>
          <div className="mt-5 grid gap-4">
            <label>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Payment method
              </span>
              <select
                value={method}
                onChange={(event) =>
                  setMethod(
                    event.target
                      .value as (typeof PAYMENT_METHODS)[number]["id"],
                  )
                }
                className="mt-2 w-full cursor-pointer rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white"
              >
                {PAYMENT_METHODS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs font-semibold text-[#777]">
                {selectedMethod.hint}
              </p>
            </label>
            <label>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Transaction reference / UTR ID
              </span>
              <input
                value={transactionId}
                onChange={(event) => setTransactionId(event.target.value)}
                className="mt-2 w-full rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold text-white outline-none focus:border-white"
              />
            </label>
            <label>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Paid at
              </span>
              <div className="mt-2 w-full border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-white">
                {formatTimestamp(now)}
              </div>
              <p className="mt-2 text-xs font-semibold text-[#777]">
                This locks to the exact time when Mark paid is clicked.
              </p>
            </label>
            <label>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Payment screenshot
              </span>
              <div className="mt-2 flex items-center gap-3 border border-white/10 bg-black px-4 py-3">
                <Upload className="h-4 w-4 text-[#777]" />
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(event) =>
                    setScreenshotName(event.target.files?.[0]?.name ?? "")
                  }
                  className="w-full cursor-pointer text-xs font-bold text-white file:mr-3 file:cursor-pointer file:rounded-none file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-black"
                />
              </div>
              {screenshotName ? (
                <p className="mt-2 text-xs font-semibold text-[#888]">
                  {screenshotName}
                </p>
              ) : null}
            </label>
            <label>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#777]">
                Admin note
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
                className="mt-2 w-full resize-none rounded-none border border-white/10 bg-black px-4 py-3 text-sm font-bold leading-6 text-white outline-none focus:border-white"
              />
            </label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-none border border-white/10 bg-black px-5 py-3 text-xs font-bold text-white hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSave || isSaving}
              onClick={async () => {
                const paidAt = new Date().toISOString();
                setIsSaving(true);
                setError("");
                try {
                  await onSave({
                    partnerId: partner.id,
                    method,
                    transactionId: transactionId.trim(),
                    paidAt,
                    screenshotName,
                    note,
                  });
                } catch (saveError) {
                  setError(
                    saveError instanceof Error
                      ? saveError.message
                      : "Failed to mark payout paid",
                  );
                } finally {
                  setIsSaving(false);
                }
              }}
              className="cursor-pointer rounded-none border border-white bg-white px-5 py-3 text-xs font-bold text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSaving ? "Saving..." : "Mark paid"}
            </button>
          </div>
          {error ? (
            <p className="mt-3 text-right text-xs font-bold text-red-400">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function methodLabel(method: string) {
  return (
    PAYMENT_METHODS.find((option) => option.id === method)?.label ||
    method.replace(/_/g, " ")
  );
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function receiptDate(value: string | null) {
  return value ? formatTimestamp(value) : "Not recorded";
}

function receiptMoney(amountMinor: string, currency: string, negative = false) {
  return escapeHtml(
    formatMinorMoney({
      amountMinor:
        negative && amountMinor !== "0"
          ? `-${amountMinor || "0"}`
          : amountMinor || "0",
      currency,
    }),
  );
}

function downloadReceipt(payment: AdminPayoutPayment) {
  const account = payment.payoutAccount;
  const orderRows = payment.orderLines.length
    ? payment.orderLines
        .map(
          (order, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>
        <strong>${escapeHtml(order.orderId)}</strong><br/>
        <span>${escapeHtml(order.financialId)}</span><br/>
        <span>${escapeHtml(receiptDate(order.orderDate))}</span>
      </td>
      <td>${escapeHtml(order.product)}<br/><span>Qty ${order.quantity}</span></td>
      <td>${escapeHtml(receiptDate(order.deliveredAt))}</td>
      <td>${escapeHtml(receiptDate(order.eligibleAt))}</td>
      <td class="num">${receiptMoney(order.grossMinor, order.currency)}</td>
      <td class="num">
        ${receiptMoney(order.commissionMinor, order.currency, true)}<br/>
        <span>${(order.commissionRateBps / 100).toFixed(2)}%</span>
      </td>
      <td class="num">${receiptMoney(order.taxMinor, order.currency, true)}</td>
      <td class="num">${receiptMoney(order.gatewayFeesMinor, order.currency, true)}</td>
      <td class="num">${receiptMoney(order.shippingFeeMinor, order.currency, true)}</td>
      <td class="num">${receiptMoney(order.totalDeductionsMinor, order.currency, true)}</td>
      <td class="num">${receiptMoney(order.netMinor, order.currency)}</td>
    </tr>`,
        )
        .join("")
    : `<tr><td colspan="12" class="empty">No order-line snapshot was stored for this older payout.</td></tr>`;
  const html = `<!doctype html>
<html>
<head>
  <title>Payout receipt ${escapeHtml(payment.transactionReference)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #111; margin: 28px; font-size: 11px; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    h2 { font-size: 13px; margin: 24px 0 8px; text-transform: uppercase; letter-spacing: .08em; }
    .muted, span { color: #555; }
    .muted { font-size: 11px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px; }
    .box { border: 1px solid #111; padding: 10px; min-height: 58px; }
    .label { font-size: 9px; text-transform: uppercase; color: #555; letter-spacing: .08em; }
    .value { font-size: 12px; font-weight: 700; margin-top: 4px; word-break: break-word; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; page-break-inside: auto; }
    tr { page-break-inside: avoid; page-break-after: auto; }
    td, th { border: 1px solid #111; padding: 7px; text-align: left; vertical-align: top; }
    th { background: #f5f5f5; font-size: 9px; text-transform: uppercase; letter-spacing: .04em; }
    .num { text-align: right; white-space: nowrap; }
    .empty { text-align: center; color: #555; padding: 18px; }
    .footer { margin-top: 20px; border-top: 1px solid #111; padding-top: 10px; color: #555; line-height: 1.5; }
    @page { margin: 12mm; }
  </style>
</head>
<body>
  <h1>Partner Payout Receipt</h1>
  <div class="muted">Generated from immutable admin settlement records. Use browser Save as PDF for hard copy.</div>
  <div class="grid">
    <div class="box"><div class="label">Partner</div><div class="value">${escapeHtml(payment.partnerName)}</div></div>
    <div class="box"><div class="label">Amount paid</div><div class="value">${receiptMoney(payment.amountMinor, payment.currency)}</div></div>
    <div class="box"><div class="label">Payment method</div><div class="value">${escapeHtml(methodLabel(payment.paymentMethod))}</div></div>
    <div class="box"><div class="label">Transaction reference</div><div class="value">${escapeHtml(payment.transactionReference)}</div></div>
    <div class="box"><div class="label">Paid at</div><div class="value">${escapeHtml(receiptDate(payment.paidAt))}</div></div>
    <div class="box"><div class="label">Proof file</div><div class="value">${escapeHtml(payment.proofFileName)}</div></div>
  </div>

  <h2>Settlement Summary</h2>
  <table>
    <tr><th>Gross sales</th><td>${receiptMoney(payment.grossSalesMinor, payment.currency)}</td><th>Deductions</th><td>${receiptMoney(payment.deductionsMinor, payment.currency, true)}</td></tr>
    <tr><th>Refunds / holds</th><td>${receiptMoney(payment.refundsHoldsMinor, payment.currency, true)}</td><th>Net amount paid</th><td>${receiptMoney(payment.amountMinor, payment.currency)}</td></tr>
    <tr><th>Orders paid</th><td>${payment.orderCount}</td></tr>
    <tr><th>Finance transaction</th><td>${escapeHtml(payment.financeTransactionId)}</td></tr>
  </table>

  <h2>Payout Account Snapshot</h2>
  <table>
    <tr><th>Account holder</th><td>${escapeHtml(account?.accountHolderName || "Not provided")}</td></tr>
    <tr><th>Bank</th><td>${escapeHtml(account?.bankName || "Not provided")}</td></tr>
    <tr><th>Branch</th><td>${escapeHtml(account?.branchName || "Not provided")}</td></tr>
    <tr><th>Account</th><td>${escapeHtml(account?.accountNumberMasked || "Not provided")}</td></tr>
    <tr><th>IFSC / UPI</th><td>${escapeHtml([account?.ifscCode, account?.upiId].filter(Boolean).join(" / ") || "Not provided")}</td></tr>
    <tr><th>Admin note</th><td>${escapeHtml(payment.note || "")}</td></tr>
  </table>

  <h2>Order-Level Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Order / Financial ID / Date</th>
        <th>Product</th>
        <th>Delivered at</th>
        <th>Eligible at</th>
        <th class="num">Gross</th>
        <th class="num">Commission</th>
        <th class="num">Tax</th>
        <th class="num">Gateway / Fees</th>
        <th class="num">Shipping</th>
        <th class="num">Total Deducted</th>
        <th class="num">Net Paid</th>
      </tr>
    </thead>
    <tbody>${orderRows}</tbody>
  </table>

  <div class="footer">
    This receipt records the payout proof, payment reference, payout account snapshot, ledger transaction ID, and order-level deduction breakdown at the time the admin marked the payout as paid.
  </div>
</body>
</html>`;
  const printWindow = window.open("", "_blank", "width=900,height=1100");
  if (!printWindow) return;
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

export default function PaymentsPanel({
  currency,
  groups,
  isLoading,
}: PaymentsPanelProps) {
  const [transferPartner, setTransferPartner] =
    useState<AdminSettlementPartner | null>(null);
  const [activeTab, setActiveTab] = useState<"pending" | "paid">("pending");
  const [payments, setPayments] = useState<AdminPayoutPayment[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState("");
  const [hiddenPartnerIds, setHiddenPartnerIds] = useState<Set<string>>(
    () => new Set(),
  );
  const partners = useMemo(
    () =>
      groups
        .flatMap((group) => group.partners)
        .filter(
          (partner) =>
            BigInt(partner.netPayoutMinor || "0") > BigInt(0) &&
            !hiddenPartnerIds.has(partner.id),
        ),
    [groups, hiddenPartnerIds],
  );

  useEffect(() => {
    let isMounted = true;
    setPaymentsLoading(true);
    getAdminPayoutPayments()
      .then((data) => {
        if (!isMounted) return;
        setPayments(data);
        setPaymentsError("");
      })
      .catch((error) => {
        if (!isMounted) return;
        setPaymentsError(
          error instanceof Error ? error.message : "Failed to load payments",
        );
      })
      .finally(() => {
        if (isMounted) setPaymentsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="mx-8 mb-12 border-[3px] border-white/5 bg-black p-6">
      {transferPartner ? (
        <TransferModal
          partner={transferPartner}
          currency={currency}
          onClose={() => setTransferPartner(null)}
          onSave={async (record) => {
            const payment = await markAdminPayoutPaid(record.partnerId, {
              paymentMethod: record.method,
              transactionReference: record.transactionId,
              proofFileName: record.screenshotName,
              note: record.note,
              paidAt: record.paidAt,
            });
            setPayments((prev) => [payment, ...prev]);
            setHiddenPartnerIds((prev) => new Set(prev).add(record.partnerId));
            setTransferPartner(null);
          }}
        />
      ) : null}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-white">Payments</h2>
          <p className="mt-1 text-xs font-semibold text-[#888]">
            Manual final transfers for eligible seller payouts.
          </p>
        </div>
        <div className="flex border border-white/10">
          {(["pending", "paid"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer px-4 py-2 text-xs font-bold uppercase ${
                activeTab === tab
                  ? "bg-white text-black"
                  : "bg-black text-white hover:bg-white/10"
              }`}
            >
              {tab === "pending" ? "Pending payments" : "Paid history"}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden border border-white/5">
        {activeTab === "pending" ? (
          <table className="w-full min-w-[900px] table-fixed text-left">
            <thead className="bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-[#666]">
              <tr>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3 text-right">Orders cleared</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Deductions</th>
                <th className="px-4 py-3 text-right">Pending payment</th>
                <th className="px-4 py-3">Payment record</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center font-semibold text-[#888]"
                  >
                    Loading payments...
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center font-semibold text-[#888]"
                  >
                    No eligible partner payments pending.
                  </td>
                </tr>
              ) : (
                partners.map((partner) => {
                  return (
                    <tr key={partner.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-4">
                        <div className="font-bold text-white">
                          {partner.name}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[#777]">
                          {partner.displayId} • {partner.bank}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-white">
                        {partner.ordersCompleted}/{partner.totalOrders}
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-white">
                        {money(partner.grossSalesMinor, currency)}
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-white">
                        -{money(partner.deductionsMinor, currency)}
                      </td>
                      <td className="px-4 py-4 text-right text-base font-black text-white">
                        {money(partner.netPayoutMinor, currency)}
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs font-semibold text-[#777]">
                          Not paid yet
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setTransferPartner(partner)}
                          className="cursor-pointer rounded-none border border-white bg-white px-4 py-2 text-xs font-bold text-black hover:bg-white/90"
                        >
                          Transfer
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[1000px] table-fixed text-left">
            <thead className="bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-[#666]">
              <tr>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3 text-right">Paid amount</th>
                <th className="px-4 py-3">Method / reference</th>
                <th className="px-4 py-3">Paid at</th>
                <th className="px-4 py-3">Proof</th>
                <th className="px-4 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {paymentsLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center font-semibold text-[#888]"
                  >
                    Loading paid payments...
                  </td>
                </tr>
              ) : paymentsError ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center font-semibold text-red-400"
                  >
                    {paymentsError}
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center font-semibold text-[#888]"
                  >
                    No paid payout records yet.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-4">
                      <div className="font-bold text-white">
                        {payment.partnerName}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#777]">
                        {payment.displayId || payment.partnerId}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right text-base font-black text-white">
                      {money(payment.amountMinor, payment.currency)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-bold text-white">
                        {methodLabel(payment.paymentMethod)}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#777]">
                        {payment.transactionReference}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-[#888]">
                      {payment.paidAt
                        ? formatTimestamp(payment.paidAt)
                        : "Not recorded"}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-[#888]">
                      {payment.proofFileName}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadReceipt(payment)}
                        className="cursor-pointer rounded-none border border-white bg-white px-4 py-2 text-xs font-bold text-black hover:bg-white/90"
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
