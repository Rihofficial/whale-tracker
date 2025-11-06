// Individual wallet card
import React from 'react';
import { Wallet, TrendingUp, ExternalLink, Trash2 } from 'lucide-react';
import { formatAddress, formatNumber, formatCurrency } from '../../utils/formatters';

const WalletCard = ({ wallet, onDelete }) => {
  const handleViewOnEtherscan = () => {
    window.open(`https://etherscan.io/address/${wallet.address}`, '_blank');
  };

  return (
    <div className="card hover:border-blue-500/30 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-500/20 p-2 rounded-lg">
            <Wallet className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-white font-medium">{wallet.label}</h3>
            <span className="text-slate-400 text-sm font-mono">
              {formatAddress(wallet.address)}
            </span>
          </div>
        </div>

        {wallet.isActive && (
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-white">
            {formatNumber(wallet.balance)}
          </span>
          <span className="text-slate-400">ETH</span>
        </div>
        <div className="text-slate-500 text-sm">
          Last checked: {new Date(wallet.lastChecked).toLocaleTimeString()}
        </div>
      </div>

      <div className="flex items-center space-x-2 pt-3 border-t border-slate-700">
        <button
          onClick={handleViewOnEtherscan}
          className="flex-1 btn-secondary text-sm py-2 flex items-center justify-center space-x-2"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Etherscan</span>
        </button>

        <button
          onClick={() => onDelete(wallet.address)}
          className="btn-secondary text-sm py-2 px-4 hover:bg-red-600 hover:border-red-500 flex items-center space-x-2"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default WalletCard;