import React, { useEffect, useState } from 'react';
import { Bookmark, MapPin, Play, Search } from 'lucide-react';
import { DEHRADUN_LOCATIONS, MEDIA_ASSETS, PROPERTY_CATEGORIES } from '../lib/constants.ts';
import type { PropertyListing, UserProfile } from '../types.ts';
import { formatInr, sanitizeExternalUrl } from '../lib/validators.ts';
import { SmartImage } from '../components/SmartImage.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { authFetch } from '../lib/firebase.ts';

interface PropertyPageProps {
  user: UserProfile | null;
  onSignIn: () => void;
  navigate: (path: string) => void;
}

export const PropertyPage: React.FC<PropertyPageProps> = ({ user, onSignIn, navigate }) => {
  const [items, setItems] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [listingType, setListingType] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [enquiryTab, setEnquiryTab] = useState<'buy' | 'sell' | 'rent'>('buy');

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (listingType) params.set('listingType', listingType);
      if (category) params.set('category', category);
      if (location) params.set('location', location);
      if (maxBudget) params.set('maxBudget', maxBudget);
      const res = await fetch(`/api/properties?${params.toString()}`);
      const data = await res.json();
      setItems(Array.isArray(data.properties) ? data.properties : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [listingType, category, location]);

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
            .filter((s: { itemType: string }) => s.itemType === 'property')
            .map((s: { itemId: number }) => s.itemId),
        );
        setSavedIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const handleSave = async (id: number) => {
    if (!user) {
      onSignIn();
      return;
    }
    try {
      const res = await authFetch('/api/customer/saved', {
        method: 'POST',
        body: JSON.stringify({ itemType: 'property', itemId: id }),
      });
      const data = await res.json();
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch {
      // Ignore quietly
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-emerald-700">
              Property Advisory · Dehradun &amp; Uttarakhand
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
              Verified property listings and local advisory
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Explore residential plots, homes, villas, commercial spaces, and rentals. Facilitation
              of regulated projects follows Uttarakhand RERA registration and verification checks
              before transaction coordination.
            </p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
            <SmartImage
              src={MEDIA_ASSETS.property}
              alt="Contemporary villa architecture in Dehradun foothills"
              fallbackIcon="property"
              fallbackTitle="Property Advisory"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Search & Filters */}
        <section className="rounded-xl border border-slate-200 bg-slate-50/50 p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchProperties()}
                placeholder="Search title, locality, or keyword"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0F1F38] focus:outline-none"
              />
            </div>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 md:col-span-2"
            >
              <option value="">Buy / Sell / Rent</option>
              <option value="buy">Buy</option>
              <option value="rent">Rent / Lease</option>
              <option value="sell">Owner Listing</option>
            </select>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 md:col-span-2"
            >
              <option value="">All Locations</option>
              {DEHRADUN_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 md:col-span-2"
            >
              <option value="">Any Budget</option>
              <option value="2500000">Up to ₹25 Lakh</option>
              <option value="5000000">Up to ₹50 Lakh</option>
              <option value="10000000">Up to ₹1 Cr</option>
              <option value="25000000">Up to ₹2.5 Cr</option>
            </select>
            <button
              type="button"
              onClick={fetchProperties}
              className="min-h-[42px] rounded-lg bg-[#0F1F38] px-4 py-2 text-sm font-medium text-white hover:bg-[#162C4E] md:col-span-2 whitespace-nowrap"
            >
              Search
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                category === '' ? 'bg-[#0F1F38] text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Types
            </button>
            {PROPERTY_CATEGORIES.slice(0, 10).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#0F1F38] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Property Listings */}
        <section>
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-10 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No verified property listings match yet
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                We never publish fabricated listings or placeholder pricing. Property owners,
                builders, and agents can submit requirements below, and verified listings can be
                published from the Admin Panel.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryTab('sell');
                    document.getElementById('property-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white hover:bg-[#162C4E]"
                >
                  Submit Owner Property
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                >
                  Admin Listing Manager
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((prop) => {
                const isSaved = savedIds.has(prop.id);
                const videoHref = sanitizeExternalUrl(prop.videoUrl);
                const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  prop.mapQuery || `${prop.locationArea}, ${prop.city}, ${prop.state}`,
                )}`;
                return (
                  <article
                    key={prop.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-[4/3] bg-slate-100">
                      <SmartImage
                        src={prop.imageUrl}
                        alt={prop.title}
                        fallbackIcon="property"
                        fallbackTitle={prop.locationArea}
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-slate-500">
                        {prop.category} · {prop.listingType.toUpperCase()} ·{' '}
                        <span
                          className={
                            prop.verificationStatus === 'verified'
                              ? 'font-medium text-emerald-700'
                              : 'text-amber-700'
                          }
                        >
                          {prop.verificationStatus === 'verified'
                            ? 'Verification Checked'
                            : 'Verification Pending'}
                        </span>
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0F1F38]">
                        {prop.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {prop.locationArea}, {prop.city}
                        {prop.areaSqFt ? ` · ${prop.areaSqFt}` : ''}
                      </p>
                      <p className="mt-3 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {prop.priceInr ? formatInr(prop.priceInr) : prop.priceLabel}
                      </p>
                      {prop.reraNumber && (
                        <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                          RERA: {prop.reraNumber}
                        </p>
                      )}
                      {prop.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {prop.description}
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs">
                        <div className="flex items-center gap-3">
                          <a
                            href={mapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#0F1F38]"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            Map
                          </a>
                          {videoHref && (
                            <a
                              href={videoHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#0F1F38]"
                            >
                              <Play className="h-3.5 w-3.5" />
                              Video
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSave(prop.id)}
                          aria-label={isSaved ? 'Remove saved property' : 'Save property'}
                          className={`inline-flex items-center gap-1 font-medium ${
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
        </section>

        {/* Property Enquiry & Registrations */}
        <section id="property-enquiry-form" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
                Buy, Sell, Rent &amp; Registration Desk
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Owners, buyers, tenants, builders, and real estate agents can register their
                requirements here.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['buy', 'sell', 'rent'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setEnquiryTab(tab)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                    enquiryTab === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'buy' ? 'Buyer Enquiry' : tab === 'sell' ? 'List / Sell' : 'Rent / Lease'}
                </button>
              ))}
            </div>
          </div>

          <EnquiryForm
            key={enquiryTab}
            department="property"
            categories={PROPERTY_CATEGORIES}
            defaultCategory={
              enquiryTab === 'buy'
                ? 'Property Buying'
                : enquiryTab === 'sell'
                  ? 'Property Selling'
                  : 'Property Leasing'
            }
            amountLabel={
              enquiryTab === 'rent' ? 'Monthly Budget (optional)' : 'Budget / Expected Price (optional)'
            }
            amountPlaceholder={enquiryTab === 'rent' ? 'e.g. ₹20,000 / mo' : 'e.g. ₹65 Lakh'}
            submitLabel={
              enquiryTab === 'buy'
                ? 'Submit Buyer Enquiry'
                : enquiryTab === 'sell'
                  ? 'Submit Property for Verification'
                  : 'Submit Rental Enquiry'
            }
            source={`property-${enquiryTab}`}
          />
        </section>
      </div>
    </div>
  );
};
