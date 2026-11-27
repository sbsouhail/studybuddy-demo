export type UILanguage = 'en' | 'fr';

export type QuizLanguageOption = 'auto' | 'en' | 'fr';

export type AppView = 'notes' | 'quiz' | 'results' | 'history';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceSnippet: string;
}

export interface QuizData {
  id: string;
  quizTitle: string;
  language: UILanguage;
  questions: QuizQuestion[];
  sourceNotes: string;
  createdAt: string;
}

export interface SavedQuizRecord {
  id: string;
  quizTitle: string;
  language: UILanguage;
  questions: QuizQuestion[];
  sourceNotes: string;
  createdAt: string;
  lastScore: number | null;
  totalQuestions: number;
  completedAt: string | null;
}

export interface SampleNote {
  id: string;
  subject: string;
  title: string;
  summary: string;
  wordCount: number;
  language: UILanguage;
  content: string;
}
