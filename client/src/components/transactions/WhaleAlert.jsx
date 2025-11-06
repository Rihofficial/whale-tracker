// Whale alert notification component
import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { formatAddress, formatNumber, formatCurrency } from '../../utils/formatters';

const WhaleAlert = ({ alert }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    // Stop animation after 3 seconds
    const animationTimer = setTimeout(() => setIsAnimating(false), 3000);
    
    // Auto-dismiss after 10 seconds
    const dismissTimer = setTimeout(() => setIsVisible(false), 10000);

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(dismissTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={`card border-2 border-yellow-500/50 bg-yellow-500/10 ${isAnimating ? 'animate-pulse-slow' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4 flex-1">
          <div className="bg-yellow-500/20 p-3 rounded-lg">
            <AlertCircle className="w-6 h-6 text-yellow-400" />
          </div>

          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-bold text-white">🚨 Whale Alert!</h3>
              <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs font-medium rounded">
                LIVE
              </span>
            </div>

            <p className="text-slate-300 mb-3">{alert.message}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500 block mb-1">Amount:</span>
                <span className="text-white font-medium">
                  {formatNumber(alert.transaction.value)} ETH
                </span>
                <span className="text-slate-400 text-xs ml-2">
                  ({formatCurrency(alert.transaction.valueUSD)})
                </span>
              </div>

              <div>
                <span className="text-slate-500 block mb-1">Wallet:</span>
                <span className="text-slate-300 font-mono text-xs">
                  {alert.wallet.label || formatAddress(alert.wallet.address)}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block mb-1">From:</span>
                <span className="text-slate-300 font-mono text-xs">
                  {formatAddress(alert.transaction.from)}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block mb-1">To:</span>
                <span className="text-slate-300 font-mono text-xs">
                  {formatAddress(alert.transaction.to)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsVisible(false)}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default WhaleAlert;