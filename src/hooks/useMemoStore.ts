import {useCallback, useEffect, useState} from 'react';
import {LanguageCode, MemoItem, PolishCase} from '../types/language';

const MEMO_STORAGE_KEY = 'lang_memo';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

function loadMemos(): MemoItem[] {
  try {
    const raw = localStorage.getItem(MEMO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MemoItem[]) : [];
  } catch {
    return [];
  }
}

export function useMemoStore() {
  const [memos, setMemos] = useState<MemoItem[]>(loadMemos);

  useEffect(() => {
    try {
      localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(memos));
    } catch {
      // ignore storage quota errors
    }
  }, [memos]);

  const addMemo = useCallback(
    (entry: {
      lang: LanguageCode;
      word: string;
      translation: string;
      reading?: string;
      context?: string;
      caseTag?: PolishCase;
    }): {added: boolean; item: MemoItem} => {
      const normalizedWord = entry.word.trim();
      const existing = memos.find(
        (m) =>
          m.lang === entry.lang &&
          m.word.toLowerCase() === normalizedWord.toLowerCase()
      );
      if (existing) {
        return {added: false, item: existing};
      }
      const now = Date.now();
      const newItem: MemoItem = {
        id: `memo-${now}-${Math.random().toString(36).slice(2, 7)}`,
        lang: entry.lang,
        word: normalizedWord,
        translation: entry.translation.trim(),
        reading: entry.reading?.trim() || undefined,
        context: entry.context?.trim() || undefined,
        caseTag: entry.caseTag,
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReview: now,
        createdAt: now,
      };
      setMemos((prev) => [newItem, ...prev]);
      return {added: true, item: newItem};
    },
    [memos]
  );

  const removeMemo = useCallback((id: string) => {
    setMemos((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const reviewMemo = useCallback((id: string, rating: ReviewRating) => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    setMemos((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        let ease = m.ease || 2.5;
        let reps = m.repetitions || 0;
        let interval = m.intervalDays || 0;

        if (rating === 'again') {
          reps = 0;
          interval = 0;
          ease = Math.max(1.3, ease - 0.2);
        } else if (rating === 'hard') {
          reps += 1;
          interval = reps === 1 ? 1 : Math.max(1, Math.round(interval * 1.2));
          ease = Math.max(1.3, ease - 0.15);
        } else if (rating === 'good') {
          reps += 1;
          interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
        } else {
          reps += 1;
          interval = reps === 1 ? 3 : Math.round(interval * ease * 1.3);
          ease = Math.min(3.0, ease + 0.1);
        }

        const nextReview = rating === 'again' ? now + 10 * 60 * 1000 : now + interval * dayMs;
        return {
          ...m,
          ease,
          repetitions: reps,
          intervalDays: interval,
          nextReview,
        };
      })
    );
  }, []);

  const exportAnkiTSV = useCallback(
    (filterLang?: LanguageCode | 'all') => {
      const target =
        filterLang && filterLang !== 'all'
          ? memos.filter((m) => m.lang === filterLang)
          : memos;
      const lines = target.map((m) => {
        const clean = (v?: string) => (v ?? '').replace(/\t|\r?\n/g, ' ').trim();
        return [
          clean(m.word),
          clean(m.translation),
          clean(m.reading),
          clean(m.context),
          m.lang,
        ].join('\t');
      });
      return lines.join('\n');
    },
    [memos]
  );

  const importAnkiTSV = useCallback(
    (rawText: string, defaultLang: LanguageCode): number => {
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      let imported = 0;
      const now = Date.now();
      const additions: MemoItem[] = [];

      for (const line of lines) {
        const cols = line.includes('\t') ? line.split('\t') : line.split(';');
        const word = cols[0]?.trim();
        const translation = cols[1]?.trim();
        if (!word || !translation) continue;
        const reading = cols[2]?.trim() || undefined;
        const context = cols[3]?.trim() || undefined;
        const langCol = cols[4]?.trim() as LanguageCode | undefined;
        const lang = langCol && langCol.includes('-') ? langCol : defaultLang;

        const exists =
          memos.some((m) => m.lang === lang && m.word.toLowerCase() === word.toLowerCase()) ||
          additions.some((m) => m.lang === lang && m.word.toLowerCase() === word.toLowerCase());
        if (exists) continue;

        additions.push({
          id: `memo-imp-${now}-${imported}-${Math.random().toString(36).slice(2, 6)}`,
          lang,
          word,
          translation,
          reading,
          context,
          ease: 2.5,
          intervalDays: 0,
          repetitions: 0,
          nextReview: now,
          createdAt: now,
        });
        imported += 1;
      }

      if (additions.length > 0) {
        setMemos((prev) => [...additions, ...prev]);
      }
      return imported;
    },
    [memos]
  );

  const exportBackupJSON = useCallback(() => {
    return JSON.stringify({version: 1, exportedAt: new Date().toISOString(), memos}, null, 2);
  }, [memos]);

  const importBackupJSON = useCallback((rawJson: string): number => {
    const parsed = JSON.parse(rawJson) as {memos?: MemoItem[]};
    const list = Array.isArray(parsed.memos) ? parsed.memos : [];
    let added = 0;
    setMemos((prev) => {
      const merged = [...prev];
      for (const item of list) {
        if (!item?.word || !item?.translation) continue;
        const dup = merged.some(
          (m) => m.lang === item.lang && m.word.toLowerCase() === item.word.toLowerCase()
        );
        if (!dup) {
          merged.push(item);
          added += 1;
        }
      }
      return merged;
    });
    return added;
  }, []);

  const seedStarterVocab = useCallback(() => {
    const now = Date.now();
    const starters: MemoItem[] = [
      {
        id: `seed-1-${now}`,
        lang: 'pl-PL',
        word: 'kawa bez mleka',
        translation: 'Kaffee ohne Milch',
        reading: 'KA-wa bes MLE-ka',
        context: 'Genitiv nach bez',
        caseTag: 'gen',
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReview: now,
        createdAt: now,
      },
      {
        id: `seed-2-${now}`,
        lang: 'pl-PL',
        word: 'jadę pociągiem',
        translation: 'ich fahre mit dem Zug',
        reading: 'JA-de po-TSCHON-gjem',
        context: 'Verkehrsmittel im Instrumental',
        caseTag: 'ins',
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReview: now,
        createdAt: now,
      },
      {
        id: `seed-3-${now}`,
        lang: 'sw-TZ',
        word: 'Asante sana',
        translation: 'Vielen Dank',
        reading: 'a-SAN-te SA-na',
        context: 'Höflichkeit im Alltag',
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReview: now,
        createdAt: now,
      },
    ];
    setMemos((prev) => {
      const next = [...prev];
      for (const s of starters) {
        if (!next.some((m) => m.word.toLowerCase() === s.word.toLowerCase() && m.lang === s.lang)) {
          next.push(s);
        }
      }
      return next;
    });
  }, []);

  return {
    memos,
    addMemo,
    removeMemo,
    reviewMemo,
    exportAnkiTSV,
    importAnkiTSV,
    exportBackupJSON,
    importBackupJSON,
    seedStarterVocab,
  };
}
