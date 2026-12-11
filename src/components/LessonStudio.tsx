import React, {useEffect, useMemo, useState} from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {getLessonsForLanguage, tokenizeCustomText} from '../data/lessons';
import {LANGUAGE_MAP} from '../data/languages';
import {POLISH_CASE_MAP} from '../data/polishCases';
import {LanguageCode, Lesson, PolishCase, WordToken} from '../types/language';

interface LessonStudioProps {
  activeLang: LanguageCode;
  activeLesson: Lesson;
  selectedLessonId: string;
  onSelectLessonId: (id: string) => void;
  customLesson: Lesson | null;
  onSetCustomLesson: (lesson: Lesson | null) => void;
  onSpeak: (text: string) => void;
  onAddMemo: (entry: {
    lang: LanguageCode;
    word: string;
    translation: string;
    reading?: string;
    context?: string;
    caseTag?: PolishCase;
  }) => {added: boolean};
}

type StudioSubTab = 'read' | 'cloze' | 'builder';
type ClozeStrategy = 'content' | 'short' | 'polish-case';

interface ClozeSlot {
  id: string;
  answer: string;
  hint: string;
  caseTag?: PolishCase;
}

export const LessonStudio: React.FC<LessonStudioProps> = ({
  activeLang,
  activeLesson,
  selectedLessonId,
  onSelectLessonId,
  customLesson,
  onSetCustomLesson,
  onSpeak,
  onAddMemo,
}) => {
  const lessons = useMemo(() => getLessonsForLanguage(activeLang), [activeLang]);
  const langMeta = LANGUAGE_MAP[activeLang];

  const [subTab, setSubTab] = useState<StudioSubTab>('read');
  const [selectedWord, setSelectedWord] = useState<{
    token: WordToken;
    sentenceTranslation: string;
  } | null>(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [showCaseColors, setShowCaseColors] = useState(true);
  const [memoNotice, setMemoNotice] = useState<string>('');

  // Custom text composer
  const [showCustomComposer, setShowCustomComposer] = useState(false);
  const [customDraft, setCustomDraft] = useState('');

  // Comprehension questions state
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, number>>({});

  // Cloze state
  const [clozeStrategy, setClozeStrategy] = useState<ClozeStrategy>('content');
  const [clozeInputs, setClozeInputs] = useState<Record<string, string>>({});
  const [clozeChecked, setClozeChecked] = useState(false);
  const [clozeSeed, setClozeSeed] = useState(1);

  // Sentence builder state
  const [builderSentenceIdx, setBuilderSentenceIdx] = useState(0);
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);
  const [builderStatus, setBuilderStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    setSelectedWord(null);
    setQuestionAnswers({});
    setClozeInputs({});
    setClozeChecked(false);
    setBuilderSentenceIdx(0);
    setPickedTileIndices([]);
    setBuilderStatus('idle');
  }, [activeLesson.id, activeLang]);

  const handleSaveWord = (token: WordToken, context: string) => {
    const res = onAddMemo({
      lang: activeLang,
      word: token.text,
      translation: token.translation || token.lemma,
      reading: token.reading,
      context,
      caseTag: token.case,
    });
    setMemoNotice(
      res.added
        ? `„${token.text}“ in Merkliste gespeichert.`
        : `„${token.text}“ ist bereits in der Merkliste.`
    );
    window.setTimeout(() => setMemoNotice(''), 2600);
  };

  // Build local 0-token Cloze gaps
  const clozeData = useMemo(() => {
    const slots: Record<string, ClozeSlot> = {};
    const tokenGaps = new Map<string, string>();
    let gapCount = 0;

    activeLesson.sentences.forEach((sentence, sIdx) => {
      const wordIndices = sentence.tokens
        .map((tk, idx) => ({tk, idx}))
        .filter(({tk}) => !tk.isPunctuation);

      const candidates = wordIndices.filter(({tk}) => {
        if (clozeStrategy === 'polish-case' && activeLang === 'pl-PL') {
          return Boolean(tk.case && tk.case !== 'nom');
        }
        if (clozeStrategy === 'short') {
          return tk.text.length <= 4;
        }
        return tk.text.length >= 4;
      });

      const pool = candidates.length > 0 ? candidates : wordIndices;
      if (pool.length > 0) {
        const pick = pool[(sIdx * 3 + clozeSeed) % pool.length];
        const slotId = `gap-${sIdx}-${pick.idx}`;
        slots[slotId] = {
          id: slotId,
          answer: pick.tk.text,
          hint: pick.tk.translation || pick.tk.lemma,
          caseTag: pick.tk.case,
        };
        tokenGaps.set(`${sIdx}-${pick.idx}`, slotId);
        gapCount += 1;
      }
    });

    const wordBank = Object.values(slots)
      .map((s) => s.answer)
      .sort((a, b) => a.localeCompare(b));

    return {slots, tokenGaps, gapCount, wordBank};
  }, [activeLesson, clozeStrategy, clozeSeed, activeLang]);

  // Sentence builder tiles
  const activeBuilderSentence =
    activeLesson.sentences[builderSentenceIdx % Math.max(1, activeLesson.sentences.length)];

  const builderWords = useMemo(() => {
    if (!activeBuilderSentence) return [];
    return activeBuilderSentence.tokens.filter((tk) => !tk.isPunctuation).map((tk) => tk.text);
  }, [activeBuilderSentence]);

  const shuffledTiles = useMemo(() => {
    const indexed = builderWords.map((word, originalIdx) => ({word, originalIdx}));
    // Deterministic-ish shuffle per sentence index + word length
    return [...indexed].sort((a, b) => {
      const scoreA = (a.word.charCodeAt(0) * 17 + a.originalIdx * 31 + builderSentenceIdx * 7) % 97;
      const scoreB = (b.word.charCodeAt(0) * 17 + b.originalIdx * 31 + builderSentenceIdx * 7) % 97;
      return scoreA - scoreB;
    });
  }, [builderWords, builderSentenceIdx]);

  const assembledSentence = pickedTileIndices.map((idx) => shuffledTiles[idx]?.word ?? '').join(
    activeLang === 'zh-CN' ? '' : ' '
  );
  const expectedSentence = builderWords.join(activeLang === 'zh-CN' ? '' : ' ');

  const checkBuilder = () => {
    const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
    setBuilderStatus(normalize(assembledSentence) === normalize(expectedSentence) ? 'correct' : 'wrong');
  };

  const applyCustomText = () => {
    if (!customDraft.trim()) return;
    const tokenized = tokenizeCustomText(customDraft, activeLang);
    onSetCustomLesson(tokenized);
    setShowCustomComposer(false);
  };

  return (
    <div className="space-y-6">
      {/* Lesson Selector + Custom Text Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{langMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span>Niveau {activeLesson.level}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.topic}</span>
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {activeLesson.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {activeLesson.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lessons.map((lesson) => {
              const isActive = !customLesson && selectedLessonId === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    onSetCustomLesson(null);
                    onSelectLessonId(lesson.id);
                  }}
                  className={`min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-sky-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lesson.level}: {lesson.topic}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowCustomComposer((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                customLesson || showCustomComposer
                  ? 'border border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Eigener Text</span>
            </button>
          </div>
        </div>

        {showCustomComposer && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <label
              htmlFor="custom-lesson-textarea"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Eigenen Text in {langMeta.label} einfügen (lokale Segmentierung, 0 Kosten)
            </label>
            <textarea
              id="custom-lesson-textarea"
              rows={3}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              placeholder={`Sätze auf ${langMeta.label} einfügen, um sie vorlesen zu lassen oder als Lückentext & Satzbau zu üben…`}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={applyCustomText}
                className="min-h-[44px] rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
              >
                Text laden
              </button>
              {customLesson && (
                <button
                  type="button"
                  onClick={() => {
                    onSetCustomLesson(null);
                    setShowCustomComposer(false);
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  Zurück zur Lektion
                </button>
              )}
            </div>
          </div>
        )}

        {/* Sub-mode tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                {id: 'read', label: 'Lesetext & Fragen'},
                {id: 'cloze', label: 'Lückentext'},
                {id: 'builder', label: 'Satzbau-Drill'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  subTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {subTab === 'read' && (
            <div className="flex flex-wrap items-center gap-2">
              {activeLang === 'pl-PL' && (
                <button
                  type="button"
                  onClick={() => setShowCaseColors((v) => !v)}
                  className="min-h-[40px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {showCaseColors ? 'Kasus-Markierung: An' : 'Kasus-Markierung: Aus'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowTranslations((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {showTranslations ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showTranslations ? 'Übersetzung: An' : 'Übersetzung: Aus'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SUBTAB 1: Interactive Reading + Word Inspector + Comprehension */}
      {subTab === 'read' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tippe auf ein beliebiges Wort für Übersetzung, Lautschrift und Audio.
              </p>

              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {activeLesson.sentences.map((sentence) => {
                  const fullSentenceText = sentence.tokens
                    .map((tk) => (tk.isPunctuation ? tk.text : ` ${tk.text}`))
                    .join('')
                    .trim();
                  return (
                    <div key={sentence.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          dir={langMeta.dir}
                          className={`flex flex-wrap items-baseline gap-y-2 text-lg leading-relaxed sm:text-xl ${
                            activeLang === 'zh-CN' ? 'gap-x-1' : 'gap-x-1.5'
                          }`}
                        >
                          {sentence.tokens.map((tk, idx) => {
                            if (tk.isPunctuation) {
                              return (
                                <span
                                  key={`${sentence.id}-${idx}`}
                                  className="text-slate-500 dark:text-slate-400"
                                >
                                  {tk.text}
                                </span>
                              );
                            }
                            const isSelected =
                              selectedWord?.token.text === tk.text &&
                              selectedWord?.sentenceTranslation === sentence.translation;
                            const caseStyle =
                              showCaseColors && tk.case
                                ? `underline decoration-2 underline-offset-4 ${POLISH_CASE_MAP[tk.case].underlineClasses}`
                                : '';
                            return (
                              <button
                                key={`${sentence.id}-${idx}`}
                                type="button"
                                onClick={() => {
                                  setSelectedWord({
                                    token: tk,
                                    sentenceTranslation: sentence.translation,
                                  });
                                  onSpeak(tk.text);
                                }}
                                className={`min-h-[40px] rounded-lg px-1.5 py-0.5 font-medium transition-colors ${caseStyle} ${
                                  isSelected
                                    ? 'bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-100'
                                    : 'text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                {tk.text}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSpeak(fullSentenceText)}
                          aria-label="Satz vorlesen"
                          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {showTranslations && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                          {sentence.translation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Comprehension Questions */}
            {activeLesson.questions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Verständnisfragen
                </h3>
                <div className="mt-4 space-y-5">
                  {activeLesson.questions.map((q, qIdx) => {
                    const chosen = questionAnswers[q.id];
                    const isAnswered = chosen !== undefined;
                    const isCorrect = chosen === q.correctIndex;
                    return (
                      <div key={q.id} className="space-y-2.5">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {q.options.map((opt, oIdx) => {
                            const active = chosen === oIdx;
                            let btnStyle =
                              'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                            if (active && oIdx === q.correctIndex) {
                              btnStyle =
                                'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-100';
                            } else if (active && oIdx !== q.correctIndex) {
                              btnStyle =
                                'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-100';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setQuestionAnswers((prev) => ({...prev, [q.id]: oIdx}))
                                }
                                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition-colors ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isAnswered && (
                          <p
                            className={`text-xs font-medium ${
                              isCorrect
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {isCorrect ? 'Richtig: ' : 'Hinweis: '}
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Word Inspector */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Wort-Details
              </h3>

              {!selectedWord ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Tippe links im Lesetext auf ein Wort, um Bedeutung, Grundform, Lautschrift und Kasus zu sehen.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        dir={langMeta.dir}
                        className="text-2xl font-bold text-slate-900 dark:text-slate-50"
                      >
                        {selectedWord.token.text}
                      </span>
                      {selectedWord.token.pos && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedWord.token.pos}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-base font-semibold text-sky-700 dark:text-sky-400">
                      {selectedWord.token.translation}
                    </p>
                  </div>

                  <dl className="space-y-2 border-t border-slate-100 pt-3 text-sm dark:border-slate-800">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">Grundform</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {selectedWord.token.lemma}
                      </dd>
                    </div>
                    {selectedWord.token.reading && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">Aussprache</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200">
                          {selectedWord.token.reading}
                        </dd>
                      </div>
                    )}
                    {selectedWord.token.case && (
                      <div className="pt-1">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                          Polnischer Kasus
                        </dt>
                        <dd
                          className={`mt-1 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            POLISH_CASE_MAP[selectedWord.token.case].badgeClasses
                          }`}
                        >
                          <span>{POLISH_CASE_MAP[selectedWord.token.case].code}</span>
                          <span aria-hidden="true">·</span>
                          <span>{POLISH_CASE_MAP[selectedWord.token.case].polishName}</span>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onSpeak(selectedWord.token.text)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Wort anhören</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveWord(selectedWord.token, selectedWord.sentenceTranslation)
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
                    >
                      <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                      <span>In Merkliste speichern</span>
                    </button>
                  </div>

                  {memoNotice && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {memoNotice}
                    </p>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* SUBTAB 2: Local 0-Token Cloze Generator */}
      {subTab === 'cloze' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Lokaler Lückentext-Generator (0 Tokens)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Erzeugt automatisch Lücken direkt aus dem aktiven Text.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Lückenfokus"
                value={clozeStrategy}
                onChange={(e) => {
                  setClozeStrategy(e.target.value as ClozeStrategy);
                  setClozeInputs({});
                  setClozeChecked(false);
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="content">Inhaltswörter</option>
                <option value="short">Kurze Funktionswörter</option>
                {activeLang === 'pl-PL' && (
                  <option value="polish-case">Polnische Kasus-Formen</option>
                )}
              </select>
              <button
                type="button"
                onClick={() => {
                  setClozeSeed((s) => s + 1);
                  setClozeInputs({});
                  setClozeChecked(false);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Neue Lücken</span>
              </button>
            </div>
          </div>

          {/* Word Bank for iPad tap convenience */}
          <div className="mt-4 border-y border-slate-100 py-3 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Wort-Hilfe (antippen füllt die nächste offene Lücke):
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {clozeData.wordBank.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => {
                    const nextGap = Object.keys(clozeData.slots).find(
                      (slotId) => !clozeInputs[slotId]?.trim()
                    );
                    if (nextGap) {
                      setClozeInputs((prev) => ({...prev, [nextGap]: word}));
                    }
                  }}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-sky-50 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {activeLesson.sentences.map((sentence, sIdx) => (
              <div key={sentence.id} className="space-y-1">
                <div
                  dir={langMeta.dir}
                  className="flex flex-wrap items-center gap-x-2 gap-y-2 text-lg leading-relaxed text-slate-900 dark:text-slate-100"
                >
                  {sentence.tokens.map((tk, tIdx) => {
                    const gapId = clozeData.tokenGaps.get(`${sIdx}-${tIdx}`);
                    if (!gapId) {
                      return <span key={`${sentence.id}-${tIdx}`}>{tk.text}</span>;
                    }
                    const slot = clozeData.slots[gapId];
                    const userVal = clozeInputs[gapId] ?? '';
                    const isRight =
                      userVal.trim().toLowerCase() === slot.answer.trim().toLowerCase();
                    return (
                      <span key={gapId} className="inline-flex items-center gap-1.5">
                        <input
                          type="text"
                          value={userVal}
                          onChange={(e) =>
                            setClozeInputs((prev) => ({...prev, [gapId]: e.target.value}))
                          }
                          placeholder={slot.hint}
                          aria-label={`Lücke: ${slot.hint}`}
                          className={`min-h-[40px] w-36 rounded-lg border px-2.5 py-1 text-base font-medium focus:outline-none ${
                            clozeChecked
                              ? isRight
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100'
                                : 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-100'
                              : 'border-slate-300 bg-white text-slate-900 focus:border-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
                          }`}
                        />
                        {clozeChecked && !isRight && (
                          <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                            ({slot.answer})
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{sentence.translation}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setClozeChecked(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Antworten prüfen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const filled: Record<string, string> = {};
                Object.values(clozeData.slots).forEach((slot) => {
                  filled[slot.id] = slot.answer;
                });
                setClozeInputs(filled);
                setClozeChecked(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Lösung zeigen</span>
            </button>
          </div>
        </div>
      )}

      {/* SUBTAB 3: Sentence Builder Drill */}
      {subTab === 'builder' && activeBuilderSentence && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Satzbau-Drill (Tippe die Wörter in der richtigen Reihenfolge)
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Bedeutung: <strong className="text-slate-900 dark:text-slate-100">{activeBuilderSentence.translation}</strong>
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Satz {(builderSentenceIdx % activeLesson.sentences.length) + 1} /{' '}
              {activeLesson.sentences.length}
            </span>
          </div>

          {/* Assembled drop zone */}
          <div
            dir={langMeta.dir}
            className="mt-5 min-h-[76px] rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-950"
          >
            {pickedTileIndices.length === 0 ? (
              <p className="text-sm text-slate-400">
                Tippe unten auf die Wortbausteine, um den Satz zusammenzusetzen…
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pickedTileIndices.map((tileIdx, orderPos) => (
                  <button
                    key={`${tileIdx}-${orderPos}`}
                    type="button"
                    onClick={() => {
                      setPickedTileIndices((prev) => prev.filter((_, i) => i !== orderPos));
                      setBuilderStatus('idle');
                    }}
                    className="min-h-[44px] rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-base font-medium text-slate-900 shadow-xs hover:bg-rose-50 dark:border-sky-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {shuffledTiles[tileIdx]?.word}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Word pool */}
          <div dir={langMeta.dir} className="mt-4 flex flex-wrap gap-2">
            {shuffledTiles.map((tile, tileIdx) => {
              const used = pickedTileIndices.includes(tileIdx);
              return (
                <button
                  key={`${tile.word}-${tile.originalIdx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPickedTileIndices((prev) => [...prev, tileIdx]);
                    setBuilderStatus('idle');
                  }}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-base font-medium transition-colors ${
                    used
                      ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-600'
                      : 'border-slate-300 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  {tile.word}
                </button>
              );
            })}
          </div>

          {builderStatus !== 'idle' && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                builderStatus === 'correct'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {builderStatus === 'correct'
                  ? 'Perfekt zusammengesetzt!'
                  : `Noch nicht ganz. Ziel: ${expectedSentence}`}
              </span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={checkBuilder}
              disabled={pickedTileIndices.length === 0}
              className="min-h-[44px] rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Prüfen
            </button>
            <button
              type="button"
              onClick={() => onSpeak(expectedSentence)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>Zielsatz anhören</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPickedTileIndices([]);
                setBuilderStatus('idle');
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              Zurücksetzen
            </button>
            <button
              type="button"
              onClick={() => {
                setBuilderSentenceIdx((i) => (i + 1) % activeLesson.sentences.length);
                setPickedTileIndices([]);
                setBuilderStatus('idle');
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              Nächster Satz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
