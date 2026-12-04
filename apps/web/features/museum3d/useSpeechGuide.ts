"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MuseumLanguage } from "./types";
import rawManifest from "./narration-manifest.json";

interface NarrationManifestEntry {
  src: string;
  hash: string;
  cues: Array<[number, number, string]>;
}

const NARRATION_BY_LANG_HASH = new Map<string, NarrationManifestEntry>();
for (const [key, entry] of Object.entries(
  rawManifest as unknown as Record<string, NarrationManifestEntry>,
)) {
  const parts = key.split("-");
  const lang = key.startsWith("intro-") ? parts[1] : parts[parts.length - 2];
  if (lang && entry?.hash) {
    NARRATION_BY_LANG_HASH.set(`${lang}:${entry.hash}`, entry);
  }
}

function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

function pickCaptionForTime(
  cues: Array<[number, number, string]>,
  currentSec: number,
  durationSec: number,
): string {
  if (!cues.length) return "";
  const hasRealTimings = cues.some((c) => c[1] > 0);
  if (hasRealTimings) {
    for (let i = cues.length - 1; i >= 0; i--) {
      if (currentSec + 0.08 >= cues[i]![0]) {
        return cues[i]![2];
      }
    }
    return cues[0]![2];
  }
  const totalChars = cues.reduce((acc, c) => acc + c[2].length, 0) || 1;
  const ratio = durationSec > 0 ? Math.min(1, currentSec / durationSec) : 0;
  let acc = 0;
  for (const [, , txt] of cues) {
    acc += txt.length / totalChars;
    if (ratio <= acc) return txt;
  }
  return cues[cues.length - 1]![2];
}

const LANG_TAGS: Record<MuseumLanguage, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar-SA",
};

const PREFERRED_VOICE_HINTS: Record<MuseumLanguage, string[]> = {
  fr: ["vivienne", "denise", "henri", "remy", "eloise", "celeste", "alain", "amelie", "thomas", "audrey"],
  en: ["ava", "andrew", "emma", "brian", "aria", "jenny", "guy", "sonia", "ryan", "samantha", "daniel", "serena"],
  ar: ["zariyah", "hamed", "salma", "shakir", "fatima", "hamdan", "laila", "maged", "tarik"],
};

const ROBOTIC_VOICE_HINTS = [
  "hortense",
  "paul",
  "julie",
  "david",
  "zira",
  "mark",
  "hazel",
  "george",
  "naayf",
  "espeak",
  "compact",
  "festival",
];

