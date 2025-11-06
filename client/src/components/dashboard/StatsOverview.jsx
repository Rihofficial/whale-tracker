// Stats overview component
import React from 'react';
import { Wallet, TrendingUp, DollarSign, Activity } from 'lucide-react';
import StatCard from '../common/StatCard';

const StatsOverview = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Active Whales"
        value={stats.totalWallets || 0}
        subtitle="Monitored wallets"
        icon={Wallet}
      />
      
      <StatCard
        title="Total Balance"
        value={stats.totalBalance || 0}
        subtitle={`≈ ${stats.totalValueUSD || 0} USD`}
        icon={DollarSign}
      />
      
      <StatCard
        title="Transactions"
        value={stats.totalTransactions || 0}
        subtitle={`${stats.significantTransactions || 0} significant`}
        icon={Activity}
      />
      
      <StatCard
        title="ETH Price"
        value={stats.ethPrice || 0}
        subtitle="Current price"
        icon={TrendingUp}
        isCurrency={true}
      />
    </div>
  );
};

export default StatsOverview;