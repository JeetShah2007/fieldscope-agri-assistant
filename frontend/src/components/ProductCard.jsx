import Glossify from "./Glossary";

const ICONS = {
  spray: (
    <svg viewBox="0 0 48 48" className="w-10 h-10">
      <rect x="20" y="6" width="6" height="8" rx="1" fill="#8a9a6b" />
      <rect x="16" y="12" width="14" height="6" rx="2" fill="#5f7a4f" />
      <path d="M18 18h12l3 22a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3l3-22z" fill="#c9d6b0" stroke="#5f7a4f" strokeWidth="1.5" />
      <path d="M30 10l6-3M30 13l7 0" stroke="#5f7a4f" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  powder: (
    <svg viewBox="0 0 48 48" className="w-10 h-10">
      <path d="M14 14h20l3 26a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3l3-26z" fill="#e8dcc0" stroke="#9c8a5e" strokeWidth="1.5" />
      <rect x="16" y="8" width="16" height="7" rx="1.5" fill="#9c8a5e" />
      <line x1="12" y1="24" x2="36" y2="24" stroke="#9c8a5e" strokeWidth="1" />
      <line x1="13" y1="32" x2="35" y2="32" stroke="#9c8a5e" strokeWidth="1" />
    </svg>
  ),
  granule: (
    <svg viewBox="0 0 48 48" className="w-10 h-10">
      <path d="M12 12h24v28a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V12z" fill="#d9c9a3" stroke="#8a734a" strokeWidth="1.5" />
      <path d="M12 12l4-6h16l4 6" fill="none" stroke="#8a734a" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="18" cy="24" r="1.5" fill="#8a734a" />
      <circle cx="24" cy="28" r="1.5" fill="#8a734a" />
      <circle cx="30" cy="24" r="1.5" fill="#8a734a" />
      <circle cx="21" cy="34" r="1.5" fill="#8a734a" />
      <circle cx="28" cy="34" r="1.5" fill="#8a734a" />
    </svg>
  ),
};

function ProductCard({ product }) {
  const [min, max] = product.priceRangeINR || [];
  return (
    <div className="flex gap-3 items-start rounded-card border border-soil-300/40 bg-white/60 p-3">
      <div className="shrink-0 w-12 h-12 rounded-card bg-wheat-100 flex items-center justify-center">
        {ICONS[product.icon] || ICONS.spray}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-soil-900 leading-snug">{product.name}</p>
        <p className="text-xs text-soil-500 mt-0.5">
          <Glossify text={product.activeIngredient} /> · {product.form}
        </p>
        {min != null && (
          <p className="text-sm font-data text-moss-700 mt-1">
            ₹{min}–{max} <span className="text-xs text-soil-500 font-sans">/ {product.packSize}</span>
          </p>
        )}
      </div>
    </div>
  );
}

// Shows recommended treatment products for a diagnosis, with an indicative
// price range so farmers have a rough budget in mind before buying. Prices
// vary a lot by brand, region, and store, so this is explicitly a ballpark,
// not a quote.
export default function ProductList({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <div className="mt-4 border-t border-soil-300/40 pt-4">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-sm font-display font-semibold text-moss-900">Where to start</h3>
        <span className="text-[11px] text-soil-500">Indicative pricing, varies by store</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {products.map((p, i) => (
          <ProductCard key={i} product={p} />
        ))}
      </div>
      <p className="text-[11px] text-soil-500 mt-2">
        Always read the product label and follow local regulations before applying any fungicide, bactericide, or
        pesticide.
      </p>
    </div>
  );
}