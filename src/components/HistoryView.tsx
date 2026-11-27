import { ArrowRight, FileText, Play, Trash2 } from 'lucide-react';
import type { SavedQuizRecord, UILanguage } from '../types/quiz';
import type { Translations } from '../data/translations';

interface HistoryViewProps {
  language: UILanguage;
  t: Translations;
  records: SavedQuizRecord[];
  onPractice: (record: SavedQuizRecord) => void;
  onLoadNotes: (record: SavedQuizRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoCreate: () => void;
}

export function HistoryView({
  language,
  t,
  records,
  onPractice,
  onLoadNotes,
  onDelete,
  onClearAll,
  onGoCreate,
}: HistoryViewProps) {
  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {t.history.heading}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            {t.history.subtitle}
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs sm:text-sm font-medium text-slate-500 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.history.clearAll}
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            {t.history.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            {t.history.emptyBody}
          </p>
          <button
            type="button"
            onClick={onGoCreate}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.history.emptyCta}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </section>
      ) : (
        <div className="flex flex-col gap-3.5">
          {records.map((record) => {
            const langName =
              record.language === 'fr' ? t.common.french : t.common.english;
            return (
              <article
                key={record.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{langName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.history.questionsCount(record.totalQuestions)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {record.lastScore !== null
                        ? t.history.bestScore(record.lastScore, record.totalQuestions)
                        : t.history.notCompleted}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(record.createdAt)}</span>
                  </div>
                  <h2 className="mt-1 font-display text-base sm:text-lg font-semibold text-[#0F172A] truncate">
                    {record.quizTitle}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPractice(record)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.history.retake}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadNotes(record)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.history.loadNotes}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(record.id)}
                    aria-label={`${t.history.remove} ${record.quizTitle}`}
                    className="inline-flex items-center justify-center w-10 h-10 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
