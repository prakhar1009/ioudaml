import { useState } from 'react';
import { ArrowRightLeft, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function IOUList({ title, ious, onRepay, onTransfer, role }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <span className="bg-blue-500/20 text-blue-300 text-xs font-bold px-2.5 py-1 rounded-full">
            {ious.length}
          </span>
        </div>
        {expanded ? <ChevronUp className="w-5 h-5 text-blue-300" /> : <ChevronDown className="w-5 h-5 text-blue-300" />}
      </button>

      {expanded && (
        <div className="divide-y divide-white/5">
          {ious.map((iou) => (
            <IOUCard key={iou.contractId} iou={iou} onRepay={onRepay} onTransfer={onTransfer} role={role} />
          ))}
        </div>
      )}
    </div>
  );
}

function IOUCard({ iou, onRepay, onTransfer, role }) {
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const handleRepay = async () => {
    setLoading(true);
    setActionMsg('');
    try {
      await onRepay(iou.contractId);
      setActionMsg('Repaid successfully!');
    } catch (err) {
      setActionMsg('Failed to repay');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 py-4 hover:bg-white/5 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <span className="text-2xl font-bold text-white">
              {iou.currency} {iou.amount.toFixed(2)}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              role === 'issuer'
                ? 'bg-red-500/20 text-red-300'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}>
              {role === 'issuer' ? 'You Owe' : 'Owed to You'}
            </span>
          </div>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-blue-300">
              <span className="text-blue-400">Issuer:</span>{' '}
              <span className="font-mono">{iou.issuer?.substring(0, 30)}...</span>
            </p>
            <p className="text-xs text-blue-300">
              <span className="text-blue-400">Owner:</span>{' '}
              <span className="font-mono">{iou.owner?.substring(0, 30)}...</span>
            </p>
            <p className="text-xs text-blue-400 font-mono">
              ID: {iou.contractId?.substring(0, 20)}...
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {actionMsg && (
            <span className={`text-xs ${actionMsg.includes('success') ? 'text-emerald-400' : 'text-red-400'}`}>
              {actionMsg}
            </span>
          )}
          {role === 'owner' && (
            <button
              onClick={() => onTransfer(iou)}
              disabled={loading}
              className="flex items-center space-x-1.5 px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg transition-colors text-sm border border-amber-500/20"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Transfer</span>
            </button>
          )}
          {role === 'issuer' && (
            <button
              onClick={handleRepay}
              disabled={loading}
              className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-lg transition-colors text-sm border border-emerald-500/20"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{loading ? 'Repaying...' : 'Repay'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
