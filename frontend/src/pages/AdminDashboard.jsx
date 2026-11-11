import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api.js';
import ProductForm from '../components/ProductForm.jsx';
import ProductAdminCard from '../components/ProductAdminCard.jsx';
import MessagesList from '../components/MessagesList.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import DashboardOverview from '../components/DashboardOverview.jsx';
import PageBanner from '../components/PageBanner.jsx';

const titles = { dashboard: 'Tableau de bord', products: 'Produits', messages: 'Messages' };

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const [view, setView] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try { setProducts(await getProducts()); } catch { setError('Impossible de charger les produits.'); } finally { setLoading(false); }
  };

  useEffect(() => { if (view === 'products') loadProducts(); }, [view]);

  const startEditing = (value) => {
    setEditing(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing === 'new') await createProduct(formData, token);
      else await updateProduct(editing._id, formData, token);
      setEditing(null);
      await loadProducts();
    } catch (err) { setError(err.message); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteProduct(id, token); await loadProducts(); } catch { setError('Suppression impossible.'); }
  };

  return (
    <div className="flex">
      <AdminSidebar active={view} onChange={setView} onLogout={logout} />

      <main className="flex-1 px-8 py-8 bg-blush-soft/40 dark:bg-charcoal min-h-screen">
        {view !== 'products' && (
          <p className="font-display uppercase tracking-[0.04em] text-xl mb-8">{titles[view]}</p>
        )}

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

        {view === 'dashboard' && <DashboardOverview onNavigate={setView} />}
        {view === 'messages' && <MessagesList />}

        {view === 'products' && (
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
                onClick={() => startEditing('new')}
                className="bg-gold text-charcoal px-5 py-2.5 uppercase tracking-[0.1em] text-xs hover:bg-gold-deep transition-colors"
              >
                + Ajouter un produit
              </button>
            </PageBanner>

            {editing && (
              <div className="mb-10 p-6 border border-charcoal/10 dark:border-offwhite/10 bg-offwhite dark:bg-charcoal-light">
                <p className="font-display text-lg mb-4">
                  {editing === 'new' ? 'Nouveau produit' : `Modifier : ${editing.name}`}
                </p>
                <ProductForm
                  initialData={editing === 'new' ? null : editing}
                  onSubmit={handleSubmit}
                  onCancel={() => setEditing(null)}
                  submitting={submitting}
                />
              </div>
            )}

            {loading ? null : products.length === 0 ? (
              <p className="text-charcoal/60 dark:text-offwhite/60">Aucun produit pour le moment.</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {products.map((p) => (
                  <ProductAdminCard
                    key={p._id}
                    product={p}
                    onEdit={() => startEditing(p)}
                    onDelete={() => handleDelete(p._id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}