import React from 'react';
import PhoneBookList from './components/PhoneBookList';

export default function PhoneBookPage() {
  return (
    <div className="min-h-screen bg-[#000] p-8 pb-12">
      <div className="max-w-[1400px] mx-auto w-full space-y-6">
        <div className="flex flex-col gap-1 px-8">
          <h1 className="text-2xl font-semibold text-white mb-2">Team Directory</h1>
          {/* <p className="text-[#888] text-sm">Contact information and important messages from the Nook team.</p> */}
        </div>

        <div className="px-8">
          <PhoneBookList />
        </div>
      </div>
    </div>
  );
}
