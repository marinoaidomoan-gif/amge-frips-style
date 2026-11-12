import { CONTACT } from './seo.js';

export function formatPrice(price) {
  return `${Number(price).toLocaleString('fr-FR')} FCFA`;
}

export function displayPhone() {
  const country = CONTACT.whatsappNumber.slice(0, 3);
  const rest = CONTACT.whatsappNumber.slice(3).match(/.{1,2}/g)?.join(' ') || '';
  return `+${country} ${rest}`;
}export function normalizeText(s = '') {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function formatRelativeDate(value) {
  const date = new Date(value);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Hier';
  if (days < 7) return `Il y a ${days} jours`;
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}