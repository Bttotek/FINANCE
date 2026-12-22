import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X, LogOut, UserCircle2, LayoutDashboard } from 'lucide-react';
import type { UserProfile } from '../types.ts';

interface NavbarProps {
  brandName: string;
  currentPath: string;
  navigate: (path: string) => void;
  user: UserProfile | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  currentPath,
  navigate,
  user,
  onSignIn,
  onSignOut,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const primaryLinks = [
    { label: 'Finance', path: '/finance' },
    { label: 'Property', path: '/property' },
    { label: 'Insurance', path: '/insurance' },
    { label: 'Affiliate Deals', path: '/affiliate' },
  ];

  const secondaryLinks = [
    { label: 'Referral Partners', path: '/referrals' },
    { label: 'Business Services', path: '/business-services' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact Us', path: '/contact' },
  ];

  const go = (path: string) => {
    setMoreOpen(false);
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => go('/')}
          className="font-display text-lg font-bold tracking-tight text-[#0F1F38] transition-colors hover:text-emerald-700 whitespace-nowrap shrink-0"
        >
          {brandName}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
        >
          {primaryLinks.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-emerald-600 text-[#0F1F38]'
                    : 'border-transparent hover:border-slate-300 hover:text-[#0F1F38]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className={`inline-flex items-center gap-1 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                secondaryLinks.some((s) => s.path === currentPath) ||
                currentPath.startsWith('/admin') ||
                currentPath.startsWith('/dashboard') ||
                currentPath.startsWith('/partner')
                  ? 'border-emerald-600 text-[#0F1F38]'
                  : 'border-transparent hover:border-slate-300 hover:text-[#0F1F38]'
              }`}
            >
              More
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {moreOpen && (
              <div className="absolute right-0 mt-3 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
                <div className="border-b border-slate-100 pb-1.5">
                  {secondaryLinks.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => go(item.path)}
                      className={`block w-full px-4 py-2 text-left text-sm transition-colors ${
                        currentPath === item.path
                          ? 'bg-slate-50 font-medium text-emerald-700'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0F1F38]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="pt-1.5">
                  {user ? (
                    <>
                      <button
                        type="button"
                        onClick={() => go('/dashboard')}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <UserCircle2 className="h-4 w-4 text-slate-500" />
                        Customer Dashboard
                      </button>
                      {(user.role === 'partner' || user.role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => go('/partner')}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <LayoutDashboard className="h-4 w-4 text-slate-500" />
                          Partner Portal
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => go('/admin')}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Admin Panel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          onSignOut();
                        }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-500 hover:bg-slate-50 hover:text-red-600"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        onSignIn();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#0F1F38] hover:bg-slate-50"
                    >
                      <UserCircle2 className="h-4 w-4 text-slate-500" />
                      Sign In (Portals)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => go('/contact')}
            className="hidden min-h-[40px] items-center justify-center rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162C4E] lg:inline-flex whitespace-nowrap shrink-0"
          >
            Enquire Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <div className="space-y-1">
            {[{ label: 'Home', path: '/' }, ...primaryLinks, ...secondaryLinks].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className={`block min-h-[44px] w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  currentPath === item.path
                    ? 'bg-slate-100 text-[#0F1F38]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3 space-y-1">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => go('/dashboard')}
                  className="block min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Customer Dashboard
                </button>
                {(user.role === 'partner' || user.role === 'admin') && (
                  <button
                    type="button"
                    onClick={() => go('/partner')}
                    className="block min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Partner Portal
                  </button>
                )}
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => go('/admin')}
                    className="block min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    Admin Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  className="block min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                className="block min-h-[44px] w-full rounded-lg bg-[#0F1F38] px-3 py-2.5 text-center text-sm font-medium text-white"
              >
                Sign In to Portals
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
