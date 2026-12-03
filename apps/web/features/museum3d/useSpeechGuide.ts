"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MuseumLanguage } from "./types";

const LANG_TAGS: Record<MuseumLanguage, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar-SA",
};

const PREFERRED_VOICE_HINTS: Record<MuseumLanguage, string[]> = {
  fr: ["vivienne", "denise", "henri", "thomas", "amelie", "audrey", "hortense"],
  en: ["aria", "jenny", "guy", "samantha", "daniel", "serena", "ava"],
  ar: ["zariyah", "hamed", "salma", "shakir", "maged", "laila", "mariam", "tarik"],
};

function scoreVoice(voice: SpeechSynthesisVoice, lang: MuseumLanguage): number {
  const vLang = voice.lang.toLowerCase();
  const vName = voice.name.toLowerCase();
  const target = LANG_TAGS[lang].toLowerCase();

  // Reject voices from unrelated languages
  if (!vLang.startsWith(lang)) return -1000;

  let score = 0;
  if (vLang === target) score += 35;
  else score += 15;

  // Prefer modern neural / natural cloud voices over robotic local SAPI voices
  if (vName.includes("natural") || vName.includes("neural")) score += 140;
  if (vName.includes("online")) score += 90;
  if (vName.includes("google")) score += 85;
  if (vName.includes("enhanced") || vName.includes("premium") || vName.includes("siri")) {
    score += 75;
  }
  if (!voice.localService) score += 50;

  for (const hint of PREFERRED_VOICE_HINTS[lang]) {
    if (vName.includes(hint)) {
      score += 45;
      break;
    }
  }

  // Slightly deprioritize generic older robotic defaults if a better one exists
  if (vName.includes("espeak") || vName.includes("compact")) score -= 60;

  return score;
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: MuseumLanguage,
): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v, lang);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function normalizeForSpeech(text: string): string {
  return text
    .replace(/\s*[—–·|]\s*/g, ", ")
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoSentences(text: string): string[] {
  const cleaned = normalizeForSpeech(text);
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?؟]+[.!?؟]?/g);
  return (parts ?? [cleaned]).map((s) => s.trim()).filter(Boolean);
}

export interface SpeechGuideState {
  supported: boolean;
  isSpeaking: boolean;
  currentCaption: string;
  activeId: string | null;
  speak: (text: string, lang: MuseumLanguage, id?: string) => void;
  stop: () => void;
  toggle: (text: string, lang: MuseumLanguage, id?: string) => void;
}

export function useSpeechGuide(): SpeechGuideState {
  const [supported, setSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentCaption, setCurrentCaption] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const sessionRef = useRef(0);
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeId;
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const pauseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const hasSynth =
      typeof window !== "undefined" && "speechSynthesis" in window;
    setSupported(hasSynth);
    if (!hasSynth) return;

    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const list = synth.getVoices();
      if (list.length) voicesRef.current = list;
    };
    syncVoices();
    synth.addEventListener?.("voiceschanged", syncVoices);

    return () => {
      sessionRef.current++;
      if (pauseTimerRef.current !== null) {
        globalThis.clearTimeout(pauseTimerRef.current);
      }
      synth.removeEventListener?.("voiceschanged", syncVoices);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    sessionRef.current++;
    if (pauseTimerRef.current !== null) {
      globalThis.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentCaption("");
    setActiveId(null);
  }, []);

  const speak = useCallback(
    (text: string, lang: MuseumLanguage, id?: string) => {
      const sentences = splitIntoSentences(text);
      if (!sentences.length) return;

      const session = ++sessionRef.current;
      if (pauseTimerRef.current !== null) {
        globalThis.clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      setActiveId(id ?? null);
      setIsSpeaking(true);

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        let idx = 0;
        setCurrentCaption(sentences[0]);
        const advance = () => {
          if (sessionRef.current !== session) return;
          idx++;
          if (idx >= sentences.length) {
            setIsSpeaking(false);
            setCurrentCaption("");
            setActiveId(null);
            return;
          }
          setCurrentCaption(sentences[idx]);
          pauseTimerRef.current = globalThis.setTimeout(
            advance,
            Math.max(2200, sentences[idx].length * 55),
          ) as unknown as number;
        };
        pauseTimerRef.current = globalThis.setTimeout(
          advance,
          Math.max(2200, sentences[0].length * 55),
        ) as unknown as number;
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const liveVoices = synth.getVoices();
      const pool = liveVoices.length ? liveVoices : voicesRef.current;
      const voice = pickBestVoice(pool, lang);
      const targetTag = voice?.lang || LANG_TAGS[lang];

      let index = 0;
      const speakNext = () => {
        if (sessionRef.current !== session) return;
        if (index >= sentences.length) {
          setIsSpeaking(false);
          setCurrentCaption("");
          setActiveId(null);
          return;
        }
        const chunk = sentences[index];
        setCurrentCaption(chunk);

        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = targetTag;
        if (voice) utter.voice = voice;
        // Conversational docent cadence & warm inflection
        utter.rate = lang === "ar" ? 0.92 : 0.95;
        utter.pitch = 1.02;
        utter.volume = 1;

        utter.onend = () => {
          if (sessionRef.current !== session) return;
          index++;
          // Natural 240ms breath pause between sentences
          pauseTimerRef.current = globalThis.setTimeout(
            speakNext,
            240,
          ) as unknown as number;
        };
        utter.onerror = () => {
          if (sessionRef.current !== session) return;
          setIsSpeaking(false);
          setCurrentCaption("");
          setActiveId(null);
        };
        synth.speak(utter);
      };

      speakNext();
    },
    [],
  );

  const toggle = useCallback(
    (text: string, lang: MuseumLanguage, id?: string) => {
      if (isSpeaking && (!id || activeIdRef.current === id)) {
        stop();
      } else {
        speak(text, lang, id);
      }
    },
    [isSpeaking, speak, stop],
  );

  return {
    supported,
    isSpeaking,
    currentCaption,
    activeId,
    speak,
    stop,
    toggle,
  };
}