function scoreVoice(voice: SpeechSynthesisVoice, lang: MuseumLanguage): number {
  const vLang = voice.lang.toLowerCase().replace("_", "-");
  const vName = voice.name.toLowerCase();
  const target = LANG_TAGS[lang].toLowerCase();

  // Strictly match voices from the requested language
  const baseLang = vLang.split("-")[0];
  if (baseLang !== lang) return -10000;

  let score = 0;
  if (vLang === target) score += 45;
  else if (lang === "en" && (vLang === "en-gb" || vLang === "en-us")) score += 40;
  else if (lang === "ar" && (vLang === "ar-sa" || vLang === "ar-eg" || vLang === "ar-ae")) score += 40;
  else score += 20;

  // Strongly prefer human-sounding neural / natural / online voices
  if (vName.includes("natural") || vName.includes("neural")) score += 260;
  if (vName.includes("online") || vName.includes("multilingual")) score += 150;
  if (vName.includes("google")) score += 130;
  if (vName.includes("studio") || vName.includes("wavenet")) score += 120;
  if (vName.includes("enhanced") || vName.includes("premium") || vName.includes("siri")) {
    score += 100;
  }
  if (!voice.localService) score += 75;

  for (let i = 0; i < PREFERRED_VOICE_HINTS[lang].length; i++) {
    if (vName.includes(PREFERRED_VOICE_HINTS[lang][i]!)) {
      score += 65 - i * 3;
      break;
    }
  }

  // Penalize legacy robotic SAPI voices when neural voices exist
  for (const bad of ROBOTIC_VOICE_HINTS) {
    if (vName.includes(bad)) {
      score -= 140;
      break;
    }
  }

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

function normalizeForSpeech(text: string, lang: MuseumLanguage): string {
  const yearConnector =
    lang === "ar" ? " إلى " : lang === "en" ? " to " : " à ";
  const approxWord =
    lang === "ar" ? "نحو " : lang === "en" ? "about " : "environ ";
  const andWord =
    lang === "ar" ? " و" : lang === "en" ? " and " : " et ";
  const degWord =
    lang === "ar" ? " درجة" : lang === "en" ? " degrees" : " degrés";

  return text
    .replace(/\b(\d{4})\s*[—–-]\s*(\d{4})\b/g, `$1${yearConnector}$2`)
    .replace(/~(\d)/g, `${approxWord}$1`)
    .replace(/(\d+)\s*°C/g, `$1${degWord}`)
    .replace(/\s+&\s+/g, andWord)
    .replace(/\s*[—–·|]\s*/g, ", ")
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

interface SpeechChunk {
  text: string;
  pauseMs: number;
}

function splitIntoChunks(text: string, lang: MuseumLanguage): SpeechChunk[] {
  const cleaned = normalizeForSpeech(text, lang);
  if (!cleaned) return [];
  const rawSentences = (cleaned.match(/[^.!?؟]+[.!?؟]?/g) ?? [cleaned])
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: SpeechChunk[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= 155) {
      chunks.push({ text: sentence, pauseMs: 185 });
      continue;
    }
    // Gently split long sentences on commas/semicolons so neural TTS breathes naturally without clipping
    const parts = sentence.split(/(?<=[,;،])\s+/);
    let buf = "";
    for (const part of parts) {
      if (buf && buf.length + part.length > 145) {
        chunks.push({ text: buf.trim(), pauseMs: 80 });
        buf = part;
      } else {
        buf = buf ? `${buf} ${part}` : part;
      }
    }
    if (buf.trim()) {
      chunks.push({ text: buf.trim(), pauseMs: 185 });
    }
  }
  return chunks;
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
  const isSpeakingRef = useRef(false);
  isSpeakingRef.current = isSpeaking;
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeId;
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const pauseTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const captionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const hasAudio = typeof window !== "undefined" && typeof Audio !== "undefined";
    const hasSynth =
      typeof window !== "undefined" && "speechSynthesis" in window;
    setSupported(hasAudio || hasSynth);
    if (!hasSynth) {
      return () => {
        sessionRef.current++;
        if (captionTimerRef.current !== null) {
          globalThis.clearInterval(captionTimerRef.current);
        }
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = "";
        }
      };
    }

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
      if (captionTimerRef.current !== null) {
        globalThis.clearInterval(captionTimerRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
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
    if (captionTimerRef.current !== null) {
      globalThis.clearInterval(captionTimerRef.current);
      captionTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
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
      const chunks = splitIntoChunks(text, lang);
      if (!chunks.length) return;

      const session = ++sessionRef.current;
      if (pauseTimerRef.current !== null) {
        globalThis.clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      if (captionTimerRef.current !== null) {
        globalThis.clearInterval(captionTimerRef.current);
        captionTimerRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      setActiveId(id ?? null);
      setIsSpeaking(true);

      const studioClip = NARRATION_BY_LANG_HASH.get(`${lang}:${fnv1a(text)}`);
      if (studioClip && typeof Audio !== "undefined") {
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = studioClip.src;
        audio.currentTime = 0;
        audio.volume = 1;
        setCurrentCaption(studioClip.cues[0]?.[2] ?? chunks[0]!.text);

        const syncCaption = () => {
          if (sessionRef.current !== session) return;
          const cap = pickCaptionForTime(
            studioClip.cues,
            audio.currentTime,
            Number.isFinite(audio.duration) ? audio.duration : 0,
          );
          if (cap) setCurrentCaption(cap);
        };

        captionTimerRef.current = globalThis.setInterval(
          syncCaption,
          120,
        ) as unknown as number;

        audio.onended = () => {
          if (sessionRef.current !== session) return;
          if (captionTimerRef.current !== null) {
            globalThis.clearInterval(captionTimerRef.current);
            captionTimerRef.current = null;
          }
          setIsSpeaking(false);
          setCurrentCaption("");
          setActiveId(null);
        };

        const fallbackToSynth = () => {
          if (sessionRef.current !== session) return;
          if (captionTimerRef.current !== null) {
            globalThis.clearInterval(captionTimerRef.current);
            captionTimerRef.current = null;
          }
          audio.onended = null;
          audio.onerror = null;
          runWebSpeechFallback();
        };

        audio.onerror = fallbackToSynth;
        void audio.play().catch(fallbackToSynth);
        return;
      }

      function runWebSpeechFallback() {
        if (sessionRef.current !== session) return;
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          let idx = 0;
          setCurrentCaption(chunks[0]!.text);
          const advance = () => {
            if (sessionRef.current !== session) return;
            idx++;
            if (idx >= chunks.length) {
              setIsSpeaking(false);
              setCurrentCaption("");
              setActiveId(null);
              return;
            }
            setCurrentCaption(chunks[idx]!.text);
            pauseTimerRef.current = globalThis.setTimeout(
              advance,
              Math.max(2200, chunks[idx]!.text.length * 55),
            ) as unknown as number;
          };
          pauseTimerRef.current = globalThis.setTimeout(
            advance,
            Math.max(2200, chunks[0]!.text.length * 55),
          ) as unknown as number;
          return;
        }

        const synth = window.speechSynthesis;
        synth.cancel();

        let index = 0;
        const speakNext = () => {
          if (sessionRef.current !== session) return;
          if (index >= chunks.length) {
            setIsSpeaking(false);
            setCurrentCaption("");
            setActiveId(null);
            return;
          }
          const chunk = chunks[index]!;
          setCurrentCaption(chunk.text);

          const liveVoices = synth.getVoices();
          if (liveVoices.length) voicesRef.current = liveVoices;
          const voice = pickBestVoice(voicesRef.current, lang);

          const utter = new SpeechSynthesisUtterance(chunk.text);
          utter.lang = voice?.lang || LANG_TAGS[lang];
          if (voice) utter.voice = voice;
          utter.rate = lang === "ar" ? 0.94 : lang === "fr" ? 0.98 : 1.0;
          utter.pitch = 1.0;
          utter.volume = 1;

          utter.onend = () => {
            if (sessionRef.current !== session) return;
            index++;
            pauseTimerRef.current = globalThis.setTimeout(
              speakNext,
              chunk.pauseMs,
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
      }

      runWebSpeechFallback();
    },
    [],
  );

  const toggle = useCallback(
    (text: string, lang: MuseumLanguage, id?: string) => {
      if (isSpeakingRef.current && (!id || activeIdRef.current === id)) {
        stop();
      } else {
        speak(text, lang, id);
      }
    },
    [speak, stop],
  );

  return useMemo(
    () => ({
      supported,
      isSpeaking,
      currentCaption,
      activeId,
      speak,
      stop,
      toggle,
    }),
    [supported, isSpeaking, currentCaption, activeId, speak, stop, toggle],
  );
}
