import { useState } from 'react';
import { X, ArrowRightLeft } from 'lucide-react';

export default function TransferModal({ iou, onClose, onTransfer }) {
  const [newOwner, setNewOwner] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onTransfer(iou.contractId, newOwner);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to transfer IOU');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-md border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Transfer IOU</h2>
          <button onClick={onClose} className="text-blue-300 hover:text-white p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
          <p className="text-white font-bold text-lg">{iou.currency} {iou.amount.toFixed(2)}</p>
          <p className="text-xs text-blue-300 mt-1">Contract: {iou.contractId?.substring(0, 30)}...</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1.5">New Owner Party ID</label>
            <input
              type="text"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm"
              placeholder="e.g. prakhar::122abc..."
              required
            />
            <p className="text-xs text-blue-400 mt-1">The Canton party ID of the new owner</p>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 text-white font-semibold rounded-xl transition-all shadow-lg shadow-amber-500/30 flex items-center justify-center space-x-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>{loading ? 'Transferring...' : 'Transfer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
