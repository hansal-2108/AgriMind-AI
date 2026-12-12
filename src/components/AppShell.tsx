import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bot,
  BrainCircuit,
  Droplets,
  LayoutDashboard,
  MapPin,
  Menu,
  ScanLine,
  Search,
  Settings,
  Sprout,
  Store,
  Tractor,
  Wallet,
  X,
} from 'lucide-react';
import type { FarmAppState, LanguageCode, NavRoute } from '../types';
import type { UiStrings } from '../i18n/translations';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  strings: UiStrings;
  state: FarmAppState;
  onMarkAllRead: () => void;
  onMarkAlertRead: (id: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ route: NavRoute; Icon: React.ComponentType<{ className?: string }> }> = [
  { route: 'dashboard', Icon: LayoutDashboard },
  { route: 'my-farm', Icon: Tractor },
  { route: 'crop-advisor', Icon: BrainCircuit },
  { route: 'crop-health', Icon: ScanLine },
  { route: 'irrigation', Icon: Droplets },
  { route: 'finance', Icon: Wallet },
  { route: 'market', Icon: Store },
  { route: 'ai-manager', Icon: Bot },
  { route: 'settings', Icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  language,
  onLanguageChange,
  strings,
  state,
  onMarkAllRead,
  onMarkAlertRead,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => state.alerts.filter((a) => !a.read).length,
    [state.alerts],
  );

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setNotificationsOpen(false);
        setSearchFocused(false);
        setSidebarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items: Array<{ id: string; title: string; meta: string; route: NavRoute }> = [];

    state.plots.forEach((plot) => {
      if (`${plot.name} ${plot.crop} ${plot.variety}`.toLowerCase().includes(q)) {
        items.push({
          id: plot.id,
          title: `${plot.name} · ${plot.crop}`,
          meta: `${plot.acres} ${state.profile.areaUnit} · ${plot.stage}`,
          route: 'my-farm',
        });
      }
    });

    state.mandiRates.forEach((rate) => {
      if (`${rate.commodity} ${rate.mandi} ${rate.district}`.toLowerCase().includes(q)) {
        items.push({
          id: rate.id,
          title: `${rate.commodity} — ${rate.mandi}`,
          meta: `₹${rate.modalPriceInr.toLocaleString('en-IN')}/qtl`,
          route: 'market',
        });
      }
    });

    state.recommendations.forEach((rec) => {
      if (`${rec.title} ${rec.summary}`.toLowerCase().includes(q)) {
        items.push({
          id: rec.id,
          title: rec.title,
          meta: `Advisory · ${rec.tag}`,
          route: rec.targetRoute,
        });
      }
    });

    NAV_ITEMS.forEach((item) => {
      const label = strings.nav[item.route];
      if (label.toLowerCase().includes(q)) {
        items.push({
          id: `nav-${item.route}`,
          title: label,
          meta: 'Workspace screen',
          route: item.route,
        });
      }
    });

    return items.slice(0, 6);
  }, [searchQuery, state, strings]);

  const handleNavClick = (route: NavRoute) => {
    onNavigate(route);
    setSidebarOpen(false);
  };

  const initials = state.profile.farmerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] min-h-screen bg-surface-container-lowest border-r border-outline-variant/60 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 lg:static shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col">
          <div className="h-16 px-5 flex items-center justify-between border-b border-outline-variant/50">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
            >
              <span className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-[16px] font-semibold text-primary leading-tight whitespace-nowrap">
                  AgriMind AI
                </span>
                <span className="font-label text-[11px] font-medium text-on-surface-variant whitespace-nowrap">
                  {strings.brandSubtitle}
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main navigation" className="p-3 flex flex-col gap-1">
            {NAV_ITEMS.map(({ route, Icon }) => {
              const isActive = activeRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNavClick(route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded text-left text-[14px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="truncate">{strings.nav[route]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-outline-variant/50">
          <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="text-primary">{strings.prototypeMode}</span>
              <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container">
                {strings.demoLabel}
              </span>
            </div>
            <p className="text-[12px] leading-4 text-on-surface-variant">
              {strings.prototypeDesc}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest border-b border-outline-variant/60 px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                aria-label={strings.searchPlaceholder}
                placeholder={strings.searchPlaceholder}
                className="w-full rounded border border-outline-variant bg-surface pl-10 pr-3.5 py-2 text-[14px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg z-30 overflow-hidden">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-[13px] text-on-surface-variant">
                      No matching crops, mandis, or advisories found.
                    </div>
                  ) : (
                    <ul className="divide-y divide-outline-variant/40">
                      {searchResults.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate(item.route);
                              setSearchQuery('');
                              setSearchFocused(false);
                            }}
                            className="w-full px-4 py-2.5 text-left hover:bg-surface-container-low flex items-center justify-between gap-3"
                          >
                            <span className="text-[13px] font-medium text-on-surface truncate">
                              {item.title}
                            </span>
                            <span className="text-[12px] text-on-surface-variant shrink-0 tabular-nums">
                              {item.meta}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container text-on-primary-container text-[12px] font-medium whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{state.profile.location.replace(', India', '')}</span>
            </div>

            <label className="sr-only" htmlFor="lang-select">
              Language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              aria-label="Select language"
              className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-[12px] font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="en">English</option>
              <option value="gu">ગુજરાતી</option>
              <option value="hi">हिन्दी</option>
            </select>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label={`View ${unreadCount} farm notifications`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors duration-150"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-accent text-on-accent text-[11px] font-semibold tabular-nums"
                    aria-hidden="true"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg z-30 overflow-hidden">
                  <div className="px-4 py-3 border-b border-outline-variant/50 flex items-center justify-between gap-2">
                    <span className="font-headline text-[14px] font-semibold text-on-surface">
                      Farm Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-[12px] font-medium text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-outline-variant/40 max-h-72 overflow-y-auto">
                    {state.alerts.map((alert) => (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          onMarkAlertRead(alert.id);
                          setNotificationsOpen(false);
                          if (alert.icon === 'storefront') onNavigate('market');
                          else if (alert.icon === 'water_drop') onNavigate('irrigation');
                          else onNavigate('crop-health');
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-surface-container-low flex items-start gap-3 ${
                          alert.read ? 'opacity-70' : ''
                        }`}
                      >
                        <Bell
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            alert.variant === 'warning' ? 'text-warning' : 'text-primary'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-[13px] font-semibold text-on-surface">
                            {alert.title}
                          </span>
                          <span className="text-[12px] text-on-surface-variant line-clamp-2">
                            {alert.message}
                          </span>
                          <span className="text-[11px] text-outline mt-0.5">
                            {alert.timestamp} · {alert.read ? 'Read' : 'Unread'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded hover:bg-surface-container-low transition-colors duration-150 text-left shrink-0"
            >
              {avatarError ? (
                <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container border border-outline-variant inline-flex items-center justify-center text-[13px] font-semibold shrink-0">
                  {initials}
                </span>
              ) : (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.farmerName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                />
              )}
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-[14px] font-semibold text-on-surface leading-tight whitespace-nowrap">
                  {state.profile.farmerName}
                </span>
                <span className="text-[12px] text-on-surface-variant whitespace-nowrap">
                  {state.profile.farmName}
                </span>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
};
