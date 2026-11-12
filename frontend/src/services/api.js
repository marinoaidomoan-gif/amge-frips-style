const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const ASSET_URL = API_URL.replace('/api', '');

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

// fetch pour les routes protégées : un 401 déclenche la déconnexion automatique
async function authFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (res.status === 401) onUnauthorized();
  return res;
}

export const getProducts = async (category) => {
  const query = category ? `?category=${category}` : '';
  const res = await fetch(`${API_URL}/products${query}`);
  return res.json();
};

export const getProductById = async (id) => {
  const res = await fetch(`${API_URL}/products/${id}`);
  return res.json();
};

export const loginAdmin = async (username, password) => {
  const res = await fetch(`${API_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Connexion échouée.');
  }
  return res.json();
};

export const getMe = async (token) => {
  const res = await authFetch(`${API_URL}/admin/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Session invalide.');
  return res.json();
};

export const createProduct = async (formData, token) => {
  const res = await authFetch(`${API_URL}/admin/products`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error('Erreur lors de la création.');
  return res.json();
};

export const updateProduct = async (id, formData, token) => {
  const res = await authFetch(`${API_URL}/admin/products/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error('Erreur lors de la modification.');
  return res.json();
};

export const deleteProduct = async (id, token) => {
  const res = await authFetch(`${API_URL}/admin/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erreur lors de la suppression.');
};

export const sendMessage = async ({ name, email, phone, body }) => {
  const res = await fetch(`${API_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, phone, body }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "L'envoi a échoué.");
  }
  return res.json();
};

export const getMessages = async (token) => {
  const res = await authFetch(`${API_URL}/admin/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des messages.');
  return res.json();
};

export const deleteMessage = async (id, token) => {
  const res = await authFetch(`${API_URL}/admin/messages/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Suppression impossible.');
};

export const getStats = async (token) => {
  const res = await authFetch(`${API_URL}/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des statistiques.');
  return res.json();
};

export const setMessageRead = async (id, read, token) => {
  const res = await authFetch(`${API_URL}/admin/messages/${id}/read`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ read }),
  });
  if (!res.ok) throw new Error('Mise à jour impossible.');
  return res.json();
};