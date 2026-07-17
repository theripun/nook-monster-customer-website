const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export type PartnerFinanceDisabledError = {
  code: "PARTNER_FINANCE_DISABLED";
  message: string;
};

export type PartnerFinanceOverview = {
  currency: string;
  summary: {
    totalIncomeMinor: string;
    totalNetEarningMinor: string;
    pendingClearanceMinor: string;
    eligiblePayoutMinor: string;
    heldMinor: string;
    refundsAndAdjustmentsMinor: string;
    processingPayoutMinor: string;
    paidOutMinor: string;
    recoverableMinor: string;
  };
  chart: { range: string; points: Array<unknown> };
  updatedAt: string;
};

export type PartnerFinanceItem = {
  financialId: string;
  storeOrderId: string;
  storeOrderNumber: string;
  storeOrderItemId: string;
  product: {
    name: string;
    imageUrl: string | null;
    variantSummary: string | null;
  };
  currency: string;
  quantity: {
    ordered: number;
    delivered: number;
    pending: number;
    eligible: number;
    held: number;
    returned: number;
    refunded: number;
    reversed: number;
  };
  amounts: {
    grossMinor: string;
    partnerDiscountMinor: string;
    platformDiscountMinor: string;
    commissionMinor: string;
    taxMinor: string;
    shippingDeductionMinor: string;
    gatewayFeesMinor: string;
    netEarningMinor: string;
    pendingMinor: string;
    eligibleMinor: string;
    heldMinor: string;
    reversedMinor: string;
  };
  financeStatus: string;
  deliveredAt: string | null;
  eligibleAt: string | null;
  returnWindowExpiresAt: string | null;
  orderDate: string | null;
  returnWindowDays: number;
  blockers: string[];
};

export type PartnerFinanceHold = {
  holdId: string;
  orderNumber: string;
  product: {
    name: string;
    imageUrl: string | null;
    variantSummary: string | null;
  };
  affectedQuantity: number;
  heldAmountMinor: string;
  currency: string;
  reason: string;
  status: string;
  openedAt: string | null;
  currentReturnStatus: string | null;
  expectedNextAction: { state: string; message: string };
};

export type PartnerFinanceTimelineEvent = {
  type: string;
  title: string;
  occurredAt: string | null;
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      payload.message || "Failed to load finance data",
    ) as Error & {
      code?: string;
    };
    error.code = payload.code;
    throw error;
  }
  return payload.data as T;
}

export function getPartnerFinanceOverview(range = "30d") {
  return getJson<PartnerFinanceOverview>(
    `/partner/finance/overview?range=${encodeURIComponent(range)}`,
  );
}

export function getPartnerFinanceItems(
  input: {
    status?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const params = new URLSearchParams();
  if (input.status) params.set("status", input.status);
  if (input.cursor) params.set("cursor", input.cursor);
  if (input.limit) params.set("limit", String(input.limit));
  const query = params.toString();
  return getJson<{ items: PartnerFinanceItem[]; nextCursor: string | null }>(
    `/partner/finance/items${query ? `?${query}` : ""}`,
  );
}

export function getPartnerFinanceHolds() {
  return getJson<{ holds: PartnerFinanceHold[]; nextCursor: string | null }>(
    "/partner/finance/holds?status=open&limit=20",
  );
}

export function getPartnerFinanceBreakdown(storeOrderId: string) {
  return getJson<unknown>(
    `/partner/finance/orders/${encodeURIComponent(storeOrderId)}/breakdown`,
  );
}

export function getPartnerFinanceTimeline(financialId: string) {
  return getJson<{ events: PartnerFinanceTimelineEvent[] }>(
    `/partner/finance/items/${encodeURIComponent(financialId)}/timeline`,
  );
}

export async function requestPartnerEarlyClearance(
  financialId: string,
  reason: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/partner/finance/items/${encodeURIComponent(financialId)}/request-early-clearance`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    },
  );
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "Failed to request early clearance");
  }
  return payload.data as {
    success: boolean;
    requested: boolean;
    financialId: string;
  };
}
