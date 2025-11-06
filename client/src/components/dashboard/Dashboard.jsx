// Main dashboard component
import React from 'react';
import StatsOverview from './StatsOverview';
import TransactionFeed from '../transactions/TransactionFeed';
import WhaleAlert from '../transactions/WhaleAlert';
import WalletList from '../wallets/WalletList';
import LoadingSpinner from '../common/LoadingSpinner';
import { useWhaleData } from '../../hooks/useWhaleData';

const Dashboard = () => {
  const { stats, transactions, whaleAlerts, loading, isConnected } = useWhaleData();

  if (loading) {
    return <LoadingSpinner size="large" text="Loading whale data..." />;
  }

  return (
    <div className="space-y-8">
      {/* Whale Alerts */}
      {whaleAlerts.length > 0 && (
        <div className="space-y-4">
          {whaleAlerts.map((alert, index) => (
            <WhaleAlert key={index} alert={alert} />
          ))}
        </div>
      )}

      {/* Stats Overview */}
      <StatsOverview stats={stats} />

      {/* Main Content Grid */}
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
  {/* Transaction Feed */}
  <div className="xl:col-span-2 order-2 xl:order-1">
    <TransactionFeed transactions={transactions} />
  </div>

  {/* Wallet List */}
  <div className="xl:col-span-1 order-1 xl:order-2">
    <WalletList />
  </div>
</div>
    </div>
  );
};

export default Dashboard;