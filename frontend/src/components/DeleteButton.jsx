import { useState } from 'react';

export default function DeleteButton({ onConfirm, label = 'Supprimer', variant = 'text' }) {
  const [armed, setArmed] = useState(false);

  if (variant === 'overlay') {
    if (armed) {
      return (
        <div className="flex w-40 gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-red-600 text-white py-2.5 text-xs uppercase tracking-[0.1em] hover:bg-red-700 transition-colors"
          >
            Confirmer
          </button>
          <button
            type="button"
            onClick={() => setArmed(false)}
            className="flex-1 border border-offwhite/60 text-offwhite py-2.5 text-xs uppercase tracking-[0.1em] hover:bg-offwhite/10 transition-colors"
          >
            Non
          </button>
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="w-40 border border-offwhite/60 text-offwhite py-2.5 text-xs uppercase tracking-[0.1em] hover:bg-red-600 hover:border-red-600 transition-colors"
      >
        {label}
      </button>
    );
  }

  if (armed) {
    return (
      <span className="flex items-center gap-3 text-xs uppercase tracking-[0.1em]">
        <button type="button" onClick={onConfirm} className="text-red-600 underline">Confirmer</button>
        <button type="button" onClick={() => setArmed(false)} className="text-charcoal/50 dark:text-offwhite/50">Non</button>
      </span>
    );
  }

  return (
    <button type="button" onClick={() => setArmed(true)} className="text-xs uppercase tracking-[0.1em] text-red-600 hover:underline">
      {label}
    </button>
  );
}