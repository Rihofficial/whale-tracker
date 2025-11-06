// List of monitored wallets
import React, { useState, useEffect } from 'react';
import { Wallet, Plus } from 'lucide-react';
import WalletCard from './WalletCard';
import AddWalletModal from './AddWalletModal';
import LoadingSpinner from '../common/LoadingSpinner';
import apiService from '../../services/api';

const WalletList = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchWallets = async () => {
    try {
      setLoading(true);
      const response = await apiService.getWallets();
      setWallets(response.data);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  const handleDeleteWallet = async (address) => {
    if (!confirm('Stop monitoring this wallet?')) return;

    try {
      await apiService.deleteWallet(address);
      await fetchWallets(); // Refresh list
    } catch (error) {
      console.error('Error deleting wallet:', error);
    }
  };

  const handleWalletAdded = () => {
    fetchWallets(); // Refresh list
  };

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Wallet className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Monitored Whales</h2>
              <p className="text-slate-400 text-sm">{wallets.length} active</p>
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {loading ? (
            <LoadingSpinner size="small" text="" />
          ) : wallets.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 mb-2">No wallets yet</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                Add your first whale wallet
              </button>
            </div>
          ) : (
            wallets.map((wallet) => (
              <WalletCard
                key={wallet.address}
                wallet={wallet}
                onDelete={handleDeleteWallet}
              />
            ))
          )}
        </div>
      </div>

      <AddWalletModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onWalletAdded={handleWalletAdded}
      />
    </>
  );
};

export default WalletList;