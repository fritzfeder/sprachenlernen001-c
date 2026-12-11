import React, {useMemo, useRef, useState} from 'react';
import {
  Download,
  Layers,
  Plus,
  RotateCw,
  Search,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import {LANGUAGES, LANGUAGE_MAP} from '../data/languages';
import {POLISH_CASE_MAP} from '../data/polishCases';
import {ReviewRating} from '../hooks/useMemoStore';
import {LanguageCode, MemoItem} from '../types/language';

interface MemoDeckSectionProps {
  activeLang: LanguageCode;
  memos: MemoItem[];
  onAddMemo: (entry: {
    lang: LanguageCode;
    word: string;
    translation: string;
    reading?: string;
    context?: string;
  }) => {added: boolean};
  onRemoveMemo: (id: string) => void;
  onReviewMemo: (id: string, rating: ReviewRating) => void;
  onExportAnkiTSV: (filterLang?: LanguageCode | 'all') => string;
  onImportAnkiTSV: (rawText: string, defaultLang: LanguageCode) => number;
  onExportBackupJSON: () => string;
  onImportBackupJSON: (rawJson: string) => number;
  onSeedStarterVocab: () => void;
  onSpeak: (text: string, langOverride?: LanguageCode) => void;
}

export const MemoDeckSection: React.FC<MemoDeckSectionProps> = ({
  activeLang,
  memos,
  onAddMemo,
  onRemoveMemo,
  onReviewMemo,
  onExportAnkiTSV,
  onImportAnkiTSV,
  onExportBackupJSON,
  onImportBackupJSON,
  onSeedStarterVocab,
  onSpeak,
}) => {
  const [filterLang, setFilterLang] = useState<LanguageCode | 'all'>('all');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'list' | 'flashcards' | 'sync'>('list');

  // Quick-add fields
  const [newWord, setNewWord] = useState('');
  const [newTrans, setNewTrans] = useState('');
  const [newReading, setNewReading] = useState('');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Import/Export state
  const [tsvInput, setTsvInput] = useState('');
  const [syncNotice, setSyncNotice] = useState('');
  const jsonFileRef = useRef<HTMLInputElement | null>(null);
  const tsvFileRef = useRef<HTMLInputElement | null>(null);

  const filteredMemos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memos.filter((m) => {
      if (filterLang !== 'all' && m.lang !== filterLang) return false;
      if (!q) return true;
      return (
        m.word.toLowerCase().includes(q) ||
        m.translation.toLowerCase().includes(q) ||
        (m.context ?? '').toLowerCase().includes(q)
      );
    });
  }, [memos, filterLang, search]);

  const dueCards = useMemo(() => {
    const now = Date.now();
    const sorted = [...filteredMemos].sort((a, b) => a.nextReview - b.nextReview);
    const due = sorted.filter((c) => c.nextReview <= now);
    return due.length > 0 ? due : sorted;
  }, [filteredMemos]);

  const activeCard = dueCards[cardIdx % Math.max(1, dueCards.length)];

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTrans.trim()) return;
    onAddMemo({
      lang: activeLang,
      word: newWord,
      translation: newTrans,
      reading: newReading,
    });
    setNewWord('');
    setNewTrans('');
    setNewReading('');
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], {type: mime});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRating = (rating: ReviewRating) => {
    if (!activeCard) return;
    onReviewMemo(activeCard.id, rating);
    setFlipped(false);
    setCardIdx((i) => (i + 1) % Math.max(1, dueCards.length));
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Lokal auf diesem iPad gespeichert</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{memos.length} Einträge</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
              Merkliste, Karteikarten &amp; Anki-Sync
            </h2>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                {id: 'list', label: 'Vokabelliste'},
                {id: 'flashcards', label: 'Karteikarten'},
                {id: 'sync', label: 'Anki & Backup'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        {mode !== 'sync' && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12 dark:border-slate-800">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Vokabel oder Übersetzung suchen…"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-base text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-5">
              <select
                aria-label="Nach Sprache filtern"
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value as LanguageCode | 'all')}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">Alle Sprachen ({memos.length})</option>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({memos.filter((m) => m.lang === l.code).length})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* MODE 1: Vocabulary List + Quick Add */}
      {mode === 'list' && (
        <div className="space-y-6">
          <form
            onSubmit={handleQuickAdd}
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Neue Vokabel für {LANGUAGE_MAP[activeLang].label} hinzufügen
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                type="text"
                dir={LANGUAGE_MAP[activeLang].dir}
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="Wort / Ausdruck"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 sm:col-span-4 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="text"
                value={newTrans}
                onChange={(e) => setNewTrans(e.target.value)}
                placeholder="Deutsche Übersetzung"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 sm:col-span-4 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="text"
                value={newReading}
                onChange={(e) => setNewReading(e.target.value)}
                placeholder="Lautschrift (optional)"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 sm:col-span-2 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 sm:col-span-2 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Speichern</span>
              </button>
            </div>
          </form>

          {filteredMemos.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <Layers className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
                Noch keine Vokabeln in dieser Ansicht
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Tippe im Lesetext auf beliebige Wörter, nutze den Offline-Trainer oder lade drei Starter-Beispiele.
              </p>
              {memos.length === 0 && (
                <button
                  type="button"
                  onClick={onSeedStarterVocab}
                  className="mt-4 min-h-[44px] rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  Starter-Vokabeln laden
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {filteredMemos.map((item) => {
                const langMeta = LANGUAGE_MAP[item.lang] ?? LANGUAGE_MAP['pl-PL'];
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{langMeta.label}</span>
                        {item.reading && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{item.reading}</span>
                          </>
                        )}
                        {item.caseTag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-semibold ${
                                POLISH_CASE_MAP[item.caseTag].badgeClasses
                              }`}
                            >
                              {POLISH_CASE_MAP[item.caseTag].code}
                            </span>
                          </>
                        )}
                      </div>
                      <p
                        dir={langMeta.dir}
                        className="mt-1 text-base font-bold text-slate-900 dark:text-slate-50"
                      >
                        {item.word}
                      </p>
                      <p className="text-sm text-sky-700 dark:text-sky-400">{item.translation}</p>
                      {item.context && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.context}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSpeak(item.word, item.lang)}
                        aria-label={`${item.word} vorlesen`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveMemo(item.id)}
                        aria-label={`${item.word} löschen`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Flashcards (SM-2-Light) */}
      {mode === 'flashcards' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {!activeCard ? (
            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Füge zuerst Wörter zur Merkliste hinzu, um mit Karteikarten zu lernen.
            </p>
          ) : (
            <div className="mx-auto max-w-xl space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{LANGUAGE_MAP[activeCard.lang]?.label ?? activeCard.lang}</span>
                <span className="font-mono">
                  Karte {(cardIdx % dueCards.length) + 1} / {dueCards.length} · Intervall:{' '}
                  {activeCard.intervalDays}d
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-950"
              >
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {flipped ? 'Übersetzung' : 'Tippen zum Umdrehen'}
                </span>
                <p
                  dir={LANGUAGE_MAP[activeCard.lang]?.dir ?? 'ltr'}
                  className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50"
                >
                  {flipped ? activeCard.translation : activeCard.word}
                </p>
                {!flipped && activeCard.reading && (
                  <p className="mt-2 font-mono text-sm text-slate-500 dark:text-slate-400">
                    {activeCard.reading}
                  </p>
                )}
                {flipped && activeCard.context && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {activeCard.context}
                  </p>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(activeCard.word, activeCard.lang)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Anhören</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>Umdrehen</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleRating('again')}
                  className="min-h-[44px] rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  Nochmal (10m)
                </button>
                <button
                  type="button"
                  onClick={() => handleRating('hard')}
                  className="min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                >
                  Schwer (1d)
                </button>
                <button
                  type="button"
                  onClick={() => handleRating('good')}
                  className="min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
                >
                  Gut
                </button>
                <button
                  type="button"
                  onClick={() => handleRating('easy')}
                  className="min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                >
                  Leicht
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: Anki TSV + JSON Backup */}
      {mode === 'sync' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Anki-CSV / TSV-Export &amp; -Import
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Tab-getrenntes Format (<span className="font-mono text-xs">Wort ⇥ Übersetzung ⇥ Lautschrift ⇥ Kontext ⇥ Sprache</span>) direkt für Anki Desktop/Mobile.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const tsv = onExportAnkiTSV(filterLang);
                  if (!tsv) {
                    setSyncNotice('Keine Vokabeln für den Export vorhanden.');
                    return;
                  }
                  downloadFile(tsv, 'linguapad-anki.tsv', 'text/tab-separated-values;charset=utf-8');
                  setSyncNotice('Anki-TSV-Datei heruntergeladen.');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Anki-TSV exportieren</span>
              </button>

              <button
                type="button"
                onClick={() => tsvFileRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>TSV-Datei wählen</span>
              </button>
              <input
                ref={tsvFileRef}
                type="file"
                accept=".tsv,.csv,.txt"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const txt = await file.text();
                  const count = onImportAnkiTSV(txt, activeLang);
                  setSyncNotice(`${count} neue Einträge aus Anki-Datei importiert.`);
                  e.target.value = '';
                }}
              />
            </div>

            <textarea
              rows={4}
              value={tsvInput}
              onChange={(e) => setTsvInput(e.target.value)}
              placeholder={'Oder Zeilen direkt einfügen:\nkawa\tKaffee\tKA-wa'}
              className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => {
                const count = onImportAnkiTSV(tsvInput, activeLang);
                setSyncNotice(`${count} neue Einträge importiert.`);
                setTsvInput('');
              }}
              className="mt-2.5 min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
            >
              Eingefügtes TSV importieren
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              iPad-Datensicherung (JSON-Backup)
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              iPadOS Safari kann Web-Speicher nach längerer Inaktivität im normalen Browser-Tab bereinigen. Sichere deine Merkliste regelmäßig als JSON-Datei in iCloud Drive oder Dateien.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const json = onExportBackupJSON();
                  downloadFile(json, 'linguapad-backup.json', 'application/json');
                  setSyncNotice('JSON-Backup heruntergeladen.');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>JSON-Backup speichern</span>
              </button>

              <button
                type="button"
                onClick={() => jsonFileRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>JSON wiederherstellen</span>
              </button>
              <input
                ref={jsonFileRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const txt = await file.text();
                    const count = onImportBackupJSON(txt);
                    setSyncNotice(`${count} Vokabeln aus Backup wiederhergestellt.`);
                  } catch {
                    setSyncNotice('Ungültige JSON-Backup-Datei.');
                  }
                  e.target.value = '';
                }}
              />
            </div>

            {syncNotice && (
              <p className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm font-medium text-sky-900 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                {syncNotice}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
