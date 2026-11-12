export default function PageBanner({ title, description, children }) {
  return (
    <div className="relative overflow-hidden bg-linear-to-br from-charcoal via-charcoal-light to-gold-deep/40 text-offwhite p-6 sm:p-8 mb-8">
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: 'radial-gradient(var(--color-gold) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
      />
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <p className="font-display text-2xl mb-2">{title}</p>
          {description && <p className="text-offwhite/75 text-sm max-w-md">{description}</p>}
        </div>
        {children && <div className="flex gap-3">{children}</div>}
      </div>
    </div>
  );
}