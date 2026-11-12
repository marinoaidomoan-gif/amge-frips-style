import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import MessagesList from '../components/MessagesList.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import DashboardOverview from '../components/DashboardOverview.jsx';
import ProductsManager from '../components/ProductsManager.jsx';

const titles = { dashboard: 'Tableau de bord', messages: 'Messages' };

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [view, setView] = useState('dashboard');

  return (
    <div className="flex">
      <AdminSidebar active={view} onChange={setView} onLogout={logout} />

      <main className="flex-1 px-8 py-8 bg-blush-soft/40 dark:bg-charcoal min-h-screen">
        {view !== 'products' && (
          <p className="font-display uppercase tracking-[0.04em] text-xl mb-8">{titles[view]}</p>
        )}

        {view === 'dashboard' && <DashboardOverview onNavigate={setView} />}
        {view === 'products' && <ProductsManager />}
        {view === 'messages' && <MessagesList />}
      </main>
    </div>
  );
}