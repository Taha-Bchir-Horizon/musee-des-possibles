"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface EpochAudioTrack {
  src: string;
  title: string;
  artist: string;
  license: string;
}

// Verified Creative Commons Zero (CC0 1.0 Public Domain) no-copyright music tracks
export const EPOCH_TRACKS: readonly EpochAudioTrack[] = [
  {
    src: "/audio/epoch-2006.mp3",
    title: "Late Jazz Piano (2006–2016)",
    artist: "szegvari",
    license: "CC0 1.0",
  },
  {
    src: "/audio/epoch-2016.mp3",
    title: "Soft Blues Guitar Loop (2016–2026)",
    artist: "Ncone",
    license: "CC0 1.0",
  },
  {
    src: "/audio/epoch-2026.mp3",
    title: "Curious Ambience (2026–2036)",
    artist: "Reg1n0ld",
    license: "CC0 1.0",
  },
  {
    src: "/audio/epoch-2036.mp3",
    title: "Space Ambient Fragment (2036–2046)",
    artist: "Clacksberg",
    license: "CC0 1.0",
  },
];

const DOOR_CHIME_FREQS = [293.66, 329.63, 392.0, 587.33] as const;
const TARGET_MUSIC_VOLUME = 0.26;
const DUCKED_MUSIC_VOLUME = 0.065;

export interface AmbientAudioController {
  enabled: boolean;
  supported: boolean;
  currentTrack: EpochAudioTrack;
  toggle: () => void;
  setEpoch: (roomIndex: number) => void;
  setDucked: (ducked: boolean) => void;
  playDoorCue: (roomIndex: number) => void;
  playSelectCue: () => void;
}

export function useAmbientAudio(): AmbientAudioController {
  const [enabled, setEnabled] = useState(true);
  const [roomIndex, setRoomIndex] = useState(0);

  const enabledRef = useRef(true);
  enabledRef.current = enabled;
  const duckedRef = useRef(false);
  const roomRef = useRef(0);
  const audioElsRef = useRef<Array<HTMLAudioElement | null>>([]);
  const fadeTimerRef = useRef<number | null>(null);
  const cueCtxRef = useRef<AudioContext | null>(null);

  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && typeof Audio !== "undefined");
  }, []);

  const ensureCueContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (cueCtxRef.current) return cueCtxRef.current;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    cueCtxRef.current = ctx;
    return ctx;
  }, []);

  const ensureAudioEls = useCallback(() => {
    if (!supported) return [];
    if (audioElsRef.current.length === EPOCH_TRACKS.length) {
      return audioElsRef.current;
    }
    const created = EPOCH_TRACKS.map((track) => {
      const el = new Audio(track.src);
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      return el;
    });
    audioElsRef.current = created;
    return created;
  }, [supported]);

  const syncCrossfade = useCallback(
    (activeIdx: number, isPlaying: boolean) => {
      const els = ensureAudioEls();
      if (!els.length) return;
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }

      if (isPlaying) {
        const activeEl = els[activeIdx];
        if (activeEl && activeEl.paused) {
          void activeEl.play().catch(() => {
            // Browser autoplay policy may hold playback until first gesture
          });
        }
      }

      fadeTimerRef.current = window.setInterval(() => {
        let allSettled = true;
        els.forEach((el, idx) => {
          if (!el) return;
          const fullVol = duckedRef.current ? DUCKED_MUSIC_VOLUME : TARGET_MUSIC_VOLUME;
          const targetVol = isPlaying && idx === activeIdx ? fullVol : 0;
          const diff = targetVol - el.volume;
          if (Math.abs(diff) <= 0.015) {
            el.volume = targetVol;
            if (targetVol === 0 && !el.paused) {
              el.pause();
            }
          } else {
            allSettled = false;
            el.volume = Math.max(0, Math.min(1, el.volume + diff * 0.22));
          }
        });

        if (allSettled && fadeTimerRef.current !== null) {
          window.clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
        }
      }, 45);
    },
    [ensureAudioEls],
  );

  // Start ambient audio by default, unlocking automatically on first user gesture if blocked by browser policy
  useEffect(() => {
    if (!supported || !enabledRef.current) return;
    syncCrossfade(roomRef.current, true);

    const onFirstGesture = () => {
      if (!enabledRef.current) {
        cleanup();
        return;
      }
      const els = ensureAudioEls();
      const activeEl = els[roomRef.current];
      if (activeEl && activeEl.paused) {
        void activeEl.play().then(
          () => {
            syncCrossfade(roomRef.current, true);
            cleanup();
          },
          () => {
            // Keep listener active until an interactive gesture succeeds
          },
        );
      } else if (activeEl && !activeEl.paused) {
        cleanup();
      }
      const ctx = cueCtxRef.current;
      if (ctx && ctx.state === "suspended") {
        void ctx.resume();
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointerdown", onFirstGesture, true);
      window.removeEventListener("keydown", onFirstGesture, true);
      window.removeEventListener("touchstart", onFirstGesture, true);
      window.removeEventListener("click", onFirstGesture, true);
    };

    window.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", onFirstGesture, { capture: true, passive: true });
    window.addEventListener("click", onFirstGesture, { capture: true, passive: true });
    return cleanup;
  }, [supported, ensureAudioEls, syncCrossfade]);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    setEnabled(next);
    enabledRef.current = next;
    syncCrossfade(roomRef.current, next);
  }, [syncCrossfade]);

  const setEpoch = useCallback(
    (nextRoom: number) => {
      const safeIdx = Math.max(0, Math.min(EPOCH_TRACKS.length - 1, nextRoom));
      if (safeIdx === roomRef.current) return;
      roomRef.current = safeIdx;
      setRoomIndex(safeIdx);
      if (enabledRef.current) {
        syncCrossfade(safeIdx, true);
      }
    },
    [syncCrossfade],
  );

  const setDucked = useCallback(
    (ducked: boolean) => {
      if (duckedRef.current === ducked) return;
      duckedRef.current = ducked;
      if (enabledRef.current) {
        syncCrossfade(roomRef.current, true);
      }
    },
    [syncCrossfade],
  );

  const playDoorCue = useCallback(
    (nextRoom: number) => {
      if (!enabledRef.current) return;
      const ctx = ensureCueContext();
      if (!ctx) return;
      if (ctx.state === "suspended") void ctx.resume();
      const now = ctx.currentTime;
      const base =
        DOOR_CHIME_FREQS[
          Math.max(0, Math.min(DOOR_CHIME_FREQS.length - 1, nextRoom))
        ] ?? 329.63;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.5, now + 0.28);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    },
    [ensureCueContext],
  );

  const playSelectCue = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureCueContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }, [ensureCueContext]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
      }
      audioElsRef.current.forEach((el) => {
        if (!el) return;
        el.pause();
        el.src = "";
      });
      audioElsRef.current = [];
      if (cueCtxRef.current && cueCtxRef.current.state !== "closed") {
        void cueCtxRef.current.close();
      }
      cueCtxRef.current = null;
    };
  }, []);

  return {
    enabled,
    supported,
    currentTrack: EPOCH_TRACKS[roomIndex] ?? EPOCH_TRACKS[0],
    toggle,
    setEpoch,
    setDucked,
    playDoorCue,
    playSelectCue,
  };
}
