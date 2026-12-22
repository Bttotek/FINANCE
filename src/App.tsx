import { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import { DEFAULT_SETTINGS, LEGAL_SECTIONS } from './lib/constants.ts';
import type { UserProfile } from './types.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { FinancePage } from './pages/FinancePage.tsx';
import { PropertyPage } from './pages/PropertyPage.tsx';
import { InsurancePage } from './pages/InsurancePage.tsx';
import { AffiliatePage } from './pages/AffiliatePage.tsx';
import { ReferralsPage } from './pages/ReferralsPage.tsx';
import { BusinessServicesPage } from './pages/BusinessServicesPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { CustomerDashboard } from './pages/CustomerDashboard.tsx';
import { PartnerDashboard } from './pages/PartnerDashboard.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';

function getSeoForPath(path: string, brandName: string, settings: Record<string, string>) {
  switch (path) {
    case '/finance':
      return {
        title: `Finance Services & EMI Calculator – ${brandName}`,
        description:
          'Plan loans with our EMI and eligibility calculators, explore document checklists, and submit finance enquiries across Uttarakhand and India.',
      };
    case '/property':
      return {
        title: `Property Advisory & Listings in Dehradun – ${brandName}`,
        description:
          'Browse verified residential and commercial property listings, check RERA references, and connect for buying, selling, or leasing.',
      };
    case '/insurance':
      return {
        title: `Insurance Guidance & Quotes – ${brandName}`,
        description:
          'Explore health, life, term, motor, and business insurance guidance, renewal reminders, and IRDAI-compliant enquiry support.',
      };
    case '/affiliate':
      return {
        title: `Curated Affiliate Deals & Business Tools – ${brandName}`,
        description:
          'Discover approved merchant links across electronics, software, hosting, education, and home categories with full affiliate disclosure.',
      };
    case '/referrals':
      return {
        title: `Referral Partners & Onboarding – ${brandName}`,
        description:
          'Submit tracked referral enquiries or register as a verified finance, property, insurance, or professional service partner.',
      };
    case '/business-services':
      return {
        title: `Business Consultancy & Professional Referrals – ${brandName}`,
        description:
          'Connect with independent CAs, advocates, valuers, architects, and digital business specialists across Uttarakhand.',
      };
    case '/about':
      return {
        title: `About Us – ${brandName}`,
        description:
          'Learn about our independent advisory, referral, and affiliate model built for transparency in Dehradun, Uttarakhand, and India.',
      };
    case '/contact':
      return {
        title: `Contact & Grievance Desk – ${brandName}`,
        description:
          'Reach our Dehradun advisory desk for enquiries, partner onboarding, or grievance support with unique tracking IDs.',
      };
    default:
      return {
        title: settings['seo_title'] || `${brandName} – Finance, Property & Insurance Platform`,
        description:
          settings['seo_description'] ||
          'Independent advisory, referral, and affiliate platform connecting Dehradun and Uttarakhand with finance, property, insurance, and deals.',
      };
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings({ ...DEFAULT_SETTINGS, ...d.settings });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const res = await authFetch('/api/auth/me');
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
        }
      } catch {
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  // Update dynamic SEO title, description, and canonical URL on route changes
  useEffect(() => {
    const brandName = settings['brand_name'] || 'DoonCrest Advisory';
    const seo = getSeoForPath(currentPath, brandName, settings);
    document.title = seo.title;

    let descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', seo.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${currentPath}`);
  }, [currentPath, settings]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in popup was cancelled or blocked. Please allow popups and try again.');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setUser(null);
    if (
      currentPath.startsWith('/admin') ||
      currentPath.startsWith('/dashboard') ||
      currentPath.startsWith('/partner')
    ) {
      navigate('/');
    }
  };

  const renderPage = () => {
    if (currentPath === '/finance') return <FinancePage navigate={navigate} />;
    if (currentPath === '/property')
      return <PropertyPage user={user} onSignIn={handleSignIn} navigate={navigate} />;
    if (currentPath === '/insurance') return <InsurancePage navigate={navigate} />;
    if (currentPath === '/affiliate')
      return (
        <AffiliatePage
          settings={settings}
          user={user}
          onSignIn={handleSignIn}
          navigate={navigate}
        />
      );
    if (currentPath === '/referrals') return <ReferralsPage />;
    if (currentPath === '/business-services') return <BusinessServicesPage />;
    if (currentPath === '/about') return <AboutPage settings={settings} navigate={navigate} />;
    if (currentPath === '/contact') return <ContactPage settings={settings} />;
    if (currentPath === '/dashboard')
      return (
        <CustomerDashboard
          user={user}
          onSignIn={handleSignIn}
          onProfileUpdated={setUser}
          navigate={navigate}
        />
      );
    if (currentPath === '/partner') return <PartnerDashboard user={user} onSignIn={handleSignIn} />;
    if (currentPath === '/admin')
      return (
        <AdminDashboard
          user={user}
          settings={settings}
          onSignIn={handleSignIn}
          onSettingsUpdated={setSettings}
        />
      );
    if (currentPath.startsWith('/legal/')) {
      const key = currentPath.replace('/legal/', '') as keyof typeof LEGAL_SECTIONS;
      return <LegalPage sectionKey={key in LEGAL_SECTIONS ? key : 'privacy'} navigate={navigate} />;
    }
    return <HomePage settings={settings} navigate={navigate} />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar
        brandName={settings['brand_name'] || 'DoonCrest Advisory'}
        currentPath={currentPath}
        navigate={navigate}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authError && (
        <div
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-5 py-2.5 text-center text-xs text-amber-800"
        >
          {authError}{' '}
          <button
            type="button"
            onClick={() => setAuthError(null)}
            className="ml-2 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1">{renderPage()}</main>

      <Footer settings={settings} navigate={navigate} />
    </div>
  );
}
