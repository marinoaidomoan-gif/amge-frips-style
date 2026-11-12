import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaTshirt, FaGem, FaRecycle, FaCoins, FaSearch, FaTimes, FaCheckCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api.js';
import { formatPrice } from '../lib/format.js';
import { CATEGORY_FILTERS, SORT_OPTIONS } from '../lib/admin-options.js';
import PageBanner from './PageBanner.jsx';
import StatCard from './StatCard.jsx';
import ProductForm from './ProductForm.jsx';
import ProductAdminCard from './ProductAdminCard.jsx';

const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const sorters = {
  recent: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, 'fr'),
};

export default function ProductsManager() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tous');
  const [sort, setSort] = useState('recent');
  const [editing, setEditing] = useState(null); // null | 'new' | produit
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const loadProducts = async () => {
    try {
      setProducts(await getProducts());
    } catch {
      setError('Impossible de charger les produits.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  // Panneau ouvert : Échap pour fermer, et on bloque le défilement de la page derrière
  useEffect(() => {
    if (!editing) return;
    const onKey = (e) => { if (e.key === 'Escape') setEditing(null); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [editing]);

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      const isNew = editing === 'new';
      if (isNew) await createProduct(formData, token);
      else await updateProduct(editing._id, formData, token);
      setEditing(null);
      await loadProducts();
      notify(isNew ? 'Pièce ajoutée au catalogue.' : 'Modifications enregistrées.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id, token);
      await loadProducts();
      notify('Pièce supprimée.');
    } catch {
      setError('Suppression impossible.');
    }
  };

  const counts = useMemo(() => ({
    Tous: products.length,
    Neuf: products.filter((p) => p.category === 'Neuf').length,
    Friperie: products.filter((p) => p.category === 'Friperie').length,
  }), [products]);

  const averagePrice = products.length
    ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
    : null;

  const visible = useMemo(() => {
    const q = normalize(search.trim());
    return products
      .filter((p) => category === 'Tous' || p.category === category)
      .filter((p) => !q || normalize([p.name, p.color, p.size].filter(Boolean).join(' ')).includes(q))
      .sort(sorters[sort]);
  }, [products, category, search, sort]);

  const filtersActive = search.trim() !== '' || category !== 'Tous';
  const resetFilters = () => { setSearch(''); setCategory('Tous'); };

  return (
    <>
      <PageBanner
        title="Produits"
        description={
          loading
            ? 'Chargement du catalogue...'
            : `${products.length} pièce${products.length > 1 ? 's' : ''} au catalogue`
        }
      >
        <button
          onClick={() => setEditing('new')}
          className="bg-gold text-charcoal px-5 py-2.5 uppercase tracking-[0.1em] text-xs hover:bg-gold-deep transition-colors"
        >
          + Ajouter un produit
        </button>
      </PageBanner>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard label="Pièces au catalogue" value={counts.Tous} icon={FaTshirt} />
        <StatCard label="Pièces neuves" value={counts.Neuf} icon={FaGem} />
        <StatCard label="Pièces de friperie" value={counts.Friperie} icon={FaRecycle} />
        <StatCard label="Prix moyen" value={averagePrice === null ? '—' : formatPrice(averagePrice)} icon={FaCoins} />
      </div>

      {/* Barre d'outils */}
      <div className="bg-offwhite dark:bg-charcoal-light border border-charcoal/10 dark:border-offwhite/10 p-4 mb-6 flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-offwhite/40" size={13} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, couleur ou taille"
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
          {CATEGORY_FILTERS.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className="relative px-4 py-2.5 text-xs uppercase tracking-[0.1em]"
            >
              {category === item && (
                <motion.span
                  layoutId="admin-filter-pill"
                  className="absolute inset-0 bg-gold"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className={`relative ${category === item ? 'text-charcoal' : 'text-charcoal/60 dark:text-offwhite/60'}`}>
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
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {!loading && products.length > 0 && (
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => (
            <div key={slot} className="aspect-[4/5.6] animate-pulse bg-charcoal/10 dark:bg-offwhite/10" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center text-center py-20 border border-dashed border-charcoal/20 dark:border-offwhite/20">
          <p className="font-display text-xl mb-2">Le catalogue est vide</p>
          <p className="text-sm text-charcoal/60 dark:text-offwhite/60 mb-6">Ajoutez votre première pièce pour la voir apparaître sur le site.</p>
          <button
            onClick={() => setEditing('new')}
            className="bg-gold text-charcoal px-6 py-3 uppercase tracking-[0.1em] text-xs hover:bg-gold-deep transition-colors"
          >
            + Ajouter un produit
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center text-center py-20 border border-dashed border-charcoal/20 dark:border-offwhite/20">
          <p className="font-display text-xl mb-2">Aucun résultat</p>
          <p className="text-sm text-charcoal/60 dark:text-offwhite/60 mb-6">Aucune pièce ne correspond à votre recherche.</p>
          <button
            onClick={resetFilters}
            className="border border-gold-deep dark:border-gold text-gold-deep dark:text-gold px-6 py-2.5 uppercase tracking-[0.1em] text-xs hover:bg-gold hover:text-charcoal hover:border-gold transition-colors"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.04 }}
              >
                <ProductAdminCard product={p} onEdit={() => setEditing(p)} onDelete={() => handleDelete(p._id)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Panneau latéral : ajout / modification */}
      <AnimatePresence>
        {editing && (
          <motion.div
            className="fixed inset-0 z-50 flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm" onClick={() => setEditing(null)} />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-xl h-full overflow-y-auto bg-offwhite dark:bg-charcoal-light shadow-lift p-5 sm:p-8"
            >
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gold-deep dark:text-gold mb-2">
                    {editing === 'new' ? 'Nouvelle pièce' : 'Modifier'}
                  </p>
                  <p className="font-display text-xl">
                    {editing === 'new' ? 'Ajouter au catalogue' : editing.name}
                  </p>
                </div>
                <button
                  onClick={() => setEditing(null)}
                  aria-label="Fermer"
                  className="p-2 text-charcoal/50 dark:text-offwhite/50 hover:text-charcoal dark:hover:text-offwhite"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <ProductForm
                key={editing === 'new' ? 'new' : editing._id}
                initialData={editing === 'new' ? null : editing}
                onSubmit={handleSubmit}
                onCancel={() => setEditing(null)}
                submitting={submitting}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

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