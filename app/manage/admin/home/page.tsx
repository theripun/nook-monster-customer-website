"use client";

import { useEffect, useState } from "react";
import {
  approveAdminDashboardSettlementRequest,
  getAdminDashboard,
  type AdminDashboard,
  type AdminDashboardSettlementRequest,
} from "@/lib/api/admin-api";
import BalanceHeader from "./components/widgets/BalanceHeader";
import CurrencyRates from "./components/widgets/CurrencyRates";
import CreditCard from "./components/widgets/CreditCard";
import ActivitiesChart from "./components/widgets/ActivitiesChart";
import PromoCard from "./components/widgets/PromoCard";
import SavingWallet from "./components/widgets/SavingWallet";
import RecentTransactions from "./components/widgets/RecentTransactions";

export default function AdminHomePage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [requests, setRequests] = useState<AdminDashboardSettlementRequest[]>(
    [],
  );

  useEffect(() => {
    let mounted = true;
    getAdminDashboard()
      .then((data) => {
        if (!mounted) return;
        setDashboard(data);
        setRequests(data.settlementRequests);
      })
      .catch(() => {
        if (!mounted) return;
        setDashboard(null);
        setRequests([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const approveRequest = async (
    financialId: string,
    input: { feeMinor: string; reason: string },
  ) => {
    const result = await approveAdminDashboardSettlementRequest(
      financialId,
      input,
    );
    setRequests(result.requests);
    const fresh = await getAdminDashboard();
    setDashboard(fresh);
    setRequests(fresh.settlementRequests);
  };

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 pb-12">
      <BalanceHeader
        data={dashboard}
        settlementRequests={requests}
        onApproveSettlementRequest={approveRequest}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-8">
        {/* Left Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <CurrencyRates data={dashboard?.ordersOverview} currency={dashboard?.currency} />
          <CreditCard sellers={dashboard?.topSellers} currency={dashboard?.currency} />
        </div>

        {/* Middle Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <ActivitiesChart
            points={dashboard?.chart.points}
            currency={dashboard?.currency}
          />
          <PromoCard />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <SavingWallet data={dashboard?.bankRefunds} currency={dashboard?.currency} />
          <RecentTransactions products={dashboard?.topProducts} currency={dashboard?.currency} />
        </div>
      </div>
    </div>
  );
}
