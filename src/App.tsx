import {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  Calculator,
  Layers,
  Scale,
} from 'lucide-react';
import {AudioControlsBar} from './components/AudioControlsBar';
import {LessonStudio} from './components/LessonStudio';
import {MemoDeckSection} from './components/MemoDeckSection';
import {OfflineIndicator} from './components/OfflineIndicator';
import {OfflineTrainerSection} from './components/OfflineTrainerSection';
import {PolishCaseStudio} from './components/PolishCaseStudio';
import {PWAInstallButton} from './components/PWAInstallButton';
import {getLessonsForLanguage} from './data/lessons';
import {useMemoStore} from './hooks/useMemoStore';
import {useSpeechEngine} from './hooks/useSpeechEngine';
import {LanguageCode, Lesson} from './types/language';

type MainSection = 'lessons' | 'polish' | 'offline' | 'memo';

const LANG_STORAGE_KEY = 'linguapad_active_lang_v1';
const THEME_STORAGE_KEY = 'linguapad_theme_v1';

function loadInitialLang(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    if (saved) return saved;
  } catch {
    // ignore
  }
  return 'pl-PL';
}

function loadInitialDark(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeLang, setActiveLang] = useState<LanguageCode>(loadInitialLang);
  const [activeSection, setActiveSection] = useState<MainSection>('lessons');
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDark);

  const lessonsForLang = useMemo(() => getLessonsForLanguage(activeLang), [activeLang]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () => lessonsForLang.at(0)?.id ?? 'pl-kawiarnia'
  );
  const [customLesson, setCustomLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, activeLang);
    } catch {
      // ignore
    }
    const first = getLessonsForLanguage(activeLang).at(0);
    if (first) {
      setSelectedLessonId(first.id);
    }
    setCustomLesson(null);
  }, [activeLang]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  const activeLesson: Lesson = useMemo(() => {
    if (customLesson && customLesson.lang === activeLang) {
      return customLesson;
    }
    return (
      lessonsForLang.find((l) => l.id === selectedLessonId) ??
      lessonsForLang.at(0) ??
      getLessonsForLanguage('pl-PL')[0]
    );
  }, [customLesson, activeLang, lessonsForLang, selectedLessonId]);

  const speech = useSpeechEngine(activeLang);
  const memoStore = useMemoStore();

  const activeFullText = useMemo(() => {
    return activeLesson.sentences
      .map((s) =>
        s.tokens
          .map((tk) => (tk.isPunctuation ? tk.text : ` ${tk.text}`))
          .join('')
          .trim()
      )
      .join(' ');
  }, [activeLesson]);

  const navItems: {id: MainSection; label: string; icon: typeof BookOpen}[] = [
    {id: 'lessons', label: 'Lektionen', icon: BookOpen},
    {id: 'polish', label: 'Polnisch-Kasus', icon: Scale},
    {id: 'offline', label: 'Offline-Trainer', icon: Calculator},
    {id: 'memo', label: 'Merkliste', icon: Layers},
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-safe backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('lessons');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-50"
          >
            LinguaPad Studio
          </a>

          <nav
            aria-label="Hauptnavigation"
            className="hidden items-center gap-6 md:flex"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`min-h-[40px] border-b-2 px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-700 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-28 sm:px-6 md:pb-12 lg:px-8">
        <AudioControlsBar
          activeLang={activeLang}
          onLangChange={setActiveLang}
          voices={speech.matchingVoices}
          selectedVoiceURI={speech.selectedVoiceURI}
          onVoiceChange={(uri) => speech.setVoiceForLang(activeLang, uri)}
          rate={speech.rate}
          onRateChange={speech.setRate}
          status={speech.status}
          isSpeechSupported={speech.isSupported}
          onPlayActive={() => speech.speakText(activeFullText)}
          onTogglePause={speech.togglePause}
          onStop={speech.stop}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />

        {activeSection === 'lessons' && (
          <>
            <LessonStudio
              activeLang={activeLang}
              activeLesson={activeLesson}
              selectedLessonId={selectedLessonId}
              onSelectLessonId={setSelectedLessonId}
              customLesson={customLesson}
              onSetCustomLesson={setCustomLesson}
              onSpeak={(text) => speech.speakText(text)}
              onAddMemo={memoStore.addMemo}
            />
            <OfflineTrainerSection
              activeLang={activeLang}
              onSpeak={(text) => speech.speakText(text)}
              onAddMemo={memoStore.addMemo}
            />
          </>
        )}

        {activeSection === 'polish' && (
          <PolishCaseStudio
            onSpeak={(text, langOverride) => speech.speakText(text, langOverride)}
            onAddMemo={memoStore.addMemo}
          />
        )}

        {activeSection === 'offline' && (
          <OfflineTrainerSection
            activeLang={activeLang}
            onSpeak={(text) => speech.speakText(text)}
            onAddMemo={memoStore.addMemo}
          />
        )}

        {activeSection === 'memo' && (
          <MemoDeckSection
            activeLang={activeLang}
            memos={memoStore.memos}
            onAddMemo={memoStore.addMemo}
            onRemoveMemo={memoStore.removeMemo}
            onReviewMemo={memoStore.reviewMemo}
            onExportAnkiTSV={memoStore.exportAnkiTSV}
            onImportAnkiTSV={memoStore.importAnkiTSV}
            onExportBackupJSON={memoStore.exportBackupJSON}
            onImportBackupJSON={memoStore.importBackupJSON}
            onSeedStarterVocab={memoStore.seedStarterVocab}
            onSpeak={(text, langOverride) => speech.speakText(text, langOverride)}
          />
        )}
      </main>

      {/* Mobile / Narrow iPad Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 pb-safe backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium ${
                  active
                    ? 'text-sky-700 dark:text-sky-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
