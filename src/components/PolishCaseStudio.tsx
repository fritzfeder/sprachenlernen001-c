import React, {useMemo, useState} from 'react';
import {
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  MESKOOSOBOWY_GUIDE,
  POLISH_CASES,
  POLISH_CASE_DRILLS,
  POLISH_CASE_MAP,
  POLISH_DECLENSION_ENTRIES,
} from '../data/polishCases';
import {LanguageCode, PolishCase} from '../types/language';

interface PolishCaseStudioProps {
  onSpeak: (text: string, langOverride?: LanguageCode) => void;
  onAddMemo: (entry: {
    lang: LanguageCode;
    word: string;
    translation: string;
    reading?: string;
    context?: string;
    caseTag?: PolishCase;
  }) => {added: boolean};
}

export const PolishCaseStudio: React.FC<PolishCaseStudioProps> = ({
  onSpeak,
  onAddMemo,
}) => {
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeclId, setSelectedDeclId] = useState(POLISH_DECLENSION_ENTRIES[0].id);
  const [memoToast, setMemoToast] = useState('');

  const drill = POLISH_CASE_DRILLS[drillIdx % POLISH_CASE_DRILLS.length];
  const drillCaseInfo = POLISH_CASE_MAP[drill.caseId];
  const isCorrect = selectedOption === drill.correctAnswer;

  const filteredDeclensions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return POLISH_DECLENSION_ENTRIES;
    return POLISH_DECLENSION_ENTRIES.filter(
      (entry) =>
        entry.lemma.toLowerCase().includes(q) ||
        entry.translation.toLowerCase().includes(q) ||
        entry.rows.some(
          (r) => r.singular.toLowerCase().includes(q) || r.plural.toLowerCase().includes(q)
        )
    );
  }, [searchQuery]);

  const activeDeclension =
    filteredDeclensions.find((d) => d.id === selectedDeclId) ?? filteredDeclensions[0];

  const handleSaveDrillPhrase = () => {
    const fullSentence = `${drill.promptBefore} ${drill.correctAnswer} ${drill.promptAfter}`.replace(
      ' .',
      '.'
    );
    const res = onAddMemo({
      lang: 'pl-PL',
      word: drill.correctAnswer,
      translation: `${drill.baseWord} (${drillCaseInfo.polishName})`,
      context: fullSentence,
      caseTag: drill.caseId,
    });
    setMemoToast(res.added ? 'In Merkliste gespeichert.' : 'Bereits in der Merkliste.');
    window.setTimeout(() => setMemoToast(''), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Case Drill */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Polnisch-Spezial</span>
              <span aria-hidden="true">·</span>
              <span>7-Fälle-Kasus-Drill</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Aufgabe {(drillIdx % POLISH_CASE_DRILLS.length) + 1} / {POLISH_CASE_DRILLS.length}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
              Welcher Fall passt in die Lücke?
            </h2>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${drillCaseInfo.badgeClasses}`}
          >
            <span>{drillCaseInfo.code}</span>
            <span aria-hidden="true">·</span>
            <span>{drillCaseInfo.polishName}</span>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-lg font-medium leading-relaxed text-slate-900 sm:text-xl dark:text-slate-100">
            {drill.promptBefore}{' '}
            <span className="inline-block min-w-[90px] border-b-2 border-sky-600 px-2 text-center font-bold text-sky-700 dark:text-sky-400">
              {selectedOption ?? `(${drill.baseWord})`}
            </span>{' '}
            {drill.promptAfter}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Grundform: <strong className="font-semibold text-slate-800 dark:text-slate-200">{drill.baseWord}</strong>
            {showHint && (
              <>
                {' · '}
                Auslöser: <span className="text-slate-700 dark:text-slate-300">{drill.triggerHint}</span>
              </>
            )}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {drill.options.map((opt) => {
            const picked = selectedOption === opt;
            let style =
              'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
            if (selectedOption) {
              if (opt === drill.correctAnswer) {
                style =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-100';
              } else if (picked) {
                style =
                  'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-100';
              }
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedOption(opt)}
                className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-base font-semibold transition-colors ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selectedOption && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
              isCorrect
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">
                {isCorrect ? 'Richtig!' : `Richtige Antwort: ${drill.correctAnswer}`}
              </p>
              <p className="mt-1">{drill.explanation}</p>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            {showHint ? 'Hinweis ausblenden' : 'Auslöser-Hinweis'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSpeak(
                `${drill.promptBefore} ${drill.correctAnswer} ${drill.promptAfter}`.replace(
                  ' .',
                  '.'
                ),
                'pl-PL'
              )
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Satz anhören</span>
          </button>
          <button
            type="button"
            onClick={handleSaveDrillPhrase}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>In Merkliste</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDrillIdx((i) => (i + 1) % POLISH_CASE_DRILLS.length);
              setSelectedOption(null);
              setShowHint(false);
            }}
            className="min-h-[44px] rounded-xl bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            Nächster Drill
          </button>
          {memoToast && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {memoToast}
            </span>
          )}
        </div>
      </section>

      {/* Expandable 7-Case Reference & Męskoosobowy Plural */}
      <details
        open
        className="group rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Nachschlagewerk: Die 7 polnischen Fälle &amp; Męskoosobowy-Plural
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Farbcodes, Fragewörter, typische Präpositionen und Pluralregeln
              </p>
            </div>
          </div>
          <ChevronDown className="h-5 w-5 text-slate-500 transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-6 border-t border-slate-100 p-5 sm:p-6 dark:border-slate-800">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {POLISH_CASES.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${c.badgeClasses}`}
                  >
                    <span>{c.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.polishName}</span>
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {c.germanName}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Fragen: {c.questions} · Präpositionen: {c.prepositions.join(', ')}
                </p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{c.coreUsage}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <div className="text-sm">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{c.example}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {c.exampleTranslation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpeak(c.example, 'pl-PL')}
                    aria-label={`${c.polishName} Beispiel vorlesen`}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Męskoosobowy Plural Section */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {MESKOOSOBOWY_GUIDE.title}
            </h4>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {MESKOOSOBOWY_GUIDE.summary}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {MESKOOSOBOWY_GUIDE.rules.map((rule) => (
                <div
                  key={rule.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {rule.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {rule.endings}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                    <div className="text-xs">
                      <p className="font-semibold text-sky-800 dark:text-sky-300">
                        {rule.example}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">{rule.translation}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpeak(rule.example, 'pl-PL')}
                      aria-label="Pluralbeispiel vorlesen"
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Searchable Declension Table */}
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Deklinations-Suche (Singular &amp; Plural)
              </h4>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Wort suchen (z. B. kawa, miasto)…"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-base text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {filteredDeclensions.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedDeclId(entry.id)}
                  className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeDeclension?.id === entry.id
                      ? 'bg-sky-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {entry.lemma} ({entry.translation})
                </button>
              ))}
            </div>

            {activeDeclension && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {activeDeclension.lemma}
                    </strong>{' '}
                    · {activeDeclension.translation} · {activeDeclension.genderLabel}
                  </span>
                  {activeDeclension.note && <span>{activeDeclension.note}</span>}
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      <th className="px-4 py-2.5 font-semibold">Fall</th>
                      <th className="px-4 py-2.5 font-semibold">Singular</th>
                      <th className="px-4 py-2.5 font-semibold">Plural</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeDeclension.rows.map((row) => {
                      const info = POLISH_CASE_MAP[row.caseId];
                      return (
                        <tr
                          key={row.caseId}
                          className="bg-white hover:bg-slate-50/60 dark:bg-slate-900 dark:hover:bg-slate-800/40"
                        >
                          <td className="px-4 py-2.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-semibold ${info.badgeClasses}`}
                            >
                              <span>{info.code}</span>
                              <span aria-hidden="true">·</span>
                              <span>{info.polishName}</span>
                            </span>
                          </td>
                          <td className="px-4 py-2.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(row.singular, 'pl-PL')}
                              className="min-h-[36px] font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-300"
                            >
                              {row.singular}
                            </button>
                          </td>
                          <td className="px-4 py-2.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(row.plural, 'pl-PL')}
                              className="min-h-[36px] font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-300"
                            >
                              {row.plural}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </details>
    </div>
  );
};
