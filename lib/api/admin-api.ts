export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";
export const ADMIN_COMPLAINT_EVENTS_URL = `${API_BASE_URL}/admin/complaints/events/stream`;

export type AdminSupportTicket = {
  id: string;
  reporter_type: "PARTNER" | "BUYER";
  reporter_user_id: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  admin_response: string | null;
  reporter_snapshot: Record<string, unknown>;
  context: Record<string, unknown>;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminSettlementOrder = {
  financialId: string;
  id: string;
  date: string | null;
  deliveredAt: string | null;
  eligibleAt: string | null;
  returnWindowExpiresAt: string | null;
  product: string;
  financeStatus: string;
  status: string;
  grossMinor: string;
  commissionRateBps: number;
  commissionMinor: string;
  otherFeesMinor: string;
  shippingFeeMinor: string;
  gatewayFeesMinor: string;
  netMinor: string;
  pendingMinor: string;
  eligibleMinor: string;
  heldMinor: string;
};

export type AdminSettlementPartner = {
  id: string;
  displayId: string;
  name: string;
  bank: string;
  payoutAccount?: {
    bankName: string | null;
    branchName: string | null;
    accountHolderName: string | null;
    accountNumberMasked: string | null;
    ifscCode: string | null;
    upiId: string | null;
  };
  ordersCompleted: number;
  totalOrders: number;
  grossSalesMinor: string;
  deductionsMinor: string;
  refundsHoldsMinor: string;
  netPayoutMinor: string;
  status: "Ready" | "Processing" | "On Hold";
  orders: AdminSettlementOrder[];
  unclearedOrders: AdminSettlementOrder[];
};

export type AdminSettlementGroup = {
  id: string;
  name: string;
  partners: AdminSettlementPartner[];
};

export type AdminPayoutPayment = {
  id: string;
  partnerId: string;
  partnerName: string;
  displayId: string;
  financeTransactionId: string;
  currency: string;
  amountMinor: string;
  paymentMethod: string;
  transactionReference: string;
  proofFileName: string;
  note: string | null;
  payoutAccount: AdminSettlementPartner["payoutAccount"] | null;
  orderLines: Array<{
    financialId: string;
    orderId: string;
    product: string;
    orderDate: string | null;
    deliveredAt: string | null;
    eligibleAt: string | null;
    quantity: number;
    currency: string;
    grossMinor: string;
    commissionRateBps: number;
    commissionMinor: string;
    taxMinor: string;
    shippingFeeMinor: string;
    gatewayFeesMinor: string;
    totalDeductionsMinor: string;
    refundMinor: string;
    holdMinor: string;
    reversedMinor: string;
    netMinor: string;
  }>;
  grossSalesMinor: string;
  deductionsMinor: string;
  refundsHoldsMinor: string;
  orderCount: number;
  paidByAdminId: string;
  paidAt: string | null;
  createdAt: string | null;
};

export type AdminSettlementsDashboard = {
  currency: string;
  updatedAt: string;
  header: {
    totalEligibleMinor: string;
  };
  cards: {
    pendingPayouts: { count: number; amountMinor: string };
    clearedToSend: { count: number; amountMinor: string };
    totalEscrowFundsMinor: string;
    reserveMinor: string;
    availableForPayoutMinor: string;
    statuses: {
      reviewing: { count: number; amountMinor: string };
      onHold: { count: number; amountMinor: string };
      scheduled: { count: number; amountMinor: string };
      failed: { count: number; amountMinor: string };
    };
  };
  chart: {
    totalMinor: string;
    changePercent: number;
    points: Array<{ name: string; payouts: number }>;
  };
  banks: {
    totalBalanceMinor: string;
    activeCount: number;
    primaryBankName: string;
    primaryAccountMask: string;
  };
  partnerGroups: AdminSettlementGroup[];
};

export type AdminDashboardSettlementRequest = {
  requestId: string;
  financialId: string;
  partnerId: string;
  partnerName: string;
  orderId: string;
  product: string;
  reason: string;
  requestedAt: string | null;
  eligibleAt: string | null;
  returnWindowExpiresAt: string | null;
  currency: string;
  pendingMinor: string;
  grossMinor: string;
  netMinor: string;
  suggestedFeeMinor: string;
};

export type AdminDashboard = {
  currency: string;
  updatedAt: string;
  header: {
    totalValueMinor: string;
    convertedValueMinor: string;
    eligiblePayoutMinor: string;
    pendingClearanceMinor: string;
    platformRevenueMinor?: string;
  };
  ordersOverview: {
    totalOrders: number;
    successfulOrders: number;
    deliveredOrders?: number;
    cancelledOrders: number;
    returnedOrders: number;
    refundedOrders: number;
    replacedOrders: number;
    totalOrderValueMinor?: string;
    deliveredOrderValueMinor?: string;
    grossOrderValueMinor: string;
    successfulOrderValueMinor: string;
    cancelledValueMinor: string;
    refundsHoldsReversalsMinor?: string;
    deductionsMinor: string;
    netFinanceValueMinor?: string;
    netProfitMinor: string;
  };
  chart: {
    points: Array<{
      name: string;
      value: number;
      today?: number;
      yesterday?: number;
      todayValueMinor?: string;
      yesterdayValueMinor?: string;
    }>;
  };
  topSellers: Array<{
    id: string;
    name: string;
    store: string;
    revenueMinor: string;
    sales: number;
    initials: string;
    isUp: boolean;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    category: string;
    country: string;
    sold: number;
    revenueMinor: string;
  }>;
  bankRefunds: {
    currentBankBalanceMinor: string;
    refundedMinor: string;
  };
  settlementRequests: AdminDashboardSettlementRequest[];
};

export async function getAdminDashboard() {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch admin dashboard");
  return data.data as AdminDashboard;
}

export async function getAdminPlatformRevenue() {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard/revenue`, {
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch platform revenue");
  return data.data as { currency: string; platformRevenueMinor: string };
}

export async function approveAdminDashboardSettlementRequest(
  financialId: string,
  input: { feeMinor: string; reason: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/dashboard/settlement-requests/${financialId}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to approve settlement request");
  return data.data as { requests: AdminDashboardSettlementRequest[] };
}

export async function getAdminSettlements() {
  const response = await fetch(`${API_BASE_URL}/admin/settlements`, {
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch settlements");
  return data.data as AdminSettlementsDashboard;
}

export async function getAdminPayoutPayments() {
  const response = await fetch(`${API_BASE_URL}/admin/settlements/payments`, {
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch payout payments");
  return data.data as AdminPayoutPayment[];
}

export async function markAdminPayoutPaid(
  partnerId: string,
  input: {
    paymentMethod: string;
    transactionReference: string;
    proofFileName: string;
    note?: string;
    paidAt: string;
  },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/settlements/partners/${partnerId}/payments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to mark payout paid");
  return data.data as AdminPayoutPayment;
}

export async function approveAdminSettlementClearance(
  financialId: string,
  reason: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/settlements/items/${financialId}/approve-clearance`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ reason }),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to approve clearance");
  return data;
}

