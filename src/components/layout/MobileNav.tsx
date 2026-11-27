import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavRoute } from '../../types';
import { BrandMark } from '../../assets/BrandMark';
import { NAV_ITEMS } from './Sidebar';

interface MobileNavProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  isTimerRunning: boolean;
  formattedTimerRemaining: string;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeRoute,
  onNavigate,
  isTimerRunning,
  formattedTimerRemaining,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (route: NavRoute) => {
    onNavigate(route);
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Top Header for Tablet & Mobile (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b border-line px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandMark size={26} />
          <span className="text-sm font-semibold tracking-[0.06em] text-ink">
            DAILY SPARK
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isTimerRunning && (
            <button
              type="button"
              onClick={() => handleSelect('timer')}
              className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium tabular-nums border border-primary/20"
            >
              {formattedTimerRemaining}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="hidden md:inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-md border border-line text-ink hover:bg-canvas transition-colors"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Tablet Slide-down Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 z-20 bg-surface border-b border-line shadow-elevated px-4 py-3">
          <nav className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" aria-label="Tablet navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-canvas text-ink border border-line'
                      : 'text-ink-muted hover:text-ink hover:bg-canvas/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-ink-muted'}`}
                    strokeWidth={1.75}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< md) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-line px-1 py-1.5 grid grid-cols-5"
        aria-label="Mobile bottom navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1 rounded-md transition-colors ${
                isActive ? 'text-primary' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2 : 1.75} />
              <span className="text-[10px] font-medium mt-0.5 truncate max-w-[64px]">
                {item.id === 'timer' ? 'Timer' : item.id === 'statistics' ? 'Stats' : item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
