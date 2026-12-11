import React, {useEffect, useState} from 'react';
import {
  BookmarkPlus,
  ChevronDown,
  Ear,
  Eye,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import {LANGUAGE_MAP} from '../data/languages';
import {
  generateOfflinePrompt,
  ntFormatDate,
  ntFormatPrice,
  ntFormatTime,
  ntNumToWords,
} from '../utils/offlineTrainer';
import {LanguageCode, OfflineTrainerPrompt, TrainerCategory} from '../types/language';

interface OfflineTrainerSectionProps {
  activeLang: LanguageCode;
  onSpeak: (text: string) => void;
  onAddMemo: (entry: {
    lang: LanguageCode;
    word: string;
    translation: string;
    context?: string;
  }) => {added: boolean};
}

const CATEGORIES: {id: TrainerCategory; label: string; subtitle: string}[] = [
  {id: 'numbers', label: 'Zahlen (0–9.999)', subtitle: 'Kardinalzahlen & Zählregeln'},
  {id: 'time', label: 'Uhrzeiten', subtitle: 'Inkl. Umgangssprache'},
  {id: 'dates', label: 'Daten', subtitle: 'Tag & Monat (z. B. Genitiv)'},
  {id: 'prices', label: 'Preise', subtitle: 'Währungen & Endungen'},
];

export const OfflineTrainerSection: React.FC<OfflineTrainerSectionProps> = ({
  activeLang,
  onSpeak,
  onAddMemo,
}) => {
  const langMeta = LANGUAGE_MAP[activeLang];
  const [category, setCategory] = useState<TrainerCategory>('numbers');
  const [prompt, setPrompt] = useState<OfflineTrainerPrompt>(() =>
    generateOfflinePrompt('numbers', activeLang)
  );
  const [listeningTest, setListeningTest] = useState(false);
  const [revealed, setRevealed] = useState(true);
  const [userAnswer, setUserAnswer] = useState('');
  const [memoMessage, setMemoMessage] = useState('');

  // Quick manual sandbox inputs
  const [customNum, setCustomNum] = useState('42');

  useEffect(() => {
    const next = generateOfflinePrompt(category, activeLang);
    setPrompt(next);
    setRevealed(!listeningTest);
    setUserAnswer('');
  }, [activeLang, category, listeningTest]);

  const nextExercise = (speakImmediately = false) => {
    const next = generateOfflinePrompt(category, activeLang);
    setPrompt(next);
    setRevealed(!listeningTest);
    setUserAnswer('');
    if (speakImmediately) {
      onSpeak(next.spokenText);
    }
  };

  const handleSaveToMemo = () => {
    const res = onAddMemo({
      lang: activeLang,
      word: prompt.spokenText,
      translation: prompt.germanMeaning,
      context: prompt.grammarNote,
    });
    setMemoMessage(res.added ? 'In Merkliste gespeichert.' : 'Bereits gespeichert.');
    window.setTimeout(() => setMemoMessage(''), 2400);
  };

  const parsedCustomNum = Math.min(9999, Math.max(0, Number.parseInt(customNum || '0', 10) || 0));
  const customSpoken = ntNumToWords(parsedCustomNum, activeLang);

  // Also offer a quick preview of today's date in the active language
  const now = new Date();
  const todayFormatted = ntFormatDate(
    now.getDate(),
    now.getMonth(),
    now.getFullYear(),
    activeLang
  );
  const sampleTime = ntFormatTime(16, 30, activeLang);
  const samplePrice = ntFormatPrice(12, 50, activeLang);

  const isAnswerMatch =
    userAnswer.trim().length > 0 &&
    userAnswer.trim().toLowerCase() === prompt.spokenText.trim().toLowerCase();

  return (
    <details
      open
      className="group rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Offline-Trainer</span>
            <span aria-hidden="true">·</span>
            <span>0 Tokens</span>
            <span aria-hidden="true">·</span>
            <span>{langMeta.label}</span>
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-50">
            Zahlen, Uhrzeiten, Daten &amp; Preise
          </h2>
        </div>
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
      </summary>

      <div className="space-y-6 border-t border-slate-100 p-5 sm:p-6 dark:border-slate-800">
        {/* Category Switcher + Listening Test Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.id
                    ? 'bg-sky-700 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const nextMode = !listeningTest;
              setListeningTest(nextMode);
              setRevealed(!nextMode);
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              listeningTest
                ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-600 dark:bg-sky-950/60 dark:text-sky-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Ear className="h-4 w-4" aria-hidden="true" />
            <span>Hör-Test-Modus: {listeningTest ? 'An' : 'Aus'}</span>
          </button>
        </div>

        {/* Active Exercise Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {listeningTest && !revealed
                  ? 'Höre dir die Aufgabe an und prüfe danach die Lösung'
                  : 'Aufgabe'}
              </span>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                {listeningTest && !revealed ? '••• Hör-Test •••' : prompt.displayPrompt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSpeak(prompt.spokenText)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Vorlesen</span>
              </button>
              <button
                type="button"
                onClick={() => nextExercise(listeningTest)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Neue Aufgabe</span>
              </button>
            </div>
          </div>

          {listeningTest && (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                dir={langMeta.dir}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder={`Gehörtes auf ${langMeta.label} eintippen…`}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setRevealed((r) => !r)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>{revealed ? 'Verbergen' : 'Lösung aufdecken'}</span>
              </button>
            </div>
          )}

          {listeningTest && userAnswer.trim().length > 0 && (
            <p
              className={`mt-2 text-xs font-semibold ${
                isAnswerMatch
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAnswerMatch
                ? 'Exakt richtig geschrieben!'
                : 'Tipp: Decke die Lösung auf, um Rechtschreibung und Endungen zu vergleichen.'}
            </p>
          )}

          {revealed && (
            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p
                dir={langMeta.dir}
                className="text-xl font-bold text-sky-800 sm:text-2xl dark:text-sky-300"
              >
                {prompt.spokenText}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {prompt.germanMeaning} · {prompt.grammarNote}
                </p>
                <button
                  type="button"
                  onClick={handleSaveToMemo}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                  <span>In Merkliste</span>
                </button>
              </div>
              {memoMessage && (
                <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {memoMessage}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Instant Number Converter + Quick Reference Strip */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 p-4 lg:col-span-5 dark:border-slate-800">
            <label
              htmlFor="quick-number-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Sofort-Zahlenwandler (0–9.999)
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="quick-number-input"
                type="number"
                min={0}
                max={9999}
                value={customNum}
                onChange={(e) => setCustomNum(e.target.value)}
                className="min-h-[44px] w-28 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-base font-semibold text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => onSpeak(customSpoken)}
                aria-label="Zahl vorlesen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p dir={langMeta.dir} className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {customSpoken}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
            <button
              type="button"
              onClick={() => onSpeak(sampleTime.spoken)}
              className="rounded-xl border border-slate-200 p-3.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
            >
              <span className="text-xs text-slate-500 dark:text-slate-400">16:30 Uhr</span>
              <p dir={langMeta.dir} className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {sampleTime.spoken}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onSpeak(todayFormatted.spoken)}
              className="rounded-xl border border-slate-200 p-3.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
            >
              <span className="text-xs text-slate-500 dark:text-slate-400">Heutiges Datum</span>
              <p dir={langMeta.dir} className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {todayFormatted.spoken}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onSpeak(samplePrice.spoken)}
              className="rounded-xl border border-slate-200 p-3.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
            >
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {samplePrice.display}
              </span>
              <p dir={langMeta.dir} className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {samplePrice.spoken}
              </p>
            </button>
          </div>
        </div>
      </div>
    </details>
  );
};
