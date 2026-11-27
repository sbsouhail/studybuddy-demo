import { useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizData } from '../types/quiz';
import type { Translations } from '../data/translations';

interface ResultsSummaryProps {
  quiz: QuizData;
  t: Translations;
  selectedAnswers: Record<number, number>;
  isRegenerating: boolean;
  onRetake: () => void;
  onRegenerate: () => void;
  onNewNotes: () => void;
}

type ReviewFilter = 'all' | 'missed' | 'correct';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ResultsSummary({
  quiz,
  t,
  selectedAnswers,
  isRegenerating,
  onRetake,
  onRegenerate,
  onNewNotes,
}: ResultsSummaryProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const total = quiz.questions.length;
  const items = quiz.questions.map((question, idx) => {
    const chosenIndex = selectedAnswers[idx];
    const isCorrect = chosenIndex === question.correctIndex;
    return { question, index: idx, chosenIndex, isCorrect };
  });

  const score = items.filter((item) => item.isCorrect).length;
  const missedCount = total - score;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  let feedbackText = t.results.feedbackKeepStudying;
  if (percent >= 90) {
    feedbackText = t.results.feedbackExcellent;
  } else if (percent >= 70) {
    feedbackText = t.results.feedbackStrong;
  } else if (percent >= 50) {
    feedbackText = t.results.feedbackGood;
  }

  const filteredItems = items.filter((item) => {
    if (filter === 'missed') return !item.isCorrect;
    if (filter === 'correct') return item.isCorrect;
    return true;
  });

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
      {/* Score Summary Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
          <span className="font-medium text-slate-700">{t.results.heading}</span>
          <span aria-hidden="true">·</span>
          <span>{quiz.quizTitle}</span>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">{t.results.scoreLabel}</p>
            <div className="mt-1 flex items-baseline gap-4">
              <span className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {score}
                <span className="text-slate-300 font-normal">/{total}</span>
              </span>
              <span className="font-mono text-xl sm:text-2xl font-semibold text-[#1D4ED8] tabular-nums">
                {percent}%
              </span>
            </div>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              {feedbackText}
            </p>
          </div>
        </div>

        {/* Accuracy bar */}
        <div className="mt-6">
          <div className="w-full h-2.5 bg-rose-100 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center gap-3 text-xs font-medium text-slate-600 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              {t.results.filterCorrect(score)}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-rose-800">
              <XCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
              {t.results.filterMissed(missedCount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-7 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRetake}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.results.retakeQuiz}</span>
          </button>

          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRegenerate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {isRegenerating ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isRegenerating ? t.results.regenerating : t.results.regenerateQuiz}
            </span>
          </button>

          <button
            type="button"
            disabled={isRegenerating}
            onClick={onNewNotes}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.results.newNotes}</span>
          </button>
        </div>
      </section>

      {/* Answer Review Section */}
      <section className="mt-8 sm:mt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-xl font-semibold text-[#0F172A]">
            {t.results.reviewHeading}
          </h2>

          {/* Interactive filter segmented control */}
          <div
            role="tablist"
            aria-label={t.results.reviewHeading}
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg w-fit"
          >
            {(
              [
                { id: 'all', label: t.results.filterAll(total) },
                { id: 'missed', label: t.results.filterMissed(missedCount) },
                { id: 'correct', label: t.results.filterCorrect(score) },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
            {filter === 'missed'
              ? t.results.emptyFilterMissed
              : t.results.emptyFilterCorrect}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredItems.map(({ question, index, chosenIndex, isCorrect }) => {
              const chosenText =
                chosenIndex !== undefined ? question.options[chosenIndex] : '—';
              const correctText = question.options[question.correctIndex];

              return (
                <article
                  key={question.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
                >
                  {/* Clean unboxed status kicker */}
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span className="font-mono text-slate-400 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        {t.quiz.correctLabel}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                        {t.quiz.incorrectLabel}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base sm:text-lg font-semibold text-[#0F172A] leading-snug">
                    {question.question}
                  </h3>

                  <div className="mt-3.5 space-y-2 text-sm">
                    {!isCorrect && chosenIndex !== undefined && (
                      <div className="flex flex-wrap items-baseline gap-x-2 text-rose-800">
                        <span className="text-xs font-semibold text-rose-700">
                          {t.results.yourAnswer}:
                        </span>
                        <span>
                          <span className="font-mono text-xs mr-1.5">
                            {OPTION_LETTERS[chosenIndex]}.
                          </span>
                          {chosenText}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-baseline gap-x-2 text-emerald-900">
                      <span className="text-xs font-semibold text-emerald-700">
                        {t.results.correctAnswer}:
                      </span>
                      <span className="font-medium">
                        <span className="font-mono text-xs mr-1.5">
                          {OPTION_LETTERS[question.correctIndex]}.
                        </span>
                        {correctText}
                      </span>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
                    <p>{question.explanation}</p>
                    {question.sourceSnippet && (
                      <p className="mt-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-600">
                          {t.results.fromNotes}:
                        </span>{' '}
                        <span className="italic">“{question.sourceSnippet}”</span>
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
