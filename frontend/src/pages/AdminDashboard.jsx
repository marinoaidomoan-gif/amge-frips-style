import { useState } from 'react';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import DashboardOverview from '../components/DashboardOverview.jsx';
import ProductsManager from '../components/ProductsManager.jsx';
import MessagesManager from '../components/MessagesManager.jsx';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [view, setView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex">
      <AdminSidebar
        active={view}
        onChange={setView}
        onLogout={logout}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      {/* min-w-0 : sans lui, les graphiques et grilles débordent de l'écran dans un conteneur flex */}
      <div className="flex-1 min-w-0 min-h-screen bg-blush-soft/40 dark:bg-charcoal">
        <div className="lg:hidden sticky top-0 z-20 flex items-center gap-4 px-4 py-3 bg-charcoal text-offwhite">
          <button onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" className="p-1">
            <FaBars size={18} />
          </button>
          <p className="font-display uppercase tracking-[0.1em] text-sm">
            AMGE <span className="text-gold">Frips&amp;Style</span>
          </p>
        </div>

        <main className="px-4 py-6 sm:px-8 sm:py-8">
          {view === 'dashboard' && (
            <>
              <p className="font-display uppercase tracking-[0.04em] text-xl mb-8">Tableau de bord</p>
              <DashboardOverview onNavigate={setView} />
            </>
          )}
          {view === 'products' && <ProductsManager />}
          {view === 'messages' && <MessagesManager />}
        </main>
      </div>
    </div>
  );
}