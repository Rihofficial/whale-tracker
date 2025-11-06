// Stat card component for dashboard
import React from 'react';
import { formatNumber, formatCurrency } from '../../utils/formatters';

const StatCard = ({ title, value, subtitle, icon: Icon, trend, isCurrency = false }) => {
  const formattedValue = isCurrency ? formatCurrency(value) : formatNumber(value);

  return (
    <div className="card hover:border-blue-500/50 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-white mb-1">{formattedValue}</h3>
          {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="bg-blue-500/20 p-3 rounded-lg">
            <Icon className="w-6 h-6 text-blue-400" />
          </div>
        )}
      </div>
      
      {trend && (
        <div className={`mt-3 text-sm ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
};

export default StatCard;