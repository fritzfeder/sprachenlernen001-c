export type LanguageCode =
  | 'pl-PL'
  | 'sw-TZ'
  | 'en-GB'
  | 'en-US'
  | 'it-IT'
  | 'es-ES'
  | 'fr-FR'
  | 'ro-RO'
  | 'pt-PT'
  | 'ar-SA'
  | 'tr-TR'
  | 'zh-CN';

export type PolishCase = 'nom' | 'gen' | 'dat' | 'akk' | 'ins' | 'lok' | 'vok';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
  currencyCode: string;
  currencySymbol: string;
  currencyMajor: [string, string, string]; // [singular, plural2_4, plural5+]
  currencyMinor: [string, string, string];
  speechHint: string;
}

export interface WordToken {
  text: string;
  lemma: string;
  translation: string;
  reading?: string;
  pos?: string;
  case?: PolishCase;
  isPunctuation?: boolean;
}

export interface LessonSentence {
  id: string;
  tokens: WordToken[];
  translation: string;
}

export interface ComprehensionQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  lang: LanguageCode;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  title: string;
  subtitle: string;
  topic: string;
  sentences: LessonSentence[];
  questions: ComprehensionQuestion[];
}

export interface PolishCaseInfo {
  id: PolishCase;
  code: string;
  polishName: string;
  germanName: string;
  questions: string;
  prepositions: string[];
  coreUsage: string;
  example: string;
  exampleTranslation: string;
  badgeClasses: string;
  underlineClasses: string;
}

export interface PolishDeclensionRow {
  caseId: PolishCase;
  singular: string;
  plural: string;
}

export interface PolishDeclensionEntry {
  id: string;
  lemma: string;
  translation: string;
  gender: 'm-pers' | 'm-anim' | 'm-inan' | 'fem' | 'neut' | 'adj';
  genderLabel: string;
  note?: string;
  rows: PolishDeclensionRow[];
}

export interface PolishCaseDrillItem {
  id: string;
  caseId: PolishCase;
  promptBefore: string;
  promptAfter: string;
  baseWord: string;
  options: string[];
  correctAnswer: string;
  triggerHint: string;
  explanation: string;
}

export interface MemoItem {
  id: string;
  lang: LanguageCode;
  word: string;
  translation: string;
  reading?: string;
  context?: string;
  caseTag?: PolishCase;
  ease: number;
  intervalDays: number;
  repetitions: number;
  nextReview: number;
  createdAt: number;
}

export interface AudioSettings {
  rate: number;
  voiceByLang: Partial<Record<LanguageCode, string>>;
}

export type TrainerCategory = 'numbers' | 'time' | 'dates' | 'prices';

export interface OfflineTrainerPrompt {
  id: string;
  category: TrainerCategory;
  displayPrompt: string;
  spokenText: string;
  germanMeaning: string;
  grammarNote?: string;
}
