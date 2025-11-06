// Header component
import React from 'react';
import { Activity } from 'lucide-react';

const Header = ({ isConnected }) => {
  return (
   <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
  <div className="container mx-auto px-4 sm:px-6 py-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2 sm:space-x-3">
        <div className="bg-blue-500/20 p-1.5 sm:p-2 rounded-lg">
          <span className="text-2xl sm:text-3xl">🐋</span>
        </div>
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-white">Whale Tracker</h1>
          <p className="text-slate-400 text-xs sm:text-sm hidden sm:block">
            Real-time crypto whale monitoring
          </p>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 sm:space-x-4">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
          <span className="text-slate-400 text-xs sm:text-sm">
            {isConnected ? 'Live' : 'Off'}
          </span>
        </div>
      </div>
    </div>
  </div>
</header>
  );
};

export default Header;