export async function updateAdminSettlementDeductions(
  financialId: string,
  input: {
    commissionRateBps?: number;
    gatewayFeeMinor?: string;
    shippingFeeMinor?: string;
    deductionMinor?: string;
    reason?: string;
  },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/settlements/items/${financialId}/deductions`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update deductions");
  return data;
}

export async function getAdminComplaints() {
  const response = await fetch(`${API_BASE_URL}/admin/complaints`, {
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch complaints");
  return data;
}

export async function updateAdminComplaint(
  complaintId: string,
  status: string,
  responseText: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/complaints/${complaintId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status, response: responseText }),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update complaint");
  return data;
}

export async function getAdminSupportTickets(params: {
  reporterType?: "PARTNER" | "BUYER";
  status?: string;
  category?: string;
  q?: string;
} = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.set(key, value);
  });
  const query = searchParams.toString();
  const response = await fetch(
    `${API_BASE_URL}/admin/support/tickets${query ? `?${query}` : ""}`,
    { credentials: "include" },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch support tickets");
  return data.data as AdminSupportTicket[];
}

export async function updateAdminSupportTicket(
  ticketId: string,
  input: { status: string; response: string; priority?: string },
) {
  const response = await fetch(`${API_BASE_URL}/admin/support/tickets/${ticketId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update support ticket");
  return data.data as AdminSupportTicket;
}

export async function loginStaff(credentials: {
  username: string;
  password: string;
}) {
  const response = await fetch(`${API_BASE_URL}/auth/staff/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
    credentials: "include", // Essential for setting the cookie
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to login");
  }

  return data;
}

let mePromise: Promise<any> | null = null;

export function getMe() {
  if (!mePromise) {
    mePromise = fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        mePromise = null;
        throw new Error(data.message || "Failed to fetch user profile");
      }
      return data;
    });
  }
  return mePromise;
}

export async function getSuperadminUsers() {
  const response = await fetch(`${API_BASE_URL}/auth/superadmin/users`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch users");
  }

  return data;
}

export async function changeUserPassword(userId: string, newPassword: string) {
  const response = await fetch(
    `${API_BASE_URL}/auth/superadmin/users/${userId}/change-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newPassword }),
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to change password");
  }

  return data;
}

