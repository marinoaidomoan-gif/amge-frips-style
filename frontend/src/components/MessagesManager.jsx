import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaInbox, FaEnvelope, FaCalendarDay, FaCalendarWeek, FaSearch, FaTimes, FaCheckCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { getMessages, deleteMessage, setMessageRead } from '../services/api.js';
import { normalizeText } from '../lib/format.js';
import { MESSAGE_FILTERS, MESSAGE_SORT_OPTIONS } from '../lib/admin-options.js';
import PageBanner from './PageBanner.jsx';
import StatCard from './StatCard.jsx';
import MessageCard from './MessageCard.jsx';

const DAY = 24 * 60 * 60 * 1000;

export default function MessagesManager() {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tous');
  const [sort, setSort] = useState('recent');
  const [toast, setToast] = useState(null);

  const load = async () => {
    try {
      setMessages(await getMessages(token));
    } catch {
      setError('Impossible de charger les messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const notify = (text) => {
    setToast(text);
    setTimeout(() => setToast(null), 3000);
  };

  // Mise à jour immédiate de l'écran, puis synchronisation avec le serveur
  const toggleRead = async (id, read) => {
    setMessages((list) => list.map((m) => (m._id === id ? { ...m, read } : m)));
    try {
      await setMessageRead(id, read, token);
    } catch {
      setError('Mise à jour impossible.');
      load();
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMessage(id, token);
      setMessages((list) => list.filter((m) => m._id !== id));
      notify('Message supprimé.');
    } catch {
      setError('Suppression impossible.');
    }
  };

  const stats = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    return {
      total: messages.length,
      unread: messages.filter((m) => !m.read).length,
      today: messages.filter((m) => new Date(m.createdAt).getTime() >= startOfToday).length,
      week: messages.filter((m) => now - new Date(m.createdAt).getTime() <= 7 * DAY).length,
    };
  }, [messages]);

  const counts = { Tous: stats.total, 'Non lus': stats.unread, Lus: stats.total - stats.unread };

  const visible = useMemo(() => {
    const q = normalizeText(search.trim());
    return messages
      .filter((m) => filter === 'Tous' || (filter === 'Non lus' ? !m.read : m.read))
      .filter((m) => !q || normalizeText([m.name, m.email, m.phone, m.body].filter(Boolean).join(' ')).includes(q))
      .sort((a, b) =>
        sort === 'recent'
          ? new Date(b.createdAt) - new Date(a.createdAt)
          : new Date(a.createdAt) - new Date(b.createdAt)
      );
  }, [messages, filter, search, sort]);

  const filtersActive = search.trim() !== '' || filter !== 'Tous';
  const resetFilters = () => { setSearch(''); setFilter('Tous'); };

  return (
    <>
      <PageBanner
        title="Messages"
        description={
          loading
            ? 'Chargement de la boîte de réception...'
            : stats.unread > 0
              ? `${stats.unread} message${stats.unread > 1 ? 's' : ''} non lu${stats.unread > 1 ? 's' : ''} sur ${stats.total}`
              : stats.total > 0
                ? 'Tous les messages ont été lus.'
                : 'Aucun message reçu pour le moment.'
        }
      />

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard label="Messages reçus" value={stats.total} icon={FaInbox} />
        <StatCard label="Non lus" value={stats.unread} icon={FaEnvelope} />
        <StatCard label="Aujourd'hui" value={stats.today} icon={FaCalendarDay} />
        <StatCard label="7 derniers jours" value={stats.week} icon={FaCalendarWeek} />
      </div>

      {/* Barre d'outils */}
      <div className="bg-offwhite dark:bg-charcoal-light border border-charcoal/10 dark:border-offwhite/10 p-4 mb-6 flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-offwhite/40" size={13} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, e-mail, téléphone ou contenu"
            className="w-full pl-11 pr-10 py-2.5 border border-charcoal/15 dark:border-offwhite/20 bg-transparent focus:outline-none focus:border-gold text-sm placeholder:text-charcoal/35 dark:placeholder:text-offwhite/35"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Effacer la recherche"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-offwhite/40 hover:text-charcoal dark:hover:text-offwhite"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        <div className="flex items-center border border-charcoal/10 dark:border-offwhite/10">
          {MESSAGE_FILTERS.map((item) => (
            <button key={item} onClick={() => setFilter(item)} className="relative px-4 py-2.5 text-xs uppercase tracking-[0.1em]">
              {filter === item && (
                <motion.span
                  layoutId="message-filter-pill"
                  className="absolute inset-0 bg-gold"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className={`relative ${filter === item ? 'text-charcoal' : 'text-charcoal/60 dark:text-offwhite/60'}`}>
                {item} <span className="opacity-60">{counts[item]}</span>
              </span>
            </button>
          ))}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Trier"
          className="px-3 py-2.5 border border-charcoal/15 dark:border-offwhite/20 bg-offwhite dark:bg-charcoal-light text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-gold"
        >
          {MESSAGE_SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {!loading && messages.length > 0 && (
        <div className="flex items-center justify-between mb-5 text-xs uppercase tracking-[0.1em] text-charcoal/50 dark:text-offwhite/50">
          <p>{visible.length} résultat{visible.length > 1 ? 's' : ''}</p>
          {filtersActive && (
            <button onClick={resetFilters} className="text-gold-deep dark:text-gold hover:underline">
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}

      {/* Liste */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((slot) => (
            <div key={slot} className="h-36 animate-pulse bg-charcoal/10 dark:bg-offwhite/10" />
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center text-center py-20 border border-dashed border-charcoal/20 dark:border-offwhite/20">
          <p className="font-display text-xl mb-2">Aucun message</p>
          <p className="text-sm text-charcoal/60 dark:text-offwhite/60">
            Les messages envoyés depuis le formulaire de contact du site apparaîtront ici.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center text-center py-20 border border-dashed border-charcoal/20 dark:border-offwhite/20">
          <p className="font-display text-xl mb-2">Aucun résultat</p>
          <p className="text-sm text-charcoal/60 dark:text-offwhite/60 mb-6">Aucun message ne correspond à votre recherche.</p>
          <button
            onClick={resetFilters}
            className="border border-gold-deep dark:border-gold text-gold-deep dark:text-gold px-6 py-2.5 uppercase tracking-[0.1em] text-xs hover:bg-gold hover:text-charcoal hover:border-gold transition-colors"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <motion.div layout className="space-y-4">
          <AnimatePresence mode="popLayout">
            {visible.map((m, i) => (
              <motion.div
                key={m._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.04 }}
              >
                <MessageCard
                  message={m}
                  onToggleRead={(read) => toggleRead(m._id, read)}
                  onDelete={() => handleDelete(m._id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 bg-charcoal text-offwhite px-5 py-3 shadow-lift text-sm"
          >
            <FaCheckCircle className="text-gold" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}