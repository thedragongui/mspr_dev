import { Link, useLocation } from 'react-router';
import { Bell, Coffee, Settings } from 'lucide-react';

export default function Header() {
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shrink-0">
            <Coffee className="text-white" size={20} />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-lg leading-tight">FutureKawa</div>
            <div className="text-xs text-gray-500">Système de Gestion des Stocks</div>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/"
            className={`text-sm font-semibold ${isDashboard ? 'text-orange-600' : 'text-gray-500 hover:text-gray-800'}`}
          >
            Dashboard
          </Link>
          <div className="w-px h-5 bg-gray-200" />
          <button className="relative p-1 text-gray-500 hover:text-gray-800 transition-colors">
            <Bell size={20} />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <button className="p-1 text-gray-500 hover:text-gray-800 transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