export async function registerSuperadmin(adminData: any, secretKey: string) {
  const response = await fetch(`${API_BASE_URL}/auth/superadmin/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-superadmin-secret": secretKey,
    },
    body: JSON.stringify(adminData),
  });

  const data = await response.json();

  if (!response.ok) {
    if (data.errors) {
      // Extract the first validation error message if available
      const firstErrorKey = Object.keys(data.errors).filter(
        (k) => k !== "_errors",
      )[0];
      if (firstErrorKey && data.errors[firstErrorKey]._errors?.length) {
        throw new Error(data.errors[firstErrorKey]._errors[0]);
      }
    }
    throw new Error(data.message || "Failed to register superadmin");
  }

  return data;
}

export async function registerAdmin(adminData: any) {
  const response = await fetch(`${API_BASE_URL}/auth/admin/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(adminData),
    credentials: "include", // Usually need cookie if admin registration is protected, though the postman doesn't show auth, including it doesn't hurt.
  });

  const data = await response.json();

  if (!response.ok) {
    if (data.errors) {
      // Extract the first validation error message if available
      const firstErrorKey = Object.keys(data.errors).filter(
        (k) => k !== "_errors",
      )[0];
      if (firstErrorKey && data.errors[firstErrorKey]._errors?.length) {
        throw new Error(data.errors[firstErrorKey]._errors[0]);
      }
    }
    throw new Error(data.message || "Failed to register admin");
  }

  return data;
}

export async function logoutAll() {
  const response = await fetch(`${API_BASE_URL}/auth/logout-all`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to logout");
  }

  return data;
}

export async function updateAdminStatus(
  userId: string,
  status: "active" | "blocked" | "disabled",
) {
  const response = await fetch(
    `${API_BASE_URL}/auth/superadmin/users/${userId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update status");
  }

  return data;
}

export async function deleteAdminUser(userId: string) {
  const response = await fetch(
    `${API_BASE_URL}/auth/superadmin/users/${userId}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete user");
  }

  return data;
}

export async function getPartnerApplications(status?: string) {
  const query = status ? `?status=${status}` : "";
  const response = await fetch(
    `${API_BASE_URL}/admin/partner-applications${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch partner applications");
  }

  return data;
}

export async function getPartnerOperationsStats() {
  const response = await fetch(
    `${API_BASE_URL}/admin/partner-applications/stats/operations`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch partner operations stats");
  return data;
}

export async function approvePartnerApplication(
  applicationId: string,
  payload: any,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/partner-applications/${applicationId}/approve`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to approve application");
  }

  return data;
}

export async function rejectPartnerApplication(
  applicationId: string,
  payload: any,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/partner-applications/${applicationId}/reject`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to reject application");
  }

  return data;
}

export async function updateStoreStatus(
  storeId: string,
  status: string,
  reason?: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/stores/${storeId}/status`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, reason }),
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update store status");
  }

  return data;
}

export async function deleteStore(storeId: string) {
  const response = await fetch(`${API_BASE_URL}/admin/stores/${storeId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete store");
  }

  return data;
}

export async function deletePartnerApplication(applicationId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/partner-applications/${applicationId}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete application");
  }

  return data;
}

// ----------------------------------------------------------------------
// PRODUCTS API
// ----------------------------------------------------------------------

export async function getAdminProducts(status?: string) {
  const query = status ? `?status=${status}` : "";
  const response = await fetch(`${API_BASE_URL}/admin/products${query}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch products");
  return data;
}

export async function getAdminProductDetails(productId: string) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch product details");
  return data;
}

export async function approveProduct(
  productId: string,
  payload: { review_note?: string; make_active?: boolean },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to approve product");
  return data;
}

