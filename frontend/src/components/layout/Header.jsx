import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Wallet } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white/10 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">Canton IOU</h1>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-1.5">
            <User className="w-4 h-4 text-blue-300" />
            <span className="text-sm text-blue-100 font-medium">{user?.username}</span>
          </div>
          {user?.party && (
            <div className="hidden sm:block text-xs text-blue-300 bg-white/5 px-2 py-1 rounded font-mono">
              {user.party.substring(0, 20)}...
            </div>
          )}
          <button
            onClick={logout}
            className="flex items-center space-x-1.5 text-blue-300 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
