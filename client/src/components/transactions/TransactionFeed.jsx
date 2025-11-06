// Live transaction feed
import React, { useState } from 'react';
import { Activity, Filter } from 'lucide-react';
import TransactionCard from './TransactionCard';

const TransactionFeed = ({ transactions }) => {
  const [filter, setFilter] = useState('all'); // 'all', 'significant', 'incoming', 'outgoing'

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    if (filter === 'significant') return tx.isSignificant;
    return tx.type === filter;
  });

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Activity className="w-6 h-6 text-blue-400" />
          <div>
            <h2 className="text-xl font-bold text-white">Live Transaction Feed</h2>
            <p className="text-slate-400 text-sm">{filteredTransactions.length} transactions</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-700 text-white px-3 py-1.5 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Transactions</option>
            <option value="significant">🐋 Whales Only</option>
            <option value="incoming">Incoming</option>
            <option value="outgoing">Outgoing</option>
          </select>
        </div>
      </div>

      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No transactions yet</p>
            <p className="text-slate-500 text-sm mt-1">Waiting for whale movements...</p>
          </div>
        ) : (
          filteredTransactions.map((tx) => (
            <TransactionCard key={tx.hash} transaction={tx} />
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionFeed;