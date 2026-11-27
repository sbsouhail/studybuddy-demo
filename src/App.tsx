import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { NotesStudio } from './components/NotesStudio';
import { QuizRunner } from './components/QuizRunner';
import { ResultsSummary } from './components/ResultsSummary';
import { HistoryView } from './components/HistoryView';
import { TRANSLATIONS } from './data/translations';
import type {
  AppView,
  QuizData,
  QuizLanguageOption,
  QuizQuestion,
  SavedQuizRecord,
  UILanguage,
} from './types/quiz';

const LANG_STORAGE_KEY = 'studybuddy_ui_lang_v1';
const HISTORY_STORAGE_KEY = 'studybuddy_history_v1';

function getInitialLanguage(): UILanguage {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('fr')) {
      return 'fr';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function loadSavedHistory(): SavedQuizRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedQuizRecord[]) : [];
  } catch {
    return [];
  }
}

function reshuffleQuestionsForRetake(questions: QuizQuestion[]): QuizQuestion[] {
  return questions.map((q) => {
    if (q.options.length !== 4) return q;
    const tagged = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = tagged[i];
      tagged[i] = tagged[j];
      tagged[j] = tmp;
    }
    const newCorrectIndex = tagged.findIndex((item) => item.isCorrect);
    return {
      ...q,
      options: tagged.map((item) => item.text),
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });
}

