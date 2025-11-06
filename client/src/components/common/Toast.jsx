// Toast notification component
import React, { useEffect } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-400" />,
    error: <XCircle className="w-5 h-5 text-red-400" />,
    info: <Info className="w-5 h-5 text-blue-400" />,
  };

  const colors = {
    success: 'bg-green-500/20 border-green-500/50',
    error: 'bg-red-500/20 border-red-500/50',
    info: 'bg-blue-500/20 border-blue-500/50',
  };

  return (
    <div className={`fixed top-4 right-4 z-50 ${colors[type]} border rounded-lg p-4 flex items-center space-x-3 max-w-md animate-slide-in`}>
      {icons[type]}
      <p className="text-white flex-1">{message}</p>
      <button onClick={onClose} className="text-slate-400 hover:text-white">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Toast;