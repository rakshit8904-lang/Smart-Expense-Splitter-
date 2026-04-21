import React, { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ExpensesPage from './pages/ExpensesPage';
import BalancesPage from './pages/BalancesPage';

const TABS = ['dashboard', 'expenses', 'balances'];

function AppInner() {
  const { fetchGroups } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { fetchGroups(); }, [fetchGroups]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-cool">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative z-30 h-full w-72 flex-shrink-0
        transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top nav */}
        <header className="bg-white border-b border-slate-border px-6 py-4 flex items-center gap-4 flex-shrink-0">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-slate-cool transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon />
          </button>

          <div className="flex gap-1 bg-slate-cool rounded-xl p-1">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-sm font-display font-semibold capitalize transition-all duration-150
                  ${activeTab === tab
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-gray-500 hover:text-ink'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:block text-xs font-mono text-gray-400">SplitSmart v1.0</span>
            <div className="w-2 h-2 rounded-full bg-sage animate-pulse" />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard'  && <Dashboard />}
          {activeTab === 'expenses'   && <ExpensesPage />}
          {activeTab === 'balances'   && <BalancesPage />}
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          className: 'font-body text-sm',
          style: { borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' },
        }}
      />
    </div>
  );
}

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
