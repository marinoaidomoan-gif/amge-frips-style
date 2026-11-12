import { useState } from 'react';
import { FaReply, FaPhoneAlt, FaEnvelope, FaEnvelopeOpen } from 'react-icons/fa';
import { SITE } from '../lib/seo.js';
import { formatRelativeDate } from '../lib/format.js';
import DeleteButton from './DeleteButton.jsx';

const initialsOf = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

export default function MessageCard({ message, onToggleRead, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = message.body.length > 180;
  const fullDate = new Date(message.createdAt).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

  const toggleExpand = () => {
    if (!expanded && !message.read) onToggleRead(true);
    setExpanded((v) => !v);
  };

  const actionClass =
    'inline-flex items-center gap-2 text-xs uppercase tracking-[0.1em] py-2 px-3 border border-charcoal/15 dark:border-offwhite/20 hover:border-gold transition-colors';

  return (
    <div
      className={`relative bg-offwhite dark:bg-charcoal-light border p-5 pl-6 transition-shadow duration-300 hover:shadow-soft ${
        message.read ? 'border-charcoal/10 dark:border-offwhite/10' : 'border-gold/40'
      }`}
    >
      {!message.read && <span className="absolute left-0 top-0 bottom-0 w-1 bg-gold" />}

      <div className="flex items-start gap-4">
        <div className="w-11 h-11 shrink-0 flex items-center justify-center bg-gold/15 text-gold-deep dark:text-gold text-sm font-display">
          {initialsOf(message.name)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className={`truncate ${message.read ? 'font-medium' : 'font-semibold'}`}>{message.name}</p>
              <p className="text-xs text-charcoal/50 dark:text-offwhite/50 truncate">
                {message.email}{message.phone ? ` · ${message.phone}` : ''}
              </p>
            </div>
            <p title={fullDate} className="text-xs text-charcoal/40 dark:text-offwhite/40 shrink-0">
              {formatRelativeDate(message.createdAt)}
            </p>
          </div>

          <p
            className={`mt-3 text-sm leading-relaxed whitespace-pre-line text-charcoal/75 dark:text-offwhite/75 ${
              expanded ? '' : 'line-clamp-3'
            }`}
          >
            {message.body}
          </p>
          {isLong && (
            <button
              onClick={toggleExpand}
              className="mt-2 text-xs uppercase tracking-[0.1em] text-gold-deep dark:text-gold hover:underline"
            >
              {expanded ? 'Réduire' : 'Lire la suite'}
            </button>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${message.email}?subject=${encodeURIComponent(`Re : votre message — ${SITE.name}`)}`}
              className={actionClass}
            >
              <FaReply size={11} /> Répondre
            </a>
            {message.phone && (
              <a href={`tel:${message.phone.replace(/\s/g, '')}`} className={actionClass}>
                <FaPhoneAlt size={11} /> Appeler
              </a>
            )}
            <button onClick={() => onToggleRead(!message.read)} className={actionClass}>
              {message.read ? <FaEnvelope size={11} /> : <FaEnvelopeOpen size={11} />}
              {message.read ? 'Non lu' : 'Marquer comme lu'}
            </button>
            <div className="ml-auto">
              <DeleteButton onConfirm={onDelete} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}