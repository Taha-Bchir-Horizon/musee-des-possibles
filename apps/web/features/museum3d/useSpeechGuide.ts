"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MuseumLanguage } from "./types";

const LANG_TAGS: Record<MuseumLanguage, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar-SA",
};

function splitIntoSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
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

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && "speechSynthesis" in window,
    );
    return () => {
      sessionRef.current++;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stop = useCallback(() => {
    sessionRef.current++;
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
      setActiveId(id ?? null);
      setIsSpeaking(true);

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        // Caption-only timed fallback if speech synthesis is unavailable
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
          globalThis.setTimeout(advance, Math.max(2200, sentences[idx].length * 55));
        };
        globalThis.setTimeout(advance, Math.max(2200, sentences[0].length * 55));
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const voices = synth.getVoices();
      const targetTag = LANG_TAGS[lang];
      const shortTag = lang;
      const voice =
        voices.find((v) => v.lang.toLowerCase() === targetTag.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(shortTag));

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
        utter.rate = 0.96;
        utter.onend = () => {
          if (sessionRef.current !== session) return;
          index++;
          speakNext();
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
