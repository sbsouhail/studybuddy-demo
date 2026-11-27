import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { QuizLanguageOption, SampleNote, UILanguage } from '../types/quiz';
import type { Translations } from '../data/translations';
import { SAMPLE_NOTES } from '../data/translations';

interface NotesStudioProps {
  language: UILanguage;
  t: Translations;
  notes: string;
  quizLanguage: QuizLanguageOption;
  isGenerating: boolean;
  error: string | null;
  onNotesChange: (value: string) => void;
  onQuizLanguageChange: (value: QuizLanguageOption) => void;
  onGenerate: () => void;
  onClearError: () => void;
}

export function NotesStudio({
  language,
  t,
  notes,
  quizLanguage,
  isGenerating,
  error,
  onNotesChange,
  onQuizLanguageChange,
  onGenerate,
  onClearError,
}: NotesStudioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);

  const trimmedLength = notes.trim().length;
  const wordCount = notes.trim() ? notes.trim().split(/\s+/).length : 0;
  const isReady = trimmedLength >= 80 && trimmedLength <= 40000;
  const samples: SampleNote[] = SAMPLE_NOTES[language];

  const loadingStages = [
    t.notes.generatingStage1,
    t.notes.generatingStage2,
    t.notes.generatingStage3,
  ];

  useEffect(() => {
    if (!isGenerating) {
      setLoadingStageIndex(0);
      return;
    }

    const timer1 = window.setTimeout(() => setLoadingStageIndex(1), 2200);
    const timer2 = window.setTimeout(() => setLoadingStageIndex(2), 5200);

    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [isGenerating]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    onClearError();
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isTextLike =
      lower.endsWith('.txt') ||
      lower.endsWith('.md') ||
      file.type.startsWith('text/');

    if (!isTextLike) {
      setFileError(t.notes.unsupportedFileError);
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      onNotesChange(content.slice(0, 40000));
    };
    reader.onerror = () => {
      setFileError(t.notes.fileReadError);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleSelectSample = (sample: SampleNote) => {
    setFileError(null);
    onClearError();
    onNotesChange(sample.content);
    textareaRef.current?.focus();
    textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const displayError = fileError || error;

  const langOptions: { value: QuizLanguageOption; label: string }[] = [
    { value: 'auto', label: t.notes.langAuto },
    { value: 'en', label: t.notes.langEn },
    { value: 'fr', label: t.notes.langFr },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
      {/* Intro heading */}
      <div className="max-w-2xl mb-7 sm:mb-9">
        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-tight text-balance">
          {t.notes.heading}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
          {t.notes.subtitle}
        </p>
      </div>

      {/* Main 12-column responsive workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        {/* Left 7 columns: Primary Notes Studio */}
        <section
          aria-label={t.notes.label}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
        >
          {/* Editor top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <label
                htmlFor="course-notes-input"
                className="text-sm font-semibold text-[#0F172A]"
              >
                {t.notes.label}
              </label>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {wordCount} {t.notes.words}
              </span>
              <span className="text-xs text-slate-300" aria-hidden="true">
                ·
              </span>
              <span
                className={`text-xs ${
                  isReady ? 'text-emerald-700 font-medium' : 'text-slate-500'
                }`}
              >
                {isReady ? t.notes.readyHint : t.notes.minHint}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileChange}
                className="hidden"
                aria-hidden="true"
              />
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 hover:text-[#0F172A] bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.notes.uploadFile}</span>
              </button>

              {notes.length > 0 && (
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    onNotesChange('');
                    setFileError(null);
                    onClearError();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.notes.clearNotes}</span>
                </button>
              )}
            </div>
          </div>

          {/* Notes textarea */}
          <textarea
            ref={textareaRef}
            id="course-notes-input"
            value={notes}
            onChange={(e) => {
              if (fileError) setFileError(null);
              if (error) onClearError();
              onNotesChange(e.target.value);
            }}
            disabled={isGenerating}
            placeholder={t.notes.placeholder}
            rows={13}
            className="w-full min-h-[260px] sm:min-h-[320px] rounded-xl border border-slate-200 bg-[#FAFBFD] px-4 py-3.5 text-[15px] leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] transition-colors resize-y disabled:opacity-60"
          />

          {/* Error banner */}
          {displayError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-snug">{displayError}</p>
            </div>
          )}

          {/* Controls footer: quiz language + primary CTA */}
          <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-600">
                {t.notes.quizLanguageLabel}
              </span>
              <div
                role="group"
                aria-label={t.notes.quizLanguageLabel}
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg w-fit"
              >
                {langOptions.map((opt) => {
                  const active = quizLanguage === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => onQuizLanguageChange(opt.value)}
                      className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onGenerate}
              disabled={!isReady || isGenerating}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>{t.notes.generatingCta}</span>
                </>
              ) : (
                <>
                  <span>{t.notes.generateCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {/* Generation progress feedback */}
          {isGenerating && (
            <div
              aria-live="polite"
              className="mt-4 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between gap-3"
            >
              <span className="text-sm text-slate-700">
                {loadingStages[loadingStageIndex]}
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                {loadingStageIndex + 1}/3
              </span>
            </div>
          )}
        </section>

        {/* Right 5 columns: Sample university notes & grounding guide */}
        <aside className="lg:col-span-5 flex flex-col gap-7">
          {/* Curated sample notes */}
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              {t.notes.samplesHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.notes.samplesSubheading}</p>

            <div className="mt-4 flex flex-col gap-3">
              {samples.map((sample) => (
                <div
                  key={sample.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{sample.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {sample.wordCount} {t.notes.words}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#0F172A]">
                    {sample.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {sample.summary}
                  </p>
                  <div className="mt-3.5">
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleSelectSample(sample)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                    >
                      <span>{t.notes.useSample}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grounding explanation */}
          <div className="pt-6 border-t border-slate-200">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              {t.notes.groundingHeading}
            </h2>
            <ol className="mt-3.5 space-y-3">
              {t.notes.groundingItems.map((item, idx) => (
                <li key={idx} className="flex items-baseline gap-3 text-sm text-slate-600 leading-relaxed">
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </main>
  );
}
