import React from 'react';
import LedgerHistoryTable from './components/LedgerHistoryTable';

export default function LedgerHistoryPage() {
  return (
    <div className="min-h-screen bg-[#000] p-8 pb-12">
      <div className="max-w-[1400px] mx-auto w-full space-y-6">
        <div className="flex flex-col gap-1 px-8">
          <h1 className="text-2xl font-semibold text-white mb-20">Partner Ledger History</h1>
        </div>

        <div className="px-8">
          <LedgerHistoryTable />
        </div>
      </div>
    </div>
  );
}
