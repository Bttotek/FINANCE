import React, { useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { AFFILIATE_CATEGORIES, MEDIA_ASSETS } from '../lib/constants.ts';
import type { AffiliateProduct, UserProfile } from '../types.ts';
import { formatInr } from '../lib/validators.ts';
import { SmartImage } from '../components/SmartImage.tsx';
import { authFetch } from '../lib/firebase.ts';

interface AffiliatePageProps {
  settings: Record<string, string>;
  user: UserProfile | null;
  onSignIn: () => void;
  navigate: (path: string) => void;
}

export const AffiliatePage: React.FC<AffiliatePageProps> = ({
  settings,
  user,
  onSignIn,
  navigate,
}) => {
  const [products, setProducts] = useState<AffiliateProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [segment, setSegment] = useState('');
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category) params.set('category', category);
      if (segment) params.set('segment', segment);
      const res = await fetch(`/api/affiliate/products?${params.toString()}`);
      const data = await res.json();
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category, segment]);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    authFetch('/api/customer/saved')
      .then((r) => r.json())
      .then((d) => {
        const ids = new Set<number>(
          (d.saved || [])
            .filter((s: { itemType: string }) => s.itemType === 'affiliate')
            .map((s: { itemId: number }) => s.itemId),
        );
        setSavedIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const handleOutboundClick = async (product: AffiliateProduct) => {
    try {
      const res = await fetch(`/api/affiliate/products/${product.id}/click`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.affiliateUrl) {
        const link = document.createElement('a');
        link.href = data.affiliateUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer sponsored nofollow';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, clickCount: p.clickCount + 1 } : p)),
        );
      }
    } catch {
      // Do not open unvalidated link on error
    }
  };

  const handleSave = async (id: number) => {
    if (!user) {
      onSignIn();
      return;
    }
    try {
      const res = await authFetch('/api/customer/saved', {
        method: 'POST',
        body: JSON.stringify({ itemType: 'affiliate', itemId: id }),
      });
      const data = await res.json();
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-emerald-700">Curated Affiliate Marketplace</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
              Approved merchant deals &amp; business tools
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {settings['affiliate_disclosure'] ||
                'Some links on this page are affiliate links. If you purchase through them, we may earn a commission at no extra cost to you. Always verify final price and availability on the merchant site.'}
            </p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
            <SmartImage
              src={MEDIA_ASSETS.affiliate}
              alt="Curated laptops, smartphones, and workspace essentials"
              fallbackIcon="affiliate"
              fallbackTitle="Affiliate Deals"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
                placeholder="Search product, merchant, or category"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0F1F38] focus:outline-none"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 md:col-span-4"
            >
              <option value="">All 19 Categories</option>
              {AFFILIATE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadProducts}
              className="min-h-[42px] rounded-lg bg-[#0F1F38] px-4 py-2 text-sm font-medium text-white hover:bg-[#162C4E] md:col-span-2 whitespace-nowrap"
            >
              Search
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All Deals', val: '' },
              { label: 'Featured', val: 'featured' },
              { label: 'Trending', val: 'trending' },
              { label: 'Latest Offers', val: 'latest' },
            ].map((tab) => (
              <button
                key={tab.val}
                type="button"
                onClick={() => setSegment(tab.val)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  segment === tab.val
                    ? 'bg-[#0F1F38] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No affiliate products published yet
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              We never fabricate product prices, discounts, stock availability, or ratings. Once you
              add approved affiliate program links from the Admin Panel, they will appear here with
              outbound click tracking and full affiliate disclosure.
            </p>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="mt-5 rounded-lg bg-[#0F1F38] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#162C4E]"
            >
              Add Products in Admin Panel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const isSaved = savedIds.has(product.id);
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    <SmartImage
                      src={product.imageUrl}
                      alt={product.title}
                      fallbackIcon="affiliate"
                      fallbackTitle={product.merchantName}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-slate-500">
                      {product.category} · {product.merchantName}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0F1F38]">
                      {product.title}
                    </h3>
                    {product.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-baseline gap-2">
                      {product.currentPriceInr !== null ? (
                        <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                          {formatInr(product.currentPriceInr)}
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-slate-700">
                          Check merchant price
                        </span>
                      )}
                      {product.originalPriceInr !== null && (
                        <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                          {formatInr(product.originalPriceInr)}
                        </span>
                      )}
                      {product.discountPct !== null && product.discountPct > 0 && (
                        <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums">
                          {product.discountPct}% off
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {product.disclosureText}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleOutboundClick(product)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white hover:bg-[#162C4E] whitespace-nowrap"
                      >
                        View on Merchant
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(product.id)}
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          isSaved ? 'text-emerald-700' : 'text-slate-600 hover:text-[#0F1F38]'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-emerald-700' : ''}`} />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
