// Individual transaction card
import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Copy } from 'lucide-react';
import { formatAddress, formatNumber, formatCurrency, formatRelativeTime, getTransactionTypeColor, copyToClipboard } from '../../utils/formatters';

const TransactionCard = ({ transaction }) => {
  const isOutgoing = transaction.type === 'outgoing';
  const Icon = isOutgoing ? ArrowUpRight : ArrowDownLeft;

  const handleCopy = async (text, type) => {
    const success = await copyToClipboard(text);
    if (success) {
      // You could add a toast notification here
      console.log(`${type} copied to clipboard`);
    }
  };

  return (
    <div className="card hover:border-blue-500/30 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${isOutgoing ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
            <Icon className={`w-5 h-5 ${isOutgoing ? 'text-red-400' : 'text-green-400'}`} />
          </div>
          
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-white font-medium">
                {formatNumber(transaction.value)} ETH
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${getTransactionTypeColor(transaction.type)}`}>
                {transaction.type}
              </span>
            </div>
            <span className="text-slate-400 text-sm">
              {formatCurrency(transaction.valueUSD)}
            </span>
          </div>
        </div>

        {transaction.isSignificant && (
          <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-medium rounded">
            🐋 Whale
          </span>
        )}
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">From:</span>
          <button
            onClick={() => handleCopy(transaction.from, 'From address')}
            className="text-slate-300 hover:text-white flex items-center space-x-1 group"
          >
            <span className="font-mono">{formatAddress(transaction.from)}</span>
            <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-500">To:</span>
          <button
            onClick={() => handleCopy(transaction.to, 'To address')}
            className="text-slate-300 hover:text-white flex items-center space-x-1 group"
          >
            <span className="font-mono">{formatAddress(transaction.to)}</span>
            <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-700">
          <span className="text-slate-500">Time:</span>
          <span className="text-slate-400">{formatRelativeTime(transaction.timestamp)}</span>
        </div>
      </div>
    </div>
  );
};

export default TransactionCard;