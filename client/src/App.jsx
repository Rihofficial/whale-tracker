import React from 'react';
import Header from './components/common/Header';
import Dashboard from './components/dashboard/Dashboard';
import ErrorBoundary from './components/common/ErrorBoundary';
import { useSocket } from './hooks/useSocket';

function App() {
  const { isConnected } = useSocket();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-900">
        <Header isConnected={isConnected} />
        
        <main className="container mx-auto px-6 py-8">
          <Dashboard />
        </main>

        <footer className="bg-slate-800 border-t border-slate-700 mt-12">
          <div className="container mx-auto px-6 py-6 text-center text-slate-400 text-sm">
            <p>🐋 Whale Tracker - Real-time crypto whale monitoring</p>
            <p className="mt-2">Built with React, Node.js, Socket.io & Tailwind CSS</p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;