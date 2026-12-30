import { AppView } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  activeView: AppView;
  pendingCount?: number;
  onNavigate: (view: AppView) => void;
  onStartQuickRevise: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Subjects' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'mistakes', label: 'Mistakes' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'tracker', label: 'Tracker' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'saved', label: 'Saved' },
  { id: 'custom', label: 'My Cards' },
];

export function TopBar({
  activeView,
  pendingCount = 0,
  onNavigate,
  onStartQuickRevise,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 lg:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
        >
          Sutra
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id || (activeView === 'chapter' && item.id === 'chapters');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
                  isActive
                    ? 'text-ink font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-blue-700 dark:bg-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App (when eligible) + Primary Quick Revise action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:block">
            <PWAInstallButton compact />
          </div>
          <button
            type="button"
            onClick={onStartQuickRevise}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 dark:bg-[#3f6fc9] px-4 py-2 text-sm font-medium text-[#f8f6f2] hover:bg-blue-800 dark:hover:bg-[#4e7dd6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span>Quick Revise</span>
            {pendingCount > 0 && (
              <span className="font-mono text-xs bg-white/20 px-1.5 py-0.5 rounded tabular-nums">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact scrollable mobile & tablet nav strip */}
      <nav
        aria-label="Secondary navigation"
        className="flex lg:hidden items-center justify-start sm:justify-center gap-1 overflow-x-auto clean-scroll border-t border-line/70 px-3 py-1.5 text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id || (activeView === 'chapter' && item.id === 'chapters');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-blue-700 dark:text-blue-300 font-semibold bg-blue-50/60 dark:bg-blue-950/30'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