export async function rejectProduct(
  productId: string,
  payload: { rejection_reason: string; rejection_code?: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to reject product");
  return data;
}

export async function requestProductChanges(
  productId: string,
  payload: { message: string; fields_to_update?: string[] },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/request-changes`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to request product changes");
  return data;
}

export async function pauseProduct(
  productId: string,
  payload: { reason: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/pause`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to pause product");
  return data;
}

export async function resumeProduct(
  productId: string,
  payload: { review_note?: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/resume`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to resume product");
  return data;
}

export async function archiveProduct(
  productId: string,
  payload: { reason: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products/${productId}/archive`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to archive product");
  return data;
}

export async function getAdminProductsOverviewStats() {
  const response = await fetch(
    `${API_BASE_URL}/admin/products-overview/stats`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch product overview stats");
  return data;
}

export async function getAdminProductsOverviewList(
  params?: Record<string, any>,
) {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });
  }
  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await fetch(
    `${API_BASE_URL}/admin/products-overview${query}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch products overview list");
  return data;
}

export async function getAdminProductRowDetails(productId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/products-overview/${productId}/row-details`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch product row details");
  return data;
}

// ----------------------------------------------------------------------
// PRODUCT UPDATES API
// ----------------------------------------------------------------------

export async function getAdminProductUpdates(params?: Record<string, any>) {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });
  }
  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await fetch(
    `${API_BASE_URL}/admin/product-updates${query}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch product updates");
  return data;
}

export async function getAdminProductUpdateDetails(updateId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/product-updates/${updateId}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch update details");
  return data;
}

export async function approveAdminProductUpdate(
  updateId: string,
  payload: { review_note?: string; make_active?: boolean },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/product-updates/${updateId}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to approve update");
  return data;
}

export async function rejectAdminProductUpdate(
  updateId: string,
  payload: { rejection_reason: string; rejection_code?: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/product-updates/${updateId}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to reject update");
  return data;
}

// ----------------------------------------------------------------------
// RETURNS API
// ----------------------------------------------------------------------

export async function getAdminReturns(status?: string) {
  const query =
    status && status !== "ALL" ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${API_BASE_URL}/admin/returns${query}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch returns");
  return data;
}

export async function approveAdminReturn(
  returnRequestId: string,
  payload: { feeAmount?: number; adminNote?: string },
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/returns/${returnRequestId}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to approve return");
  return data;
}

export async function rejectAdminReturn(
  returnRequestId: string,
  reason: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/returns/${returnRequestId}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to reject return");
  return data;
}

export async function completeAdminReturnRefund(returnRequestId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/returns/${returnRequestId}/complete-refund`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to complete refund");
  return data;
}

// ----------------------------------------------------------------------
// FEEDBACKS API
// ----------------------------------------------------------------------

export async function getAdminFeedbacks() {
  const response = await fetch(`${API_BASE_URL}/admin/feedbacks`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch feedbacks");
  return data;
}

// ----------------------------------------------------------------------
// BUYERS/CUSTOMERS API
// ----------------------------------------------------------------------

export async function getAdminBuyers(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.set("search", search);
  const response = await fetch(
    `${API_BASE_URL}/admin/buyers?${params.toString()}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch buyers");
  return data;
}

export async function getAdminBuyerOverviewStats() {
  const response = await fetch(`${API_BASE_URL}/admin/buyers/overview/stats`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch buyer overview stats");
  return data;
}

export async function getAdminBuyerDetails(buyerId: string) {
  const response = await fetch(`${API_BASE_URL}/admin/buyers/${buyerId}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch buyer details");
  return data;
}

export async function updateAdminBuyerStatus(
  buyerId: string,
  status: "active" | "blocked" | "suspended",
  reason?: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/buyers/${buyerId}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status, reason }),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update buyer status");
  return data;
}

export async function deleteAdminBuyer(buyerId: string) {
  const response = await fetch(`${API_BASE_URL}/admin/buyers/${buyerId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to delete buyer");
  return data;
}

// Settings APIs
export async function getAdminSetting(key: string) {
  const response = await fetch(`${API_BASE_URL}/admin/settings/${key}`, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch setting");
  return data;
}

export async function updateAdminSetting(key: string, value: string) {
  const response = await fetch(`${API_BASE_URL}/admin/settings/${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ value }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to update setting");
  return data;
}

// Orders APIs
export async function getAdminOrders() {
  const response = await fetch(`${API_BASE_URL}/admin/orders`, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch orders");
  return data;
}

export async function approveAdminOrder(storeOrderId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({}),
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to approve order");
  return data;
}

export async function addTrackingInfoToOrder(
  storeOrderId: string,
  courierProvider?: string,
  trackingNumber?: string,
  trackingUrl?: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/add-tracking`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ courierProvider, trackingNumber, trackingUrl }),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to add tracking info");
  return data;
}

export async function rejectAdminOrder(
  storeOrderId: string,
  reason: string = "OTHER",
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ reason }),
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to reject order");
  return data;
}

export async function updateTrackingInfo(
  storeOrderId: string,
  courierProvider?: string,
  trackingNumber?: string,
  trackingUrl?: string,
) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/update-tracking`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ courierProvider, trackingNumber, trackingUrl }),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update tracking info");
  return data;
}

export async function markAsDelivered(storeOrderId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/mark-delivered`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({}),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to mark as delivered");
  return data;
}

export async function markOutForDelivery(storeOrderId: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/mark-out-for-delivery`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({}),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to mark as out for delivery");
  return data;
}

export async function cancelStoreOrder(storeOrderId: string, reason?: string) {
  const response = await fetch(
    `${API_BASE_URL}/admin/orders/store-orders/${storeOrderId}/cancel`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ reason }),
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to cancel order");
  return data;
}
