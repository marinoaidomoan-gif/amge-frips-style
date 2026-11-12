import { FaChartBar, FaTshirt, FaEnvelope, FaSignOutAlt, FaExternalLinkAlt, FaTimes } from 'react-icons/fa';

const items = [
  { key: 'dashboard', label: 'Tableau de bord', icon: FaChartBar },
  { key: 'products', label: 'Produits', icon: FaTshirt },
  { key: 'messages', label: 'Messages', icon: FaEnvelope },
];

const linkClass =
  'w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] text-offwhite/65 hover:bg-offwhite/5 hover:text-offwhite transition-colors';

export default function AdminSidebar({ active, onChange, onLogout, open, onClose }) {
  const select = (key) => {
    onChange(key);
    onClose?.();
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-charcoal/60 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-charcoal text-offwhite flex flex-col overflow-y-auto transition-transform duration-300 lg:sticky lg:inset-y-auto lg:top-0 lg:h-screen lg:self-start lg:shrink-0 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 py-7 border-b border-offwhite/10 flex items-center justify-between">
          <p className="font-display uppercase tracking-[0.1em] text-sm">
            AMGE <span className="text-gold">Frips&amp;Style</span>
          </p>
          <button onClick={onClose} aria-label="Fermer le menu" className="lg:hidden text-offwhite/65 hover:text-offwhite">
            <FaTimes size={16} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {items.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => select(key)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] transition-colors ${
                active === key ? 'bg-gold text-charcoal' : 'text-offwhite/65 hover:bg-offwhite/5 hover:text-offwhite'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </nav>

        <div className="px-3 py-6 border-t border-offwhite/10 space-y-1">
          <a href="/" target="_blank" rel="noreferrer" className={linkClass}>
            <FaExternalLinkAlt size={12} /> Voir le site
          </a>
          <button onClick={onLogout} className={linkClass}>
            <FaSignOutAlt size={14} /> Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}