export default function App() {
  const [language, setLanguage] = useState<UILanguage>(getInitialLanguage);
  const [quizLanguage, setQuizLanguage] = useState<QuizLanguageOption>('auto');
  const [activeView, setActiveView] = useState<AppView>('notes');

  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [history, setHistory] = useState<SavedQuizRecord[]>(loadSavedHistory);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language]);

  const persistHistory = useCallback((next: SavedQuizRecord[]) => {
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 15)));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'fr' : 'en'));
  };

  const requestQuizFromApi = useCallback(
    async (sourceText: string, langChoice: QuizLanguageOption) => {
      setError(null);
      setIsGenerating(true);

      try {
        const response = await fetch('/api/quiz/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            notes: sourceText,
            language: langChoice,
          }),
        });

        const payload = (await response.json()) as {
          quizTitle?: string;
          language?: UILanguage;
          questions?: QuizQuestion[];
          error?: string;
        };

        if (!response.ok || !Array.isArray(payload.questions) || payload.questions.length === 0) {
          throw new Error(
            payload.error ||
              (language === 'fr'
                ? 'Impossible de générer le quiz pour le moment. Réessayez dans un instant.'
                : 'Could not generate the quiz right now. Please try again in a moment.')
          );
        }

        const nowIso = new Date().toISOString();
        const quizId = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        const createdQuiz: QuizData = {
          id: quizId,
          quizTitle:
            payload.quizTitle || (language === 'fr' ? 'Quiz de révision' : 'Study Quiz'),
          language: payload.language === 'fr' ? 'fr' : 'en',
          questions: payload.questions,
          sourceNotes: sourceText,
          createdAt: nowIso,
        };

        const newRecord: SavedQuizRecord = {
          ...createdQuiz,
          lastScore: null,
          totalQuestions: createdQuiz.questions.length,
          completedAt: null,
        };

        setActiveQuiz(createdQuiz);
        setSelectedAnswers({});
        setCurrentIndex(0);
        persistHistory([newRecord, ...history].slice(0, 15));
        setActiveView('quiz');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : language === 'fr'
              ? 'Une erreur réseau est survenue.'
              : 'A network error occurred. Please check your connection and try again.';
        setError(msg);
        setActiveView('notes');
      } finally {
        setIsGenerating(false);
      }
    },
    [history, language, persistHistory]
  );

  const handleGenerate = () => {
    if (!notes.trim()) return;
    void requestQuizFromApi(notes, quizLanguage);
  };

  const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
    setSelectedAnswers((prev) => {
      if (prev[questionIndex] !== undefined) return prev;
      return { ...prev, [questionIndex]: optionIndex };
    });
  };

  const handleFinishQuiz = () => {
    if (!activeQuiz) return;

    const score = activeQuiz.questions.reduce((acc, q, idx) => {
      return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
    }, 0);

    const completedAt = new Date().toISOString();
    const updatedHistory = history.map((item) =>
      item.id === activeQuiz.id
        ? { ...item, lastScore: score, completedAt }
        : item
    );
    persistHistory(updatedHistory);
    setActiveView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetakeQuiz = () => {
    if (!activeQuiz) return;
    setActiveQuiz({
      ...activeQuiz,
      questions: reshuffleQuestionsForRetake(activeQuiz.questions),
    });
    setSelectedAnswers({});
    setCurrentIndex(0);
    setActiveView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegenerateFromSameNotes = () => {
    if (!activeQuiz) return;
    setNotes(activeQuiz.sourceNotes);
    void requestQuizFromApi(activeQuiz.sourceNotes, quizLanguage);
  };

  const handlePracticeSaved = (record: SavedQuizRecord) => {
    setActiveQuiz({
      id: record.id,
      quizTitle: record.quizTitle,
      language: record.language,
      questions: reshuffleQuestionsForRetake(record.questions),
      sourceNotes: record.sourceNotes,
      createdAt: record.createdAt,
    });
    setSelectedAnswers({});
    setCurrentIndex(0);
    setActiveView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSavedNotes = (record: SavedQuizRecord) => {
    setNotes(record.sourceNotes);
    setError(null);
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryItem = (id: string) => {
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const handleNavigate = (view: AppView) => {
    if ((view === 'quiz' || view === 'results') && !activeQuiz) {
      setActiveView('notes');
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <Header
        language={language}
        t={t}
        activeView={activeView}
        hasActiveQuiz={activeQuiz !== null}
        historyCount={history.length}
        onNavigate={handleNavigate}
        onToggleLanguage={handleToggleLanguage}
      />

      <div className="flex-1">
        {activeView === 'notes' && (
          <NotesStudio
            language={language}
            t={t}
            notes={notes}
            quizLanguage={quizLanguage}
            isGenerating={isGenerating}
            error={error}
            onNotesChange={setNotes}
            onQuizLanguageChange={setQuizLanguage}
            onGenerate={handleGenerate}
            onClearError={() => setError(null)}
          />
        )}

        {activeView === 'quiz' && activeQuiz && (
          <QuizRunner
            quiz={activeQuiz}
            t={t}
            currentIndex={currentIndex}
            selectedAnswers={selectedAnswers}
            onSelectAnswer={handleSelectAnswer}
            onChangeIndex={setCurrentIndex}
            onFinish={handleFinishQuiz}
            onBackToNotes={() => {
              setNotes(activeQuiz.sourceNotes);
              setActiveView('notes');
            }}
          />
        )}

        {activeView === 'results' && activeQuiz && (
          <ResultsSummary
            quiz={activeQuiz}
            t={t}
            selectedAnswers={selectedAnswers}
            isRegenerating={isGenerating}
            onRetake={handleRetakeQuiz}
            onRegenerate={handleRegenerateFromSameNotes}
            onNewNotes={() => {
              setNotes('');
              setError(null);
              setActiveView('notes');
            }}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            language={language}
            t={t}
            records={history}
            onPractice={handlePracticeSaved}
            onLoadNotes={handleLoadSavedNotes}
            onDelete={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
            onGoCreate={() => setActiveView('notes')}
          />
        )}
      </div>

      <footer className="border-t border-slate-200/80 py-5 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>StudyBuddy</span>
          <span>
            {language === 'fr'
              ? 'Questions générées uniquement à partir de vos notes de cours.'
              : 'Every question and explanation is grounded strictly in your pasted course notes.'}
          </span>
        </div>
      </footer>
    </div>
  );
}
