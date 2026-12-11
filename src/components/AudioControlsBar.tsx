import React from 'react';
import {Pause, Play, Square, Volume2} from 'lucide-react';
import {LANGUAGES, LANGUAGE_MAP} from '../data/languages';
import {SpeechStatus} from '../hooks/useSpeechEngine';
import {LanguageCode} from '../types/language';

interface AudioControlsBarProps {
  activeLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onVoiceChange: (uri: string) => void;
  rate: number;
  onRateChange: (rate: number) => void;
  status: SpeechStatus;
  isSpeechSupported: boolean;
  onPlayActive: () => void;
  onTogglePause: () => void;
  onStop: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const AudioControlsBar: React.FC<AudioControlsBarProps> = ({
  activeLang,
  onLangChange,
  voices,
  selectedVoiceURI,
  onVoiceChange,
  rate,
  onRateChange,
  status,
  isSpeechSupported,
  onPlayActive,
  onTogglePause,
  onStop,
  darkMode,
  onToggleDarkMode,
}) => {
  const langMeta = LANGUAGE_MAP[activeLang];

  return (
    <section
      aria-label="Sprach- und Audio-Einstellungen"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label
            htmlFor="language-select"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Lernsprache
          </label>
          <select
            id="language-select"
            value={activeLang}
            onChange={(e) => onLangChange(e.target.value as LanguageCode)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base font-medium text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label} — {lang.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="voice-select"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Systemstimme (Browser / iPadOS)
          </label>
          <select
            id="voice-select"
            value={selectedVoiceURI}
            onChange={(e) => onVoiceChange(e.target.value)}
            disabled={!isSpeechSupported || voices.length === 0}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 disabled:opacity-60 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {voices.length === 0 ? (
              <option value="">
                System-Standard ({activeLang})
              </option>
            ) : (
              voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="md:col-span-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <label htmlFor="speech-rate">Sprechtempo</label>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {rate.toFixed(2)}×
            </span>
          </div>
          <div className="mt-1.5 flex min-h-[44px] items-center gap-3">
            <input
              id="speech-rate"
              type="range"
              min={0.6}
              max={1.3}
              step={0.05}
              value={rate}
              onChange={(e) => onRateChange(parseFloat(e.target.value))}
              className="h-2 w-full cursor-pointer accent-sky-700"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Volume2 className="h-4 w-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
          <span>{langMeta.speechHint}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            {darkMode ? 'Helles Design' : 'Dunkles Design'}
          </button>

          <button
            type="button"
            onClick={onPlayActive}
            disabled={!isSpeechSupported}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Text vorlesen</span>
          </button>

          {status !== 'idle' && (
            <>
              <button
                type="button"
                onClick={onTogglePause}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>{status === 'paused' ? 'Weiter' : 'Pause'}</span>
              </button>
              <button
                type="button"
                onClick={onStop}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Stopp</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
