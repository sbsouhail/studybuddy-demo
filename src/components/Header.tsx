import { Globe } from 'lucide-react';
import type { AppView, UILanguage } from '../types/quiz';
import type { Translations } from '../data/translations';

interface HeaderProps {
  language: UILanguage;
  t: Translations;
  activeView: AppView;
  hasActiveQuiz: boolean;
  historyCount: number;
  onNavigate: (view: AppView) => void;
  onToggleLanguage: () => void;
}

export function Header({
  t,
  activeView,
  hasActiveQuiz,
  historyCount,
  onNavigate,
  onToggleLanguage,
}: HeaderProps) {
  const navItemClass = (isActive: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      isActive
        ? 'text-[#0F172A] border-[#1D4ED8]'
        : 'text-slate-600 border-transparent hover:text-[#0F172A]'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('notes')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          StudyBuddy
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className={`${navItemClass(activeView === 'notes')} cursor-pointer`}
          >
            {t.nav.create}
          </button>

          {hasActiveQuiz && (
            <button
              type="button"
              onClick={() => onNavigate(activeView === 'results' ? 'results' : 'quiz')}
              className={`${navItemClass(activeView === 'quiz' || activeView === 'results')} cursor-pointer`}
            >
              {t.nav.activeQuiz}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`${navItemClass(activeView === 'history')} cursor-pointer`}
          >
            <span>{t.nav.history}</span>
            {historyCount > 0 && (
              <span className="ml-1.5 font-mono text-xs text-slate-400 tabular-nums">
                ({historyCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary action — bilingual toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t.nav.switchLanguageAria}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span>{t.nav.switchLanguageLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
