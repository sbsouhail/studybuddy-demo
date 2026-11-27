import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  X,
  XCircle,
} from 'lucide-react';
import type { QuizData } from '../types/quiz';
import type { Translations } from '../data/translations';

interface QuizRunnerProps {
  quiz: QuizData;
  t: Translations;
  currentIndex: number;
  selectedAnswers: Record<number, number>;
  onSelectAnswer: (questionIndex: number, optionIndex: number) => void;
  onChangeIndex: (index: number) => void;
  onFinish: () => void;
  onBackToNotes: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizRunner({
  quiz,
  t,
  currentIndex,
  selectedAnswers,
  onSelectAnswer,
  onChangeIndex,
  onFinish,
  onBackToNotes,
}: QuizRunnerProps) {
  const total = quiz.questions.length;
  const question = quiz.questions[currentIndex];
  const selectedOption = selectedAnswers[currentIndex];
  const isAnswered = selectedOption !== undefined;
  const isCorrect = isAnswered && selectedOption === question.correctIndex;

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctSoFar = Object.entries(selectedAnswers).reduce((sum, [qIdx, optIdx]) => {
    const q = quiz.questions[Number(qIdx)];
    return sum + (q && q.correctIndex === optIdx ? 1 : 0);
  }, 0);

  const isLastQuestion = currentIndex === total - 1;
  const allAnswered = answeredCount === total;

  // Keyboard shortcuts: 1-4 to select answer, Enter to advance
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (!isAnswered && ['1', '2', '3', '4'].includes(event.key)) {
        const optIdx = Number(event.key) - 1;
        if (optIdx >= 0 && optIdx < question.options.length) {
          event.preventDefault();
          onSelectAnswer(currentIndex, optIdx);
        }
      } else if (isAnswered && event.key === 'Enter') {
        event.preventDefault();
        if (isLastQuestion && allAnswered) {
          onFinish();
        } else if (!isLastQuestion) {
          onChangeIndex(currentIndex + 1);
        } else {
          // Jump to first unanswered question if user skipped ahead
          const firstUnanswered = quiz.questions.findIndex(
            (_, idx) => selectedAnswers[idx] === undefined
          );
          if (firstUnanswered !== -1) {
            onChangeIndex(firstUnanswered);
          } else {
            onFinish();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    allAnswered,
    currentIndex,
    isAnswered,
    isLastQuestion,
    onChangeIndex,
    onFinish,
    onSelectAnswer,
    question.options.length,
    quiz.questions,
    selectedAnswers,
  ]);

  const progressPercent = Math.round((answeredCount / total) * 100);

  const handlePrimaryNext = () => {
    if (allAnswered && isLastQuestion) {
      onFinish();
      return;
    }
    if (!isLastQuestion) {
      onChangeIndex(currentIndex + 1);
      return;
    }
    const firstUnanswered = quiz.questions.findIndex(
      (_, idx) => selectedAnswers[idx] === undefined
    );
    if (firstUnanswered !== -1) {
      onChangeIndex(firstUnanswered);
    } else {
      onFinish();
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Quiz metadata header — unboxed clean typography */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
            {t.quiz.questionOf(currentIndex + 1, total)}
          </span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="font-medium text-slate-800 truncate max-w-[240px] sm:max-w-[360px]">
            {quiz.quizTitle}
          </span>
          {answeredCount > 0 && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                {t.quiz.scoreSoFar(correctSoFar, answeredCount)}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onBackToNotes}
          className="text-xs sm:text-sm font-medium text-slate-500 hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.quiz.backToNotes}
        </button>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-5"
        role="progressbar"
        aria-valuenow={answeredCount}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={t.quiz.answeredCount(answeredCount, total)}
      >
        <div
          className="h-full bg-[#1D4ED8] transition-all duration-200 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question jump bar (1–10) */}
      <div
        className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 mb-6"
        role="navigation"
        aria-label="Questions"
      >
        {quiz.questions.map((q, idx) => {
          const ans = selectedAnswers[idx];
          const answered = ans !== undefined;
          const correct = answered && ans === q.correctIndex;
          const isCurrent = idx === currentIndex;

          let stateStyle = 'bg-white border-slate-200 text-slate-600 hover:border-slate-300';
          if (answered && correct) {
            stateStyle = 'bg-emerald-50 border-emerald-300 text-emerald-800';
          } else if (answered && !correct) {
            stateStyle = 'bg-rose-50 border-rose-300 text-rose-800';
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`h-9 rounded-lg border font-mono text-xs font-semibold tabular-nums flex items-center justify-center gap-1 transition-colors cursor-pointer ${stateStyle} ${
                isCurrent ? 'ring-2 ring-[#1D4ED8] ring-offset-1 border-[#1D4ED8]' : ''
              }`}
            >
              <span>{idx + 1}</span>
              {answered &&
                (correct ? (
                  <Check className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : (
                  <X className="w-3 h-3 text-rose-700 shrink-0" aria-hidden="true" />
                ))}
            </button>
          );
        })}
      </div>

      {/* Question Card */}
      <motion.section
        key={question.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8"
      >
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] leading-snug text-balance">
          {question.question}
        </h2>

        {!isAnswered && (
          <p className="mt-2 text-xs sm:text-sm text-slate-500">
            {t.quiz.selectHint}
          </p>
        )}

        {/* Options list */}
        <div className="mt-5 sm:mt-6 flex flex-col gap-3" role="radiogroup" aria-label={question.question}>
          {question.options.map((optionText, optIdx) => {
            const isThisSelected = selectedOption === optIdx;
            const isThisCorrect = optIdx === question.correctIndex;

            let cardClasses =
              'bg-white border-slate-200 text-[#0F172A] hover:border-[#1D4ED8] hover:bg-[#F8FAFF]';
            let letterClasses = 'bg-slate-100 text-slate-700';

            if (isAnswered) {
              if (isThisCorrect) {
                cardClasses = 'bg-emerald-50/80 border-emerald-500 text-emerald-950';
                letterClasses = 'bg-emerald-600 text-white';
              } else if (isThisSelected && !isThisCorrect) {
                cardClasses = 'bg-rose-50/80 border-rose-400 text-rose-950';
                letterClasses = 'bg-rose-600 text-white';
              } else {
                cardClasses = 'bg-slate-50/60 border-slate-200 text-slate-500';
                letterClasses = 'bg-slate-100 text-slate-400';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={isAnswered}
                onClick={() => onSelectAnswer(currentIndex, optIdx)}
                className={`w-full text-left flex items-start sm:items-center justify-between gap-3.5 px-4 py-3.5 min-h-[56px] rounded-xl border transition-colors ${cardClasses} ${
                  isAnswered ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${letterClasses}`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-snug font-medium">
                    {optionText}
                  </span>
                </div>

                {/* Dual-coded outcome indicator (never color alone) */}
                {isAnswered && isThisCorrect && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.quiz.correctAnswerTag}</span>
                  </span>
                )}
                {isAnswered && isThisSelected && !isThisCorrect && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800 whitespace-nowrap shrink-0">
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.quiz.optionChosen}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate note-grounded explanation */}
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
            className={`mt-6 rounded-xl border p-4 sm:p-5 ${
              isCorrect
                ? 'bg-emerald-50/50 border-emerald-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              )}
              <span
                className={`text-sm font-semibold ${
                  isCorrect ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {isCorrect ? t.quiz.correctLabel : t.quiz.incorrectLabel}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-800 leading-relaxed">
              {question.explanation}
            </p>

            {question.sourceSnippet && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-700">
                  {t.quiz.fromNotesLabel}:
                </span>{' '}
                <span className="italic">“{question.sourceSnippet}”</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Navigation footer */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onChangeIndex(currentIndex - 1)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.quiz.previousQuestion}</span>
          </button>

          <span className="hidden md:inline text-xs text-slate-400">
            {t.quiz.keyboardHint}
          </span>

          <button
            type="button"
            disabled={!isAnswered}
            onClick={handlePrimaryNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>
              {allAnswered && isLastQuestion
                ? t.quiz.finishQuiz
                : t.quiz.nextQuestion}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    </main>
  );
}
