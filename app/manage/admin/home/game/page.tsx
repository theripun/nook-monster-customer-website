import React from 'react';
import FlippyGame from './components/FlippyGame';

export default function GamePage() {
  return (
    <div className="w-full h-screen bg-[#000] overflow-hidden flex flex-col relative">
      <FlippyGame />
    </div>
  );
}
