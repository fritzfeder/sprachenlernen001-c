import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AudioSettings, LanguageCode} from '../types/language';

const AUDIO_STORAGE_KEY = 'linguapad_audio_settings_v1';

export type SpeechStatus = 'idle' | 'speaking' | 'paused';

function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AudioSettings>;
      return {
        rate: typeof parsed.rate === 'number' ? Math.min(1.3, Math.max(0.6, parsed.rate)) : 0.95,
        voiceByLang: parsed.voiceByLang ?? {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return {rate: 0.95, voiceByLang: {}};
}

export function useSpeechEngine(activeLang: LanguageCode) {
  const [settings, setSettings] = useState<AudioSettings>(loadAudioSettings);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [activeText, setActiveText] = useState<string>('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    if (!isSupported) return;
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
    };
    syncVoices();
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
    };
  }, [isSupported]);

  const matchingVoices = useMemo(() => {
    const base = activeLang.split('-')[0].toLowerCase();
    const exact = voices.filter((v) => v.lang.toLowerCase() === activeLang.toLowerCase());
    const prefix = voices.filter(
      (v) =>
        v.lang.toLowerCase().startsWith(base) &&
        v.lang.toLowerCase() !== activeLang.toLowerCase()
    );
    return [...exact, ...prefix];
  }, [voices, activeLang]);

  const selectedVoiceURI = settings.voiceByLang[activeLang] ?? matchingVoices.at(0)?.voiceURI ?? '';

  const setRate = useCallback((rate: number) => {
    const clamped = Math.round(Math.min(1.3, Math.max(0.6, rate)) * 100) / 100;
    setSettings((prev) => ({...prev, rate: clamped}));
  }, []);

  const setVoiceForLang = useCallback((lang: LanguageCode, voiceURI: string) => {
    setSettings((prev) => ({
      ...prev,
      voiceByLang: {...prev.voiceByLang, [lang]: voiceURI},
    }));
  }, []);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setStatus('idle');
    setActiveText('');
  }, [isSupported]);

  const speakText = useCallback(
    (text: string, langOverride?: LanguageCode) => {
      if (!isSupported || !text.trim()) return;
      const targetLang = langOverride ?? activeLang;

      // Cancel any queued utterance before speaking (iOS Safari reliability)
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang;
      utterance.rate = settings.rate;

      const preferredURI = settings.voiceByLang[targetLang];
      const base = targetLang.split('-')[0].toLowerCase();
      const chosenVoice =
        voices.find((v) => v.voiceURI === preferredURI) ??
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(base));

      if (chosenVoice) {
        utterance.voice = chosenVoice;
      }

      utterance.onstart = () => {
        setStatus('speaking');
        setActiveText(text);
      };
      utterance.onend = () => {
        setStatus('idle');
        setActiveText('');
      };
      utterance.onerror = () => {
        setStatus('idle');
        setActiveText('');
      };

      utteranceRef.current = utterance;
      setStatus('speaking');
      setActiveText(text);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, activeLang, settings.rate, settings.voiceByLang, voices]
  );

  const togglePause = useCallback(() => {
    if (!isSupported) return;
    if (status === 'speaking') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  }, [isSupported, status]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    voices,
    matchingVoices,
    selectedVoiceURI,
    rate: settings.rate,
    status,
    activeText,
    setRate,
    setVoiceForLang,
    speakText,
    togglePause,
    stop,
  };
}
