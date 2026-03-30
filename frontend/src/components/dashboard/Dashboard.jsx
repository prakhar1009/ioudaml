import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useIOUs } from '../../hooks/useIOUs';
import { systemAPI } from '../../services/api';
import Header from '../layout/Header';
import IOUList from './IOUList';
import CreateIOUModal from './CreateIOUModal';
import TransferModal from './TransferModal';
import { Plus, RefreshCw, TrendingUp, TrendingDown, FileText, Activity } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const { ious, loading, error, notice, fetchIOUs, createIOU, transferIOU, repayIOU } = useIOUs();
  const [showCreate, setShowCreate] = useState(false);
  const [transferTarget, setTransferTarget] = useState(null);
  const [health, setHealth] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    systemAPI.health().then(res => setHealth(res.data)).catch(() => {});
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchIOUs();
    setTimeout(() => setRefreshing(false), 500);
  };

  const issuedIOUs = ious.filter(i => i.role === 'issuer');
  const ownedIOUs = ious.filter(i => i.role === 'owner');
  const totalIssued = issuedIOUs.reduce((sum, i) => sum + i.amount, 0);
  const totalOwned = ownedIOUs.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={FileText} label="Total IOUs" value={ious.length} color="blue" />
          <StatCard icon={TrendingDown} label="You Owe" value={`$${totalIssued.toFixed(2)}`} color="red" />
          <StatCard icon={TrendingUp} label="Owed to You" value={`$${totalOwned.toFixed(2)}`} color="emerald" />
          <StatCard
            icon={Activity}
            label="Canton"
            value={health?.canton?.connected ? 'Connected' : 'Offline'}
            color={health?.canton?.connected ? 'emerald' : 'amber'}
          />
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Your IOUs</h2>
            <p className="text-blue-300 text-sm mt-1">
              Logged in as <span className="font-semibold text-blue-200">{user?.username}</span>
              {user?.party && <span className="text-blue-400 ml-1">(party allocated)</span>}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleRefresh}
              className="flex items-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/10"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-sm">Refresh</span>
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all shadow-lg shadow-blue-500/30"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-semibold">Create IOU</span>
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Canton Notice */}
        {notice && (
          <div className="bg-amber-500/15 border border-amber-400/30 text-amber-200 px-4 py-3 rounded-xl mb-6 text-sm flex items-start space-x-3">
            <Activity className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold text-amber-100">Canton Network Not Connected</p>
              <p className="mt-1">{notice}</p>
              <p className="mt-2 text-amber-300 text-xs">
                To enable full IOU operations: start Canton Network, then register a new account.
              </p>
            </div>
          </div>
        )}

        {/* IOU Lists */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-400 border-t-transparent"></div>
          </div>
        ) : ious.length === 0 ? (
          <EmptyState onCreateClick={() => setShowCreate(true)} hasParty={!!user?.party} />
        ) : (
          <div className="space-y-8">
            {issuedIOUs.length > 0 && (
              <IOUList
                title="IOUs You Issued (You Owe)"
                ious={issuedIOUs}
                onRepay={repayIOU}
                onTransfer={(iou) => setTransferTarget(iou)}
                role="issuer"
              />
            )}
            {ownedIOUs.length > 0 && (
              <IOUList
                title="IOUs You Own (Owed to You)"
                ious={ownedIOUs}
                onRepay={repayIOU}
                onTransfer={(iou) => setTransferTarget(iou)}
                role="owner"
              />
            )}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateIOUModal
          onClose={() => setShowCreate(false)}
          onCreate={createIOU}
        />
      )}

      {transferTarget && (
        <TransferModal
          iou={transferTarget}
          onClose={() => setTransferTarget(null)}
          onTransfer={transferIOU}
        />
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/20 text-blue-400',
    red: 'from-red-500/20 to-red-600/10 border-red-500/20 text-red-400',
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20 text-emerald-400',
    amber: 'from-amber-500/20 to-amber-600/10 border-amber-500/20 text-amber-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-5`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-blue-300 text-xs font-medium uppercase tracking-wider">{label}</p>
          <p className="text-white text-2xl font-bold mt-1">{value}</p>
        </div>
        <Icon className={`w-8 h-8 opacity-60 ${colors[color].split(' ').pop()}`} />
      </div>
    </div>
  );
}

function EmptyState({ onCreateClick, hasParty }) {
  return (
    <div className="text-center py-20">
      <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <FileText className="w-10 h-10 text-blue-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">No IOUs Yet</h3>
      <p className="text-blue-300 mb-6 max-w-sm mx-auto">
        {hasParty
          ? 'Create your first IOU to get started with privacy-preserving debt tracking.'
          : 'Canton Network is not connected. Start Canton and re-register to allocate a party.'}
      </p>
      {hasParty && (
        <button
          onClick={onCreateClick}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/30"
        >
          Create Your First IOU
        </button>
      )}
    </div>
  );
}
