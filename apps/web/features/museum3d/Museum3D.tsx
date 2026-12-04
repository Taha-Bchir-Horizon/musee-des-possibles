"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Accessibility,
  ArrowRight,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DoorOpen,
  Eye,
  EyeOff,
  Gamepad2,
  Headphones,
  History,
  KeyRound,
  Keyboard,
  Leaf,
  Monitor,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import styles from "./Museum3D.module.css";
import { AccessibilityPanel } from "./AccessibilityPanel";
import { MuseumCopilot } from "./MuseumCopilot";
import type { AgentAction } from "./static-agent";
import { mergeMuseumConfig } from "./default-data";
import { a11yStrings, localizeMuseumConfig } from "./translations";
import type {
  AccessibilityPreferences,
  Museum3DProps,
  MuseumContributionEntry,
  MuseumDrawerSection,
  MuseumImage,
  MuseumPlanData,
  MuseumStageController,
} from "./types";
import { useAmbientAudio } from "./useAmbientAudio";
import { useSpeechGuide } from "./useSpeechGuide";
import { createWebGLMuseum } from "./webgl-museum";

const A11Y_STORAGE_KEY = "museum3d-a11y-prefs-v1";
const CONTRIBUTIONS_STORAGE_KEY = "museum3d-contributions-v1";
const CYBER_ESCAPE_URL =
  "https://nuit-d-info-2026-jobless-baddies-cy.vercel.app/black-gallery";

function EpochIcon({ roomIdx, size = 14 }: { roomIdx: number; size?: number }) {
  if (roomIdx === 0) return <History size={size} strokeWidth={1.9} aria-hidden="true" />;
  if (roomIdx === 1) return <Cpu size={size} strokeWidth={1.9} aria-hidden="true" />;
  if (roomIdx === 2) return <Leaf size={size} strokeWidth={1.9} aria-hidden="true" />;
  return <Bot size={size} strokeWidth={1.9} aria-hidden="true" />;
}

const DEFAULT_A11Y_PREFS: AccessibilityPreferences = {
  language: "fr",
  fontScale: 1,
  highContrast: false,
  simpleLanguage: false,
  dyslexiaSpacing: false,
  reducedMotion: false,
  liteMode: false,
  captionsEnabled: true,
  autoRead: false,
};

function imageSrc(img?: string | MuseumImage): string {
  if (!img) return "";
  return typeof img === "string" ? img : img.src;
}

function imageSrcSet(img?: string | MuseumImage): string | undefined {
  if (!img || typeof img === "string") return undefined;
  return img.srcSet;
}

function imageAlt(img: string | MuseumImage | undefined, fallback: string): string {
  if (!img || typeof img === "string") return fallback;
  return img.alt || fallback;
}

export function Museum3D({
  config: configOverrides,
  className,
  onWorkOpen,
  onActiveWorkChange,
  onContactSubmit,
  renderAboutPanel,
  renderServicesPanel,
  renderContactPanel,
  renderWorkFooter,
}: Museum3DProps) {
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(DEFAULT_A11Y_PREFS);
  const [autoTour, setAutoTour] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [barsHidden, setBarsHidden] = useState(false);
  const showShortcutsRef = useRef(false);
  showShortcutsRef.current = showShortcuts;
  const [roomToast, setRoomToast] = useState<number | null>(null);
  const [contributions, setContributions] = useState<MuseumContributionEntry[]>([]);
  const [vaultEntering, setVaultEntering] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [freeWalk, setFreeWalk] = useState(false);
  const freeWalkRef = useRef(false);
  freeWalkRef.current = freeWalk;
  const heldCodesRef = useRef<Set<string>>(new Set());
  const vaultNavTimerRef = useRef<number | null>(null);

  const speech = useSpeechGuide();
  const speechRef = useRef(speech);
  speechRef.current = speech;
  const ambient = useAmbientAudio();
  const ambientRef = useRef(ambient);
  ambientRef.current = ambient;

  useEffect(() => {
    ambientRef.current.setDucked(speech.isSpeaking);
  }, [speech.isSpeaking]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences>;
        setPrefs((prev) => ({ ...prev, ...parsed }));
        return;
      }
      const prefersReduced =
        typeof matchMedia !== "undefined" &&
        matchMedia("(prefers-reduced-motion: reduce)").matches;
      const conn = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection;
      const saveData = Boolean(
        conn?.saveData ||
          conn?.effectiveType === "2g" ||
          conn?.effectiveType === "slow-2g",
      );
      if (prefersReduced || saveData) {
        setPrefs((prev) => ({
          ...prev,
          reducedMotion: prefersReduced || prev.reducedMotion,
          liteMode: saveData || prev.liteMode,
        }));
      }
    } catch {
      // Ignore storage restrictions
    }
    try {
      const savedContrib = window.localStorage.getItem(CONTRIBUTIONS_STORAGE_KEY);
      if (savedContrib) {
        const parsed = JSON.parse(savedContrib) as MuseumContributionEntry[];
        if (Array.isArray(parsed)) setContributions(parsed);
      }
    } catch {
      // Ignore storage restrictions
    }

    return () => {
      if (vaultNavTimerRef.current !== null) {
        window.clearTimeout(vaultNavTimerRef.current);
      }
    };
  }, []);

  const resumeLangSpeechRef = useRef<string | null>(null);
  const prefsLanguageRef = useRef(prefs.language);
  prefsLanguageRef.current = prefs.language;

  const updatePrefs = useCallback((patch: Partial<AccessibilityPreferences>) => {
    if (patch.language && patch.language !== prefsLanguageRef.current) {
      if (speechRef.current.isSpeaking && speechRef.current.activeId) {
        resumeLangSpeechRef.current = speechRef.current.activeId;
      }
      speechRef.current.stop();
    }
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const baseConfig = useMemo(
    () => mergeMuseumConfig(configOverrides),
    [configOverrides],
  );
  const config = useMemo(
    () => localizeMuseumConfig(baseConfig, prefs.language),
    [baseConfig, prefs.language],
  );
  const configRef = useRef(config);
  configRef.current = config;
  const a11y = a11yStrings[prefs.language];
  const { colors, labels } = config;
  const works = useMemo(() => config.projects.slice(0, 12), [config.projects]);
  const worksRef = useRef(works);
  worksRef.current = works;

  const enterSecretVault = useCallback(() => {
    setAutoTour(false);
    ambientRef.current.playSelectCue();
    setVaultEntering(true);
    if (vaultNavTimerRef.current !== null) {
      window.clearTimeout(vaultNavTimerRef.current);
    }
    const delay = reducedMotionRef.current ? 40 : 420;
    vaultNavTimerRef.current = window.setTimeout(() => {
      window.location.assign(CYBER_ESCAPE_URL);
    }, delay);
  }, []);
  const enterSecretVaultRef = useRef(enterSecretVault);
  enterSecretVaultRef.current = enterSecretVault;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<MuseumStageController | null>(null);
  const markerRef = useRef<SVGGElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const wasDrawerOpenRef = useRef(false);
  const animatingCloseRef = useRef(false);
  const queuedActionRef = useRef<(() => void) | null>(null);
  const enterOnReadyRef = useRef(false);
  const allowRoomToastRef = useRef(false);
  const prevRoomRef = useRef(0);
  const tourOpenedIdxRef = useRef(-1);
  const tourOpenedSheetRef = useRef(false);
  const tourClosingRef = useRef(false);

  const [activeWork, setActiveWork] = useState(-1);
  const [activeRoom, setActiveRoom] = useState(0);
  const [cardWork, setCardWork] = useState(0);
  const [openWork, setOpenWork] = useState(-1);
  const [section, setSection] = useState<MuseumDrawerSection>(null);
  const [plan, setPlan] = useState<MuseumPlanData | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(12);
  const [ready, setReady] = useState(false);
  const initialPreloadDoneRef = useRef(false);

  const [contactStatus, setContactStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formProject, setFormProject] = useState("");

  const openWorkRef = useRef(-1);
  openWorkRef.current = openWork;
  const sectionRef = useRef<MuseumDrawerSection>(null);
  sectionRef.current = section;
  const reducedMotionRef = useRef(false);
  reducedMotionRef.current = prefs.reducedMotion;

  const onWorkOpenRef = useRef(onWorkOpen);
  onWorkOpenRef.current = onWorkOpen;
  const onActiveWorkChangeRef = useRef(onActiveWorkChange);
  onActiveWorkChangeRef.current = onActiveWorkChange;

  // Preload all exhibit images, brand logo, and fonts with live progress tracking
  useEffect(() => {
    if (initialPreloadDoneRef.current) return;
    let cancelled = false;
    const urls = Array.from(
      new Set(
        [
          "/logo.png",
          ...worksRef.current.map((w) => imageSrc(w.image)),
          imageSrc(config.about.image),
        ].filter(Boolean),
      ),
    );
    const totalTasks = urls.length + 1; // +1 for document.fonts.ready
    let completed = 0;

    const bump = () => {
      if (cancelled) return;
      completed += 1;
      const pct = 12 + Math.round((completed / totalTasks) * 66);
      setLoadProgress((prev) => Math.max(prev, Math.min(78, pct)));
      if (completed >= totalTasks) {
        initialPreloadDoneRef.current = true;
        setAssetsReady(true);
      }
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(bump, bump);
    } else {
      bump();
    }

    for (const url of urls) {
      const img = new Image();
      img.decoding = "async";
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        bump();
      };
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      img.onerror = finish;
      img.src = url;
    }

    // Hard safety cap so slow networks never trap the visitor
    const hardCap = window.setTimeout(() => {
      if (cancelled) return;
      initialPreloadDoneRef.current = true;
      setAssetsReady(true);
      setSceneReady(true);
      setLoadProgress(100);
      setReady(true);
    }, 8500);

    return () => {
      cancelled = true;
      window.clearTimeout(hardCap);
    };
  }, [config.about.image]);

  useEffect(() => {
    if (ready) return;
    if (assetsReady && sceneReady) {
      setLoadProgress(100);
      const delay = reducedMotionRef.current ? 40 : 280;
      const t = window.setTimeout(() => setReady(true), delay);
      return () => window.clearTimeout(t);
    }
    if (sceneReady) {
      setLoadProgress((prev) => Math.max(prev, 86));
    }
    return undefined;
  }, [assetsReady, sceneReady, ready]);

  const updateHash = useCallback(
    (hashPath: string, push = false, isArticle = false) => {
      try {
        const currentState =
          window.history.state && typeof window.history.state === "object"
            ? (window.history.state as Record<string, unknown>)
            : {};
        const nextUrl = hashPath
          ? `#${hashPath}`
          : window.location.pathname + window.location.search;
        if (push) {
          window.history.pushState(
            {
              ...currentState,
              muDepth: ((currentState.muDepth as number | undefined) || 0) + 1,
              muArticle: isArticle,
            },
            "",
            nextUrl,
          );
        } else {
          window.history.replaceState(
            { ...currentState, muArticle: false },
            "",
            nextUrl,
          );
        }
      } catch {
        // Ignore history restrictions in sandboxed environments
      }
    },
    [],
  );

  const closeSheet = useCallback(
    (fromHash = false) => {
      if (
        (!sectionRef.current && openWorkRef.current < 0) ||
        animatingCloseRef.current
      ) {
        return;
      }
      animatingCloseRef.current = true;
      if (!tourClosingRef.current) {
        setAutoTour(false);
        tourOpenedSheetRef.current = false;
        tourOpenedIdxRef.current = -1;
        if (speechRef.current.activeId?.startsWith("tour-")) {
          speechRef.current.stop();
        }
      }
      if (!fromHash) {
        const depth =
          (window.history.state as { muDepth?: number } | null)?.muDepth || 0;
        if (depth > 0) window.history.go(-depth);
        else updateHash("");
      }

      const ctrl = controllerRef.current;
      ctrl?.setInset(0);
      if (openWorkRef.current >= 0) void ctrl?.release();

      const finish = () => {
        animatingCloseRef.current = false;
        setSection(null);
        setOpenWork(-1);
        const target = returnFocusRef.current;
        returnFocusRef.current = null;
        if (target && target.isConnected) {
          target.focus({ preventScroll: true });
        }
        const queued = queuedActionRef.current;
        queuedActionRef.current = null;
        if (queued) window.setTimeout(queued, 0);
      };

      const drawer = drawerRef.current;
      const reduced =
        reducedMotionRef.current ||
        (typeof matchMedia !== "undefined" &&
          matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (drawer && !reduced && typeof drawer.animate === "function") {
        drawer
          .animate(
            [{ transform: "none" }, { transform: "translateX(100%)" }],
            {
              duration: 620,
              easing: "cubic-bezier(0.6, 0, 0.2, 1)",
              fill: "forwards",
            },
          )
          .finished.then(finish, finish);
      } else {
        finish();
      }
    },
    [updateHash],
  );

  const openSection = useCallback(
    (
      next: Exclude<MuseumDrawerSection, null>,
      triggerEl?: HTMLElement | null,
    ) => {
      if (animatingCloseRef.current) {
        queuedActionRef.current = () => openSection(next, triggerEl);
        return;
      }
      if (sectionRef.current === next) {
        return;
      }
      const isFreshOpen = !sectionRef.current && openWorkRef.current < 0;
      if (isFreshOpen) returnFocusRef.current = triggerEl || null;
      if (openWorkRef.current >= 0) {
        setOpenWork(-1);
        void controllerRef.current?.release();
      }
      setSection(next);
      updateHash(next, isFreshOpen);
      if (sheetRef.current) sheetRef.current.scrollTop = 0;
    },
    [updateHash],
  );

  const openWorkDetail = useCallback(
    (index: number, triggerEl?: HTMLElement | null, fromHash = false) => {
      const item = worksRef.current[index];
      if (!item) return;
      if (animatingCloseRef.current) {
        queuedActionRef.current = () =>
          openWorkDetail(index, triggerEl, fromHash);
        return;
      }
      if (openWorkRef.current < 0 && !sectionRef.current) {
        returnFocusRef.current = triggerEl || null;
      }
      if (!fromHash) {
        const shouldPush =
          openWorkRef.current < 0 &&
          (!sectionRef.current || sectionRef.current === "collection");
        updateHash(item.slug ? `work/${item.slug}` : "work", shouldPush);
      }
      setSection(null);
      setCardWork(index);
      setOpenWork(index);
      if (sheetRef.current) sheetRef.current.scrollTop = 0;

      onWorkOpenRef.current?.(item, index);

      const ctrl = controllerRef.current;
      if (ctrl) {
        const drawerWidth =
          drawerRef.current?.offsetWidth || Math.max(window.innerWidth * 0.5, 480);
        const inset =
          window.innerWidth <= 809 ? 0 : drawerWidth / window.innerWidth;
        ctrl.setInset(inset > 0.9 ? 0 : inset);
        void ctrl.focus(index);
      }
    },
    [updateHash],
  );

  const stepOpenWork = useCallback(
    (dir: -1 | 1) => {
      const curr = openWorkRef.current;
      const len = worksRef.current.length;
      if (curr < 0 || animatingCloseRef.current || !len) return;
      setAutoTour(false);
      tourOpenedSheetRef.current = false;
      openWorkDetail((curr + dir + len) % len);
    },
    [openWorkDetail],
  );

  const handleHomeClick = useCallback(() => {
    if (sectionRef.current || openWorkRef.current >= 0) {
      closeSheet();
    } else {
      controllerRef.current?.goToStart();
    }
  }, [closeSheet]);

  const openWorkDetailRef = useRef(openWorkDetail);
  openWorkDetailRef.current = openWorkDetail;
  const openSectionRef = useRef(openSection);
  openSectionRef.current = openSection;
  const closeSheetRef = useRef(closeSheet);
  closeSheetRef.current = closeSheet;
  const stepOpenWorkRef = useRef(stepOpenWork);
  stepOpenWorkRef.current = stepOpenWork;

  const handleAgentAction = useCallback(
    (action: AgentAction) => {
      ambientRef.current.playSelectCue();
      if (action.type === "start-tour") {
        if (prefs.liteMode && !fallbackMode) {
          updatePrefs({ liteMode: false });
        }
        if (activeWork < 0 && worksRef.current.length) {
          controllerRef.current?.goTo(0);
        }
        setAutoTour(true);
        return;
      }

      setAutoTour(false);

      if (action.type === "open-section") {
        openSection(action.section);
        return;
      }
      if (action.type === "toggle-lite") {
        if (!fallbackMode) updatePrefs({ liteMode: action.lite });
        return;
      }
      if (action.type === "toggle-audio") {
        ambientRef.current.toggle();
        return;
      }
      if (action.type === "toggle-freewalk") {
        if (prefs.liteMode && !fallbackMode) {
          updatePrefs({ liteMode: false });
        }
        setAutoTour(false);
        setFreeWalk(action.enabled);
        return;
      }
      if (action.type === "go-work") {
        if (fallbackMode || prefs.liteMode) {
          if (worksRef.current[action.workIndex]) openWorkDetail(action.workIndex);
        } else {
          controllerRef.current?.goTo(action.workIndex);
        }
        return;
      }
      if (action.type === "go-room") {
        if (fallbackMode || prefs.liteMode) {
          const idx = action.roomIndex * 3;
          if (worksRef.current[idx]) openWorkDetail(idx);
        } else {
          controllerRef.current?.goToRoom(action.roomIndex);
        }
      }
    },
    [activeWork, fallbackMode, prefs.liteMode, openSection, openWorkDetail, updatePrefs],
  );

  const drawerOpen = Boolean(section) || openWork >= 0;

  // Slide-in drawer animation & inset updates
  useEffect(() => {
    if (drawerOpen && !wasDrawerOpenRef.current) {
      const drawer = drawerRef.current;
      const reduced =
        reducedMotionRef.current ||
        (typeof matchMedia !== "undefined" &&
          matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (drawer && !reduced && typeof drawer.animate === "function") {
        drawer.animate(
          [{ transform: "translateX(100%)" }, { transform: "none" }],
          { duration: 820, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }
      sheetRef.current?.focus({ preventScroll: true });
    }
    wasDrawerOpenRef.current = drawerOpen;
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const syncInset = () => {
      if (animatingCloseRef.current) return;
      const w = drawerRef.current?.offsetWidth || 0;
      const cw = canvasRef.current?.clientWidth || 1;
      const ratio = w / cw;
      controllerRef.current?.setInset(ratio > 0.9 ? 0 : ratio);
    };
    syncInset();
    window.addEventListener("resize", syncInset);
    return () => window.removeEventListener("resize", syncInset);
  }, [drawerOpen]);

  // URL hash navigation
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash && animatingCloseRef.current) {
        queuedActionRef.current = syncFromHash;
        return;
      }
      const releaseIfWork = () => {
        if (openWorkRef.current >= 0) {
          setOpenWork(-1);
          void controllerRef.current?.release();
        }
      };

      if (
        hash === "menu" ||
        hash === "collection" ||
        hash === "about" ||
        hash === "services" ||
        hash === "contact" ||
        hash === "accessibility"
      ) {
        releaseIfWork();
        setSection(hash);
      } else if (hash.startsWith("work/")) {
        const idx = worksRef.current.findIndex(
          (w) => w.slug === hash.slice(5),
        );
        if (idx >= 0 && controllerRef.current) {
          openWorkDetail(idx, null, true);
        }
      } else if (!hash && (openWorkRef.current >= 0 || sectionRef.current)) {
        closeSheet(true);
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [closeSheet, openWorkDetail]);

  // Sliding underline mark in desktop nav
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateMark = () => {
      const current = header.querySelector<HTMLElement>(
        "[data-nav-links] [aria-current]",
      );
      const mark = header.querySelector<HTMLElement>("[data-nav-mark]");
      if (current && mark) {
        mark.style.width = `${current.offsetWidth}px`;
        mark.style.transform = `translateX(${current.offsetLeft}px)`;
      }
    };
    updateMark();
    window.addEventListener("resize", updateMark);
    document.fonts?.ready?.then(updateMark);
    return () => window.removeEventListener("resize", updateMark);
  }, [section]);

  // Initialize WebGL2 museum stage & pointer/wheel/touch/keyboard interactions
  const worksKey = useMemo(
    () =>
      JSON.stringify([
        works.map((w) => [imageSrc(w.image), w.title, w.discipline, w.year]),
        config.rooms,
        config.epochs?.map((ep) => [ep.id, ep.range, ep.title, ep.accent, ep.surface]),
      ]),
    [works, config.rooms, config.epochs],
  );

  useEffect(() => {
    if (prefs.liteMode) {
      setSceneReady(true);
      return;
    }
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const cfg = configRef.current;
    const computedFont =
      getComputedStyle(stage).fontFamily ||
      "Geist, Inter, Helvetica, Arial, sans-serif";

    const ctrl = createWebGLMuseum(canvas, {
      theme: cfg.theme,
      projects: worksRef.current.map((w) => ({
        image: imageSrc(w.image),
        title: w.title,
        discipline: w.discipline,
        year: w.year,
      })),
      wall: cfg.colors.wall,
      floor: cfg.colors.floor,
      stone: cfg.colors.stone,
      frame: cfg.colors.frame,
      accent: cfg.colors.accent,
      ink: cfg.colors.ink,
      mount: cfg.theme === "futuristic" ? "#E4ECFA" : cfg.colors.paper,
      rooms: cfg.rooms,
      epochs: cfg.epochs,
      closing: cfg.closing,
      fontFamily: computedFont,
      onReady: () => setSceneReady(true),
      onActive: (idx) => {
        setActiveWork((prev) => (prev === idx ? prev : idx));
        if (idx >= 0) {
          setCardWork((prev) => (prev === idx ? prev : idx));
          onActiveWorkChangeRef.current?.(worksRef.current[idx] ?? null, idx);
        } else {
          onActiveWorkChangeRef.current?.(null, idx);
        }
      },
      onRoomChange: (roomIdx) => {
        setActiveRoom((prev) => (prev === roomIdx ? prev : roomIdx));
        ambientRef.current.setEpoch(roomIdx);
        if (allowRoomToastRef.current && prevRoomRef.current !== roomIdx) {
          setRoomToast(roomIdx);
          ambientRef.current.playDoorCue(roomIdx);
        }
        prevRoomRef.current = roomIdx;
      },
      onMove: (progress, x, z, yaw) => {
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${progress})`;
        }
        if (markerRef.current) {
          markerRef.current.setAttribute(
            "transform",
            `translate(${(13 - z).toFixed(2)} ${(x + 12).toFixed(2)}) rotate(${((yaw * 180) / Math.PI).toFixed(1)})`,
          );
        }
      },
    });

    if (!ctrl) {
      setFallbackMode(true);
      setSceneReady(true);
      return;
    }

    controllerRef.current = ctrl;
    ctrl.setReducedMotion(reducedMotionRef.current);
    setPlan(ctrl.plan());
    window.setTimeout(() => {
      allowRoomToastRef.current = true;
    }, 900);

    if (enterOnReadyRef.current) {
      enterOnReadyRef.current = false;
      if (worksRef.current.length) ctrl.goTo(0);
      else ctrl.nudge(10, true);
    }

    if (window.location.hash.startsWith("#work/")) {
      const slug = window.location.hash.slice(6);
      const idx = worksRef.current.findIndex((w) => w.slug === slug);
      if (idx >= 0) {
        window.setTimeout(() => openWorkDetailRef.current(idx, null, true), 300);
      }
    } else if (window.location.hash.startsWith("#epoch/")) {
      const epId = window.location.hash.slice(7);
      const epIdx = (cfg.epochs ?? []).findIndex((ep) => ep.id === epId);
      if (epIdx >= 0) {
        allowRoomToastRef.current = true;
        window.setTimeout(() => ctrl.goToRoom(epIdx), 250);
      }
    }

    const wheelSpeed = 0.0145 * (cfg.walkSpeed || 1);
    let touchLastY = 0;
    let touchLastX = 0;
    let touchMoved = 0;
    let touchOnCanvas = false;
    let lastTouchEndTime = 0;
    let pointerDown = false;
    let downX = 0;
    let downY = 0;
    let dragDist = 0;

    // Smoothly detect trackpad momentum tail vs mouse wheel clicks
    let prevDelta = 0;
    let prevTime = 0;
    let prevSign = 0;
    let streak = 0;
    let isMomentum = false;
    const checkTrackpadTail = (deltaY: number) => {
      const mag = Math.abs(deltaY);
      const now = performance.now();
      const sign = Math.sign(deltaY);
      if (now - prevTime > 140 || sign !== prevSign || mag > prevDelta * 1.1 + 1) {
        streak = 0;
        isMomentum = false;
      } else if (mag <= prevDelta && ++streak >= 5) {
        isMomentum = true;
      }
      prevDelta = mag;
      prevTime = now;
      prevSign = sign;
      return isMomentum;
    };

    const onWheel = (e: WheelEvent) => {
      if (openWorkRef.current >= 0 || sectionRef.current || e.target !== canvas) {
        return;
      }
      e.preventDefault();
      setAutoTour(false);
      const rawPx =
        e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1);
      const px = Math.max(-90, Math.min(90, rawPx));
      ctrl.nudge(px * wheelSpeed * (checkTrackpadTail(e.deltaY) ? 0.2 : 1));
    };

    let gestureMode: "" | "walk" | "look" | "none" = "";
    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastTime = 0;
    let swipeVel = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (e.target !== canvas) {
        touchOnCanvas = false;
        gestureMode = "none";
        return;
      }
      touchOnCanvas = true;
      const t = e.touches[0];
      if (!t) return;
      touchLastY = touchStartY = t.clientY;
      touchLastX = touchStartX = t.clientX;
      touchMoved = 0;
      gestureMode = "";
      swipeVel = 0;
      touchLastTime = performance.now();
      ctrl.hold();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchOnCanvas || openWorkRef.current >= 0 || sectionRef.current) {
        return;
      }
      e.preventDefault();
      if (e.touches.length > 1) {
        gestureMode = "none";
        return;
      }
      const t = e.touches[0];
      if (!t) return;
      const cy = t.clientY;
      const cx = t.clientX;
      const now = performance.now();
      touchMoved += Math.abs(touchLastY - cy) + Math.abs(touchLastX - cx);
      if (!gestureMode && Math.hypot(cx - touchStartX, cy - touchStartY) > 10) {
        gestureMode =
          Math.abs(cx - touchStartX) > Math.abs(cy - touchStartY) * 1.2
            ? "look"
            : "walk";
      }
      if (gestureMode === "walk") {
        setAutoTour(false);
        const delta = Math.max(-1.6, Math.min(1.6, (touchLastY - cy) * wheelSpeed * 2.8));
        ctrl.nudge(delta, false, 2.4);
        const dtSec = Math.max(0.016, (now - touchLastTime) / 1000);
        swipeVel = swipeVel * 0.65 + (delta / dtSec) * 0.35;
      } else if (gestureMode === "look") {
        ctrl.look((touchLastX - cx) * -0.0042, (touchLastY - cy) * 0.0018);
      }
      touchLastY = cy;
      touchLastX = cx;
      touchLastTime = now;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length) return;
      lastTouchEndTime = performance.now();
      const recent = lastTouchEndTime - touchLastTime < 65;
      if (
        touchOnCanvas &&
        e.type === "touchend" &&
        gestureMode === "walk" &&
        touchMoved > 28 &&
        recent &&
        Math.abs(swipeVel) > 1.8 &&
        openWorkRef.current < 0 &&
        !sectionRef.current
      ) {
        ctrl.fling(Math.max(-2.6, Math.min(2.6, swipeVel * 0.45)));
      }
      touchOnCanvas = false;
      gestureMode = "";
      swipeVel = 0;
    };

    const toNdc = (e: PointerEvent): [number, number] => {
      const rect = canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ];
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.target === canvas) {
        pointerDown = true;
        dragDist = 0;
        downX = e.clientX;
        downY = e.clientY;
      }
    };

    const onPointerUp = () => {
      pointerDown = false;
      canvas.style.cursor = "";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        e.pointerType === "touch" ||
        openWorkRef.current >= 0 ||
        sectionRef.current
      ) {
        return;
      }
      const [nx, ny] = toNdc(e);
      if (pointerDown) {
        dragDist += Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
        ctrl.look((e.clientX - downX) * -0.0028, (e.clientY - downY) * 0.0016);
        downX = e.clientX;
        downY = e.clientY;
        if (dragDist > 5) canvas.style.cursor = "grabbing";
      } else {
        ctrl.pointer(nx, ny);
        const overInteractive =
          e.target === canvas &&
          (ctrl.pick(nx, ny) >= 0 ||
            ctrl.pickDoor(nx, ny) >= 0 ||
            ctrl.pickSecretVault(nx, ny));
        canvas.style.cursor = overInteractive ? "pointer" : "grab";
      }
    };

    const onCanvasClick = (e: MouseEvent) => {
      if (e.target !== canvas || touchMoved > 8 || dragDist > 5) {
        touchMoved = 0;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      const hit = ctrl.pick(nx, ny);
      if (hit >= 0) {
        setAutoTour(false);
        ambientRef.current.playSelectCue();
        openWorkDetailRef.current(hit);
        return;
      }
      const doorHit = ctrl.pickDoor(nx, ny);
      if (doorHit >= 0) {
        setAutoTour(false);
        ambientRef.current.playSelectCue();
        ctrl.openDoor(doorHit);
        return;
      }
      if (ctrl.pickSecretVault(nx, ny)) {
        enterSecretVaultRef.current();
        return;
      }
      // On touch devices (or while on the entrance screen), taps open exhibits/doors only
      // so resting or casual screen taps never launch an unexpected long walk across rooms.
      const isCoarseTouch =
        performance.now() - lastTouchEndTime < 650 ||
        (typeof matchMedia !== "undefined" &&
          matchMedia("(hover: none) and (pointer: coarse)").matches);
      if (!isCoarseTouch && ctrl.position() >= 0.8) {
        setAutoTour(false);
        ctrl.walkTo(nx, ny);
      }
    };

    const syncFreeAxis = () => {
      if (!freeWalkRef.current) return;
      const keys = heldCodesRef.current;
      const forward =
        (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
        (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const strafe =
        (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
      const turn =
        (keys.has("ArrowRight") || keys.has("KeyE") ? 1 : 0) -
        (keys.has("ArrowLeft") || keys.has("KeyQ") ? 1 : 0);
      const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
      ctrl.setFreeInput({ forward, strafe, turn, sprint });
    };

    const clearHeldMovement = () => {
      heldCodesRef.current.clear();
      ctrl.setFreeInput({ forward: 0, strafe: 0, turn: 0, sprint: false });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setShowShortcuts(false);
        if (sectionRef.current === "accessibility") closeSheetRef.current();
        else openSectionRef.current("accessibility", e.target as HTMLElement | null);
        return;
      }
      if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && showShortcutsRef.current) {
        e.preventDefault();
        setShowShortcuts(false);
        return;
      }
      if (sectionRef.current && openWorkRef.current < 0) {
        if (e.key === "Escape") closeSheetRef.current();
        return;
      }
      if (openWorkRef.current >= 0) {
        if (e.key === "Escape") closeSheetRef.current();
        else if (e.key === "ArrowRight") stepOpenWorkRef.current(1);
        else if (e.key === "ArrowLeft") stepOpenWorkRef.current(-1);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      if (key === "g" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setAutoTour(false);
        setFreeWalk((prev) => !prev);
        return;
      }

      if (freeWalkRef.current) {
        if (e.key === "Escape") {
          e.preventDefault();
          clearHeldMovement();
          setFreeWalk(false);
          return;
        }
        if (
          e.code === "KeyW" ||
          e.code === "KeyS" ||
          e.code === "KeyA" ||
          e.code === "KeyD" ||
          e.code === "KeyQ" ||
          e.code === "KeyE" ||
          e.code === "ArrowUp" ||
          e.code === "ArrowDown" ||
          e.code === "ArrowLeft" ||
          e.code === "ArrowRight" ||
          e.code === "ShiftLeft" ||
          e.code === "ShiftRight"
        ) {
          e.preventDefault();
          heldCodesRef.current.add(e.code);
          syncFreeAxis();
          return;
        }
      }

      const walkSteps: Record<string, number> = {
        ArrowDown: -1.6,
        ArrowUp: 1.6,
        s: -1.6,
        w: 1.6,
        PageDown: 10,
        PageUp: -10,
      };

      if (key === "ArrowLeft") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.stepWork(-1);
      } else if (key === "ArrowRight") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.stepWork(1);
      } else if (key === "a") {
        e.preventDefault();
        ctrl.look(0.14, 0);
      } else if (key === "d") {
        e.preventDefault();
        ctrl.look(-0.14, 0);
      } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.nudge(e.shiftKey ? -8 : 8, true);
      } else if (key === "m") {
        e.preventDefault();
        ambientRef.current.toggle();
      } else if (key === "h") {
        e.preventDefault();
        setBarsHidden((prev) => !prev);
      } else if (key === "1" || key === "2" || key === "3" || key === "4") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.goToRoom(Number(key) - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.goToStart();
      } else if (e.key === "End") {
        e.preventDefault();
        setAutoTour(false);
        ctrl.goToEnd();
      } else if (walkSteps[key] !== undefined) {
        e.preventDefault();
        setAutoTour(false);
        ctrl.nudge(walkSteps[key], Math.abs(walkSteps[key]) > 2);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (heldCodesRef.current.has(e.code)) {
        heldCodesRef.current.delete(e.code);
        syncFreeAxis();
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });
    stage.addEventListener("touchcancel", onTouchEnd, { passive: true });
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("click", onCanvasClick);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearHeldMovement);

    return () => {
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      stage.removeEventListener("touchcancel", onTouchEnd);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("click", onCanvasClick);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearHeldMovement);
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, [
    worksKey,
    colors.wall,
    colors.floor,
    colors.stone,
    colors.frame,
    colors.accent,
    colors.ink,
    colors.paper,
    config.closing,
    config.walkSpeed,
    config.theme,
    prefs.liteMode,
    prefs.language,
  ]);

  // Reset automated tour tracking when paused or stopped
  useEffect(() => {
    if (!autoTour) {
      tourOpenedIdxRef.current = -1;
      tourOpenedSheetRef.current = false;
      tourClosingRef.current = false;
    }
  }, [autoTour]);

  // Sync live shader reduced-motion state
  useEffect(() => {
    controllerRef.current?.setReducedMotion(prefs.reducedMotion);
  }, [prefs.reducedMotion]);

  // Auto-hide room entry toast banner
  useEffect(() => {
    if (roomToast === null) return;
    const t = window.setTimeout(() => setRoomToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [roomToast]);

  // Continuous audio guide narration when approaching an exhibit
  useEffect(() => {
    if (!prefs.autoRead || prefs.liteMode || drawerOpen || activeWork < 0) return;
    const w = works[activeWork];
    if (!w) return;
    const summary =
      prefs.simpleLanguage && w.simpleDescription ? w.simpleDescription : w.description;
    const text = prefs.simpleLanguage
      ? `${w.title}. ${w.year}. ${summary}`
      : [w.title, w.year, summary, w.brief, w.idea, w.result].filter(Boolean).join(" ");
    speechRef.current.speak(text, prefs.language, `auto-${w.id}`);
  }, [
    prefs.autoRead,
    prefs.liteMode,
    prefs.simpleLanguage,
    prefs.language,
    drawerOpen,
    activeWork,
    works,
  ]);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (contactStatus === "sending") return;
    setContactStatus("sending");
    try {
      if (onContactSubmit) {
        await onContactSubmit({
          name: formName,
          email: formEmail,
          project: formProject,
        });
      } else {
        await new Promise((r) => window.setTimeout(r, 450));
      }
      const nextEntry: MuseumContributionEntry = {
        id: `${Date.now()}`,
        name: formName.trim(),
        project: formProject.trim(),
        createdAt: new Date().toLocaleDateString(
          prefs.language === "ar" ? "ar" : prefs.language === "en" ? "en-US" : "fr-FR",
        ),
      };
      setContributions((prev) => {
        const updated = [nextEntry, ...prev].slice(0, 12);
        try {
          window.localStorage.setItem(
            CONTRIBUTIONS_STORAGE_KEY,
            JSON.stringify(updated),
          );
        } catch {
          // Ignore storage restrictions
        }
        return updated;
      });
      setContactStatus("sent");
      setFormName("");
      setFormEmail("");
      setFormProject("");
    } catch {
      setContactStatus("error");
    }
  };

  const navSections: Array<[Exclude<MuseumDrawerSection, null | "menu">, string]> =
    [
      ["collection", labels.collection],
      ["about", labels.about],
      ["services", labels.services],
      ["contact", labels.contact],
    ];

  const isFuturistic = config.theme === "futuristic";
  const surfaceBg = isFuturistic ? "rgba(13, 22, 44, 0.78)" : colors.paper;
  const drawerBg = isFuturistic ? "rgba(11, 18, 36, 0.94)" : colors.paper;
  const ctaBg = prefs.highContrast
    ? "#FFD84D"
    : (colors.primary ?? colors.ink);
  const ctaFg = prefs.highContrast
    ? "#000000"
    : (colors.primaryInk ?? colors.paper);
  const epochs = config.epochs ?? [];
  const currentEpoch = epochs[activeRoom];
  const dynamicAccent = prefs.highContrast
    ? "#FFD84D"
    : (currentEpoch?.accent ?? colors.accent);
  const themeVars = {
    "--mu-accent": dynamicAccent,
    "--mu-border": prefs.highContrast
      ? "#FFD84D"
      : (colors.border ?? "rgba(94, 234, 212, 0.24)"),
    "--mu-font-scale": String(prefs.fontScale),
  } as React.CSSProperties;

  const isLiteView = fallbackMode || prefs.liteMode;
  const dir = prefs.language === "ar" ? "rtl" : "ltr";

  const currentWork = works[cardWork];
  const openWorkItem = openWork >= 0 ? works[openWork] : null;
  const showCard = Boolean(currentWork) && activeWork >= 0 && !drawerOpen;
  const showIntro = activeWork === -1 && !drawerOpen && !freeWalk;

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    const active = freeWalk && !prefs.liteMode;
    ctrl.setFreeWalk(active);
    if (!active) {
      heldCodesRef.current.clear();
      ctrl.setFreeInput({ forward: 0, strafe: 0, turn: 0, sprint: false });
    }
  }, [freeWalk, prefs.liteMode]);

  useEffect(() => {
    if (drawerOpen || copilotOpen) {
      heldCodesRef.current.clear();
      controllerRef.current?.setFreeInput({
        forward: 0,
        strafe: 0,
        turn: 0,
        sprint: false,
      });
    }
  }, [drawerOpen, copilotOpen]);

  const buildWorkSpeechText = useCallback(
    (w: (typeof works)[number]) => {
      const summary =
        prefs.simpleLanguage && w.simpleDescription
          ? w.simpleDescription
          : w.description;
      if (prefs.simpleLanguage) {
        return `${w.title}. ${w.year}. ${summary}`;
      }
      return [w.title, w.year, summary, w.brief, w.idea, w.result]
        .filter(Boolean)
        .join(" ");
    },
    [prefs.simpleLanguage],
  );

  // Auto-guided tour ("Visites guidées"): walks to each statue, opens its description drawer,
  // narrates aloud, closes the drawer when done, and advances smoothly to the next statue.
  useEffect(() => {
    if (!autoTour || prefs.liteMode) return;
    const ctrl = controllerRef.current;

    // Phase B: Description drawer opened by the tour — wait for narration to finish, then advance
    if (drawerOpen) {
      if (!tourOpenedSheetRef.current || openWork < 0) return;
      if (speech.isSpeaking) return;
      const closeTimer = window.setTimeout(() => {
        const nextIdx = tourOpenedIdxRef.current + 1;
        tourOpenedSheetRef.current = false;
        tourClosingRef.current = true;
        queuedActionRef.current = () => {
          tourClosingRef.current = false;
          if (nextIdx < works.length) {
            controllerRef.current?.goTo(nextIdx);
          } else {
            setAutoTour(false);
          }
        };
        closeSheetRef.current();
      }, 1500);
      return () => window.clearTimeout(closeTimer);
    }

    // Phase A: Walking in 3D museum — approach first statue or open description upon arrival
    if (activeWork < 0) {
      const startTimer = window.setTimeout(() => {
        if (works.length) ctrl?.goTo(0);
      }, 650);
      return () => window.clearTimeout(startTimer);
    }

    if (activeWork !== tourOpenedIdxRef.current) {
      const w = works[activeWork];
      if (!w) return;
      const openTimer = window.setTimeout(() => {
        tourOpenedIdxRef.current = activeWork;
        tourOpenedSheetRef.current = true;
        openWorkDetailRef.current(activeWork);
        speechRef.current.speak(buildWorkSpeechText(w), prefs.language, `tour-${w.id}`);
      }, 950);
      return () => window.clearTimeout(openTimer);
    }
  }, [
    autoTour,
    prefs.liteMode,
    prefs.language,
    drawerOpen,
    openWork,
    activeWork,
    works,
    speech.isSpeaking,
    buildWorkSpeechText,
  ]);

  // Restart active audio-guide narration seamlessly in the newly selected language
  useEffect(() => {
    const pendingId = resumeLangSpeechRef.current;
    if (!pendingId) return;
    resumeLangSpeechRef.current = null;
    if (pendingId === "dock-intro") {
      speechRef.current.speak(`${config.heading}. ${config.intro}`, prefs.language, pendingId);
      return;
    }
    const prefixMatch = /^(work|dock|lite|auto|tour)-(.+)$/.exec(pendingId);
    const workId = prefixMatch?.[2];
    const targetWork = workId ? works.find((w) => w.id === workId) : null;
    if (!targetWork) return;
    speechRef.current.speak(buildWorkSpeechText(targetWork), prefs.language, pendingId);
  }, [prefs.language, works, config.heading, config.intro, buildWorkSpeechText]);

  const liveAnnouncement =
    activeWork >= 0 && works[activeWork]
      ? a11y.roomAnnounce(
          activeWork,
          works.length,
          works[activeWork].title,
          works[activeWork].year,
        )
      : "";

  const drawerLabel = openWorkItem
    ? openWorkItem.title
    : section === "accessibility"
      ? a11y.a11yTitle
      : section === "collection"
        ? labels.collection
        : section === "about"
          ? labels.about
          : section === "services"
            ? labels.services
            : section === "contact"
              ? labels.contact
              : labels.menu;

  const headerEl = (
    <header
      ref={headerRef}
      className={drawerOpen ? `${styles.top} ${styles.raised}` : styles.top}
    >
      <a href="#museum-main-content" className={styles.skipLink}>
        {a11y.skipToContent}
      </a>
      <button
        type="button"
        className={styles.logo}
        aria-label={config.brand}
        style={{ backgroundColor: surfaceBg }}
        onClick={handleHomeClick}
      >
        <img
          src="/logo.png"
          alt={config.brand}
          className={styles.logoImg}
        />
      </button>

      <div className={styles.headerRight}>
        <nav
          className={styles.nav}
          aria-label={labels.menu}
          style={{ backgroundColor: surfaceBg }}
        >
          <span className={styles.navLinks} data-nav-links="">
            <i
              className={styles.navMark}
              data-nav-mark=""
              style={{ background: isFuturistic ? colors.accent : colors.ink }}
            />
            <button
              type="button"
              className={styles.navItem}
              aria-current={section ? undefined : "page"}
              style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
              onClick={handleHomeClick}
            >
              {labels.home}
            </button>
            {navSections.map(([key, text]) => (
              <button
                key={key}
                type="button"
                className={styles.navItem}
                aria-current={section === key ? "page" : undefined}
                style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
                onClick={(e) => openSection(key, e.currentTarget)}
              >
                {text}
              </button>
            ))}
            {config.extraLinks.map((lnk) => (
              <a
                key={lnk.label}
                href={lnk.href}
                target={lnk.external ? "_blank" : undefined}
                rel={lnk.external ? "noreferrer noopener" : undefined}
                className={styles.navItem}
                style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
              >
                {lnk.label}
              </a>
            ))}
          </span>

          <button
            type="button"
            className={`${styles.navItem} ${styles.menuBtn}`}
            aria-expanded={drawerOpen}
            style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
            onClick={(e) =>
              drawerOpen
                ? handleHomeClick()
                : openSection("menu", e.currentTarget)
            }
          >
            {drawerOpen ? labels.sheetClose : labels.menu}
          </button>
        </nav>

        <div
          className={styles.a11yTriggerWrap}
          style={{ backgroundColor: surfaceBg }}
        >
          <button
            type="button"
            className={styles.a11yTrigger}
            aria-expanded={section === "accessibility"}
            aria-label={`${a11y.a11yTitle} (Alt+A)`}
            style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
            onClick={(e) =>
              section === "accessibility"
                ? closeSheet()
                : openSection("accessibility", e.currentTarget)
            }
          >
            <Accessibility size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{a11y.a11yButton}</span>
          </button>
        </div>

        {!isLiteView && !drawerOpen && (
          <div
            className={`${styles.a11yTriggerWrap} ${styles.barsToggleWrap}`}
            style={{ backgroundColor: surfaceBg }}
          >
            <button
              type="button"
              className={styles.a11yTrigger}
              aria-pressed={barsHidden}
              aria-label={`${barsHidden ? a11y.showBars : a11y.hideBars} (H)`}
              style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
              onClick={() => setBarsHidden((prev) => !prev)}
            >
              {barsHidden ? (
                <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{barsHidden ? a11y.showBars : a11y.hideBars}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );

  const renderDrawerBody = () => {
    if (section === "accessibility") {
      return (
        <AccessibilityPanel
          prefs={prefs}
          strings={a11y}
          onUpdate={updatePrefs}
          autoTour={autoTour}
          onToggleAutoTour={() => {
            if (autoTour) {
              setAutoTour(false);
            } else {
              closeSheet();
              setAutoTour(true);
              if (!prefs.liteMode && activeWork < 0 && works.length) {
                controllerRef.current?.goTo(0);
              }
            }
          }}
          accentColor={colors.accent}
          ctaBg={ctaBg}
          ctaFg={ctaFg}
          inkColor={prefs.highContrast ? "#FFFFFF" : colors.ink}
        />
      );
    }

    if (openWorkItem) {
      const prevWork = works[(openWork - 1 + works.length) % works.length];
      const nextWork = works[(openWork + 1) % works.length];
      const activeDescription =
        prefs.simpleLanguage && openWorkItem.simpleDescription
          ? openWorkItem.simpleDescription
          : openWorkItem.description;
      const speechId = `work-${openWorkItem.id}`;
      const tourSpeechId = `tour-${openWorkItem.id}`;
      const isReadingThis =
        speech.isSpeaking &&
        (speech.activeId === speechId || speech.activeId === tourSpeechId);

      const storySections = [
        [labels.brief, openWorkItem.brief],
        [labels.idea, openWorkItem.idea],
        [labels.result, openWorkItem.result],
      ].filter((pair): pair is [string, string] => Boolean(pair[1]));

      const factRows = [
        [labels.client, openWorkItem.client],
        [labels.discipline, openWorkItem.discipline],
        [labels.year, openWorkItem.year],
        [labels.role, openWorkItem.role],
        [labels.materials, openWorkItem.materials],
        [labels.size, openWorkItem.size],
        [labels.madeIn, openWorkItem.madeIn],
      ].filter((pair): pair is [string, string] => Boolean(pair[1]));

      return (
        <>
          <div className={styles.pImg}>
            <img
              src={imageSrc(openWorkItem.image)}
              srcSet={imageSrcSet(openWorkItem.image)}
              sizes="100vw"
              decoding="async"
              alt={imageAlt(openWorkItem.image, openWorkItem.title)}
            />
          </div>
          <h2>{openWorkItem.title}</h2>
          {openWorkItem.badge && (
            <span className={styles.badge}>{openWorkItem.badge}</span>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
            <button
              type="button"
              className={styles.audioAction}
              aria-pressed={isReadingThis}
              onClick={() =>
                speech.toggle(
                  buildWorkSpeechText(openWorkItem),
                  prefs.language,
                  speech.activeId === tourSpeechId ? tourSpeechId : speechId,
                )
              }
            >
              {isReadingThis ? (
                <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{isReadingThis ? a11y.stopListening : a11y.listen}</span>
            </button>
            {autoTour && (
              <button
                type="button"
                className={styles.audioAction}
                aria-pressed="true"
                onClick={() => {
                  setAutoTour(false);
                  if (speech.activeId?.startsWith("tour-")) {
                    speech.stop();
                  }
                }}
              >
                <Pause size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{a11y.autoTourStop}</span>
              </button>
            )}
          </div>
          {prefs.simpleLanguage && (
            <p className={styles.simpleBanner}>
              <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{a11y.simpleModeBanner}</span>
            </p>
          )}
          <p className={styles.lead}>{activeDescription}</p>
          {openWorkItem.glossary && openWorkItem.glossary.length > 0 && (
            <div className={styles.glossaryBox}>
              <h3>{a11y.glossaryHeading}</h3>
              <dl className={styles.glossaryList}>
                {openWorkItem.glossary.map((g) => (
                  <div key={g.term}>
                    <dt>{g.term}</dt>
                    <dd>{g.explanation}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <div className={styles.pGrid}>
            <div className={styles.pStory}>
              {storySections.map(([heading, copy]) => (
                <section key={heading}>
                  <h3>{heading}</h3>
                  <p>{copy}</p>
                </section>
              ))}
            </div>
            <dl className={styles.pFacts}>
              {factRows.map(([dt, dd]) => (
                <div key={dt}>
                  <dt>{dt}</dt>
                  <dd>{dd}</dd>
                </div>
              ))}
            </dl>
          </div>

          {openWorkItem.gallery && openWorkItem.gallery.length > 0 && (
            <div className={styles.gal}>
              {openWorkItem.gallery.map((gImg, idx) => (
                <div key={`${imageSrc(gImg)}-${idx}`}>
                  <img
                    src={imageSrc(gImg)}
                    srcSet={imageSrcSet(gImg)}
                    sizes="(max-width: 809px) 100vw, 42vw"
                    loading="lazy"
                    decoding="async"
                    alt={imageAlt(gImg, openWorkItem.title)}
                  />
                </div>
              ))}
            </div>
          )}

          {openWorkItem.link && (
            <a
              href={openWorkItem.link.href}
              target={openWorkItem.link.external ? "_blank" : undefined}
              rel={openWorkItem.link.external ? "noreferrer noopener" : undefined}
              className={styles.btn}
              style={{ background: ctaBg, color: ctaFg }}
            >
              {openWorkItem.link.label || labels.visitWork}
            </a>
          )}

          {renderWorkFooter?.(openWorkItem, openWork)}

          {works.length > 1 && (
            <div className={styles.pNav}>
              <button
                type="button"
                style={{ color: colors.ink }}
                onClick={() => stepOpenWork(-1)}
              >
                <small>{labels.previous}</small>
                <span>{prevWork?.title}</span>
              </button>
              <button
                type="button"
                style={{ color: colors.ink }}
                onClick={() => stepOpenWork(1)}
              >
                <small>{labels.next}</small>
                <span>{nextWork?.title}</span>
              </button>
            </div>
          )}
        </>
      );
    }

    if (section === "menu") {
      return (
        <div className={styles.mobileMenu}>
          <button
            type="button"
            style={{ color: colors.ink }}
            onClick={handleHomeClick}
          >
            {labels.home}
          </button>
          {navSections.map(([key, text]) => (
            <button
              key={key}
              type="button"
              style={{ color: colors.ink }}
              onClick={(e) => openSection(key, e.currentTarget)}
            >
              {text}
            </button>
          ))}
          {config.extraLinks.map((lnk) => (
            <a
              key={lnk.label}
              href={lnk.href}
              target={lnk.external ? "_blank" : undefined}
              rel={lnk.external ? "noreferrer noopener" : undefined}
              style={{ color: colors.ink }}
            >
              {lnk.label}
            </a>
          ))}
          <button
            type="button"
            style={{ color: colors.accent }}
            onClick={(e) => openSection("accessibility", e.currentTarget)}
          >
            {a11y.a11yTitle}
          </button>
        </div>
      );
    }

    if (section === "collection") {
      return (
        <>
          <h2>{labels.collectionHeading}</h2>
          <p className={styles.lead}>{labels.collectionIntro}</p>
          <ul className={styles.rows}>
            {works.map((w, idx) => (
              <li key={w.id || idx}>
                <button
                  type="button"
                  style={{ color: colors.ink }}
                  onClick={() => openWorkDetail(idx)}
                >
                  <img
                    src={imageSrc(w.image)}
                    srcSet={imageSrcSet(w.image)}
                    sizes="56px"
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <strong>{w.title}</strong>
                  <span>{w.discipline}</span>
                  <span>{w.year}</span>
                </button>
              </li>
            ))}
            <li key="archive-2046-b">
              <button
                type="button"
                className={styles.camoRowButton}
                style={{ color: colors.ink }}
                aria-label={`${a11y.secretWingTitle} — ${a11y.secretWingSummary}`}
                onClick={enterSecretVault}
              >
                <span className={styles.camoThumb} aria-hidden="true">
                  <KeyRound size={15} strokeWidth={1.6} />
                </span>
                <strong>{a11y.secretWingTitle}</strong>
                <span>{a11y.secretWingSummary}</span>
                <span className={styles.camoYear}>{a11y.secretWingStatusLabel}</span>
              </button>
            </li>
          </ul>

          <section className={styles.ephemeralSection} aria-label={a11y.ephemeralHeading}>
            <div className={styles.ephemeralHeader}>
              <div>
                <span className={styles.ephemeralBadge}>{a11y.ephemeralBadge}</span>
                <h3>{a11y.ephemeralHeading}</h3>
              </div>
              <button
                type="button"
                className={styles.ephemeralCta}
                style={{
                  background: colors.primary,
                  color: colors.primaryInk,
                }}
                onClick={(e) => openSection("contact", e.currentTarget)}
              >
                {a11y.ephemeralCta}
              </button>
            </div>
            <p className={styles.ephemeralIntro}>{a11y.ephemeralIntro}</p>
            <ul className={styles.ephemeralList}>
              {a11y.ephemeralItems.map((item) => (
                <li key={item.title} className={styles.ephemeralCard}>
                  <div className={styles.ephemeralCardTop}>
                    <strong>{item.title}</strong>
                    <span>{item.tag}</span>
                  </div>
                  <p>{item.summary}</p>
                </li>
              ))}
              {contributions.map((entry) => (
                <li key={entry.id} className={styles.ephemeralCard}>
                  <div className={styles.ephemeralCardTop}>
                    <strong>{entry.name}</strong>
                    <span>{a11y.ephemeralBadge} · {entry.createdAt}</span>
                  </div>
                  <p>{entry.project}</p>
                </li>
              ))}
            </ul>
          </section>
        </>
      );
    }

    if (section === "about") {
      if (renderAboutPanel) return renderAboutPanel(config.about);
      return (
        <>
          <h2>{config.about.heading}</h2>
          <p className={styles.statement}>{config.about.statement}</p>
          {config.about.image && (
            <div className={styles.fig}>
              <img
                src={imageSrc(config.about.image)}
                srcSet={imageSrcSet(config.about.image)}
                sizes="(max-width: 809px) 100vw, 42vw"
                alt={imageAlt(config.about.image, config.about.heading)}
              />
            </div>
          )}
          <div className={styles.text}>
            {config.about.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <dl className={styles.facts}>
            {config.about.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <h3>{config.about.approachHeading}</h3>
          <div className={styles.approach}>
            {config.about.approach.map((step) => (
              <div key={step.title}>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </>
      );
    }

    if (section === "services") {
      if (renderServicesPanel) {
        return renderServicesPanel(config.services, () =>
          openSection("contact"),
        );
      }
      return (
        <>
          <h2>{config.services.heading}</h2>
          <p className={styles.lead}>{config.services.intro}</p>
          <div className={styles.servicesList}>
            {config.services.items.map((item) => (
              <div key={item.title} className={styles.serviceItem}>
                <div className={styles.serviceRow}>
                  <h3>{item.title}</h3>
                  <span>{item.price}</span>
                </div>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            className={styles.btn}
            style={{ background: ctaBg, color: ctaFg }}
            onClick={() => openSection("contact")}
          >
            {config.services.ctaLabel}
          </button>
        </>
      );
    }

    if (section === "contact") {
      if (renderContactPanel) return renderContactPanel(config.contact);
      const submitText =
        contactStatus === "sending"
          ? config.contact.sendingLabel
          : contactStatus === "sent"
            ? config.contact.sentLabel
            : contactStatus === "error"
              ? config.contact.errorLabel
              : config.contact.submitLabel;

      return (
        <>
          <h2>{config.contact.heading}</h2>
          <p className={styles.lead}>{config.contact.intro}</p>
          <form className={styles.contactForm} onSubmit={handleFormSubmit}>
            <div className={styles.field}>
              <label htmlFor="mu-contact-name">{config.contact.nameLabel}</label>
              <input
                id="mu-contact-name"
                type="text"
                required
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value);
                  if (contactStatus === "sent") setContactStatus("idle");
                }}
                placeholder={config.contact.namePlaceholder}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="mu-contact-email">
                {config.contact.emailLabel}
              </label>
              <input
                id="mu-contact-email"
                type="email"
                required
                value={formEmail}
                onChange={(e) => {
                  setFormEmail(e.target.value);
                  if (contactStatus === "sent") setContactStatus("idle");
                }}
                placeholder={config.contact.emailPlaceholder}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="mu-contact-project">
                {config.contact.projectLabel}
              </label>
              <textarea
                id="mu-contact-project"
                required
                value={formProject}
                onChange={(e) => {
                  setFormProject(e.target.value);
                  if (contactStatus === "sent") setContactStatus("idle");
                }}
                placeholder={config.contact.projectPlaceholder}
              />
            </div>
            <button
              type="submit"
              disabled={contactStatus === "sending"}
              className={styles.btn}
              style={{
                background: ctaBg,
                color: ctaFg,
                justifySelf: "start",
              }}
            >
              {submitText}
            </button>
          </form>

          <dl className={styles.facts}>
            {config.contact.details.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.contribWall}>
            <h3>{a11y.contributionsHeading}</h3>
            {contributions.length === 0 ? (
              <p className={styles.contribEmpty}>{a11y.contributionsEmpty}</p>
            ) : (
              <ul className={styles.contribList}>
                {contributions.map((entry) => (
                  <li key={entry.id} className={styles.contribItem}>
                    <div className={styles.contribMeta}>
                      <strong>{entry.name}</strong>
                      <span>{entry.createdAt}</span>
                    </div>
                    <p>{entry.project}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={styles.social}>
            {config.contact.social.map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noreferrer noopener"
                className={styles.link}
                style={{ color: colors.ink }}
              >
                {soc.label}
              </a>
            ))}
          </div>
        </>
      );
    }

    return null;
  };

  const drawerLayer = drawerOpen ? (
    <div className={styles.layer}>
      <button
        type="button"
        className={styles.scrim}
        aria-label={labels.sheetClose}
        onClick={() => closeSheet()}
      />
      <div
        ref={drawerRef}
        className={styles.drawer}
        style={{ background: drawerBg }}
      >
        <button
          type="button"
          className={styles.tab}
          aria-label={labels.sheetClose}
          style={{ background: drawerBg, color: colors.ink }}
          onClick={() => closeSheet()}
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div
          ref={sheetRef}
          className={styles.sheet}
          role="dialog"
          aria-label={drawerLabel}
          tabIndex={-1}
          style={{ color: colors.ink }}
        >
          <div
            className={styles.page}
            key={`${section ?? "work"}-${openWork}`}
          >
            {renderDrawerBody()}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const captionLayer =
    prefs.captionsEnabled && speech.currentCaption ? (
      <div
        className={styles.captionBar}
        role="status"
        aria-live="polite"
        style={{
          background: drawerBg,
          color: prefs.highContrast ? "#FFFFFF" : colors.ink,
        }}
      >
        <strong>{a11y.captionPrefix}</strong>
        <span>{speech.currentCaption}</span>
      </div>
    ) : null;

  if (isLiteView) {
    return (
      <section
        dir={dir}
        data-theme={config.theme}
        data-contrast={prefs.highContrast ? "high" : undefined}
        data-dyslexia={prefs.dyslexiaSpacing ? "true" : undefined}
        data-reduced-motion={prefs.reducedMotion ? "true" : undefined}
        className={`${styles.fallback} ${className ?? ""}`}
        style={{
          ...themeVars,
          background: prefs.highContrast ? "#000000" : colors.floor,
          color: prefs.highContrast ? "#FFFFFF" : colors.ink,
        }}
      >
        {headerEl}
        <main id="museum-main-content" tabIndex={-1}>
          {config.eyebrow && <p className={styles.eyebrow}>{config.eyebrow}</p>}
          <h1 style={{ margin: "0 0 16px", fontSize: 40, fontWeight: 500 }}>
            {config.heading}
          </h1>
          <p style={{ margin: "0 0 24px", maxWidth: 620, lineHeight: 1.55 }}>
            {config.intro}
          </p>
          <div className={styles.liteBanner}>
            <span>{a11y.liteModeBanner}</span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={styles.dockBtn}
                onClick={() => {
                  ambient.playSelectCue();
                  setCopilotOpen(true);
                }}
              >
                <Bot size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{a11y.copilotButton}</span>
              </button>
              {!fallbackMode && (
                <button
                  type="button"
                  className={styles.dockBtn}
                  onClick={() => updatePrefs({ liteMode: false })}
                >
                  <Box size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>{a11y.switchTo3D}</span>
                </button>
              )}
            </div>
          </div>
          {(epochs.length >= 4 ? epochs : [{ id: "all", range: "2006 — 2046", title: config.heading, subtitle: "", accent: colors.accent, surface: colors.wall }]).map((ep, epIdx) => {
            const roomWorks =
              epochs.length >= 4
                ? works.slice(epIdx * 3, epIdx * 3 + 3).map((w, localIdx) => ({
                    w,
                    idx: epIdx * 3 + localIdx,
                  }))
                : works.map((w, idx) => ({ w, idx }));
            return (
              <section key={ep.id} className={styles.liteEpochSection}>
                <header
                  className={styles.liteEpochHeader}
                  style={{ borderColor: prefs.highContrast ? "#FFD84D" : ep.accent }}
                >
                  <span
                    className={styles.liteEpochBadge}
                    style={{
                      color: prefs.highContrast ? "#000000" : "#091022",
                      backgroundColor: prefs.highContrast ? "#FFD84D" : ep.accent,
                    }}
                  >
                    <EpochIcon roomIdx={epIdx} size={16} />
                  </span>
                  <div>
                    <strong className={styles.liteEpochTitle}>
                      {ep.range} · {ep.title}
                    </strong>
                    {ep.subtitle && (
                      <p className={styles.liteEpochSub}>{ep.subtitle}</p>
                    )}
                  </div>
                </header>
                <div className={styles.fallbackGrid}>
                  {roomWorks.map(({ w, idx }) => {
                    const summary =
                      prefs.simpleLanguage && w.simpleDescription
                        ? w.simpleDescription
                        : w.description;
                    const speechId = `lite-${w.id}`;
                    const speakingThis =
                      speech.isSpeaking && speech.activeId === speechId;
                    return (
                      <article
                        key={w.id || idx}
                        className={styles.fallbackCard}
                        style={{ color: prefs.highContrast ? "#FFFFFF" : colors.ink }}
                      >
                        <button
                          type="button"
                          className={styles.fallbackCardMain}
                          onClick={(e) => openWorkDetail(idx, e.currentTarget)}
                        >
                          <img
                            src={imageSrc(w.image)}
                            srcSet={imageSrcSet(w.image)}
                            alt={imageAlt(w.image, w.title)}
                          />
                          <p>
                            {w.title} · {w.year}
                          </p>
                          <span className={styles.fallbackCardDesc}>{summary}</span>
                        </button>
                        <button
                          type="button"
                          className={styles.audioAction}
                          aria-pressed={speakingThis}
                          onClick={() =>
                            speech.toggle(
                              buildWorkSpeechText(w),
                              prefs.language,
                              speechId,
                            )
                          }
                        >
                          {speakingThis ? (
                            <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
                          ) : (
                            <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
                          )}
                          <span>{speakingThis ? a11y.stopListening : a11y.listen}</span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </main>
        {freeWalk && !drawerOpen && !copilotOpen && (
          <>
            <div
              className={styles.gameHud}
              role="status"
              style={{
                background: surfaceBg,
                color: prefs.highContrast ? "#FFFFFF" : colors.ink,
              }}
            >
              <Gamepad2 size={15} strokeWidth={1.9} aria-hidden="true" />
              <span className={styles.gameHintText}>{a11y.freeWalkHint}</span>
              <button
                type="button"
                className={styles.gameExitBtn}
                onClick={() => setFreeWalk(false)}
              >
                {a11y.freeWalkStop}
              </button>
            </div>

            <div
              className={styles.touchPad}
              style={{
                background: surfaceBg,
                color: prefs.highContrast ? "#FFFFFF" : colors.ink,
              }}
              aria-label={a11y.freeWalkStart}
            >
              <span aria-hidden="true" />
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Walk forward"
                onPointerDown={() => controllerRef.current?.setFreeInput({ forward: 1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ forward: 0 })}
              >
                ▲
              </button>
              <span aria-hidden="true" />
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Turn left"
                onPointerDown={() => controllerRef.current?.setFreeInput({ turn: -1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ turn: 0 })}
              >
                ◄
              </button>
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Walk backward"
                onPointerDown={() => controllerRef.current?.setFreeInput({ forward: -1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ forward: 0 })}
              >
                ▼
              </button>
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Turn right"
                onPointerDown={() => controllerRef.current?.setFreeInput({ turn: 1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ turn: 0 })}
              >
                ►
              </button>
            </div>
          </>
        )}

        {captionLayer}
        {drawerLayer}
        <MuseumCopilot
          open={copilotOpen}
          onClose={() => setCopilotOpen(false)}
          language={prefs.language}
          highContrast={prefs.highContrast}
          surfaceBg={drawerBg}
          inkColor={prefs.highContrast ? "#FFFFFF" : colors.ink}
          accentColor={dynamicAccent}
          works={works}
          epochs={epochs}
          activeWork={activeWork}
          activeRoom={activeRoom}
          isLiteView={isLiteView}
          onExecuteAction={handleAgentAction}
        />
      </section>
    );
  }

  const activeNarrationWork =
    activeWork >= 0 ? works[activeWork] : currentWork;
  const dockSpeechId = activeNarrationWork
    ? `dock-${activeNarrationWork.id}`
    : "dock-intro";
  const dockSpeaking = speech.isSpeaking && speech.activeId === dockSpeechId;

  return (
    <section
      dir={dir}
      data-theme={config.theme}
      data-contrast={prefs.highContrast ? "high" : undefined}
      data-dyslexia={prefs.dyslexiaSpacing ? "true" : undefined}
      data-reduced-motion={prefs.reducedMotion ? "true" : undefined}
      data-bars-hidden={barsHidden && !drawerOpen ? "true" : undefined}
      className={`${styles.room} ${className ?? ""}`}
      style={{ ...themeVars, background: colors.wall, color: colors.ink }}
    >
      <div
        id="museum-main-content"
        ref={stageRef}
        className={styles.stage}
        style={{ backgroundColor: colors.floor }}
      >
        <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={styles.canvas}
        />

        <div
          className={ready ? `${styles.load} ${styles.loaded}` : styles.load}
          role={ready ? undefined : "status"}
          aria-live="polite"
          aria-hidden={ready || undefined}
          inert={ready || undefined}
        >
          {/* Monumental obsidian-gold split museum doors that glide apart on reveal */}
          <div className={styles.loadDoorLeft} aria-hidden="true">
            <div className={styles.loadDoorBezel} />
          </div>
          <div className={styles.loadDoorRight} aria-hidden="true">
            <div className={styles.loadDoorBezel} />
          </div>
          <div className={styles.loadSeam} aria-hidden="true" />
          <div className={styles.loadAmbient} aria-hidden="true" />
          <div className={styles.loadDust} aria-hidden="true" />

          <div className={styles.loadCard}>
            <div className={styles.loadDial} aria-hidden="true">
              {/* Precision brass astrolabe rings & degree markings */}
              <svg
                className={styles.loadAstrolabeOuter}
                viewBox="0 0 360 360"
                fill="none"
              >
                <circle
                  cx="180"
                  cy="180"
                  r="170"
                  stroke="rgba(244,202,94,0.26)"
                  strokeWidth="1"
                  strokeDasharray="2 10"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="156"
                  stroke="rgba(94,234,212,0.18)"
                  strokeWidth="0.8"
                />
                <path
                  d="M180 4 L183 14 L180 20 L177 14 Z M180 356 L183 346 L180 340 L177 346 Z M4 180 L14 177 L20 180 L14 183 Z M356 180 L346 177 L340 180 L346 183 Z"
                  fill="#F4CA5E"
                  opacity="0.72"
                />
              </svg>
              <svg
                className={styles.loadAstrolabeInner}
                viewBox="0 0 360 360"
                fill="none"
              >
                <ellipse
                  cx="180"
                  cy="180"
                  rx="162"
                  ry="98"
                  transform="rotate(-22 180 180)"
                  stroke="rgba(244,202,94,0.34)"
                  strokeWidth="1.1"
                />
                <ellipse
                  cx="180"
                  cy="180"
                  rx="162"
                  ry="98"
                  transform="rotate(38 180 180)"
                  stroke="rgba(56,189,248,0.24)"
                  strokeWidth="0.9"
                  strokeDasharray="6 6"
                />
              </svg>

              <div className={styles.loadPortal}>
                <div className={styles.loadOrbit} />
                <div className={styles.loadArch}>
                  <img
                    src="/logo.png"
                    alt={config.brand}
                    className={styles.loadLogo}
                  />
                  <span className={styles.loadDivider} />
                  <span className={styles.loadSubtitle}>{config.heading}</span>
                </div>
              </div>
            </div>

            {/* 4-epoch lit chronometer milestone bar */}
            <div className={styles.loadTimeline} aria-hidden="true">
              {["2006", "2016", "2026", "2036", "2046"].map((yr, idx) => {
                const threshold = idx * 24;
                const lit = loadProgress >= threshold;
                return (
                  <span
                    key={yr}
                    className={
                      lit
                        ? `${styles.loadNode} ${styles.loadNodeLit}`
                        : styles.loadNode
                    }
                  >
                    <i />
                    <small>{yr}</small>
                  </span>
                );
              })}
            </div>

            <div className={styles.loadTrack} aria-hidden="true">
              <div
                className={styles.loadFill}
                style={{ transform: `scaleX(${loadProgress / 100})` }}
              />
            </div>

            <div className={styles.loadMeta}>
              <span className={styles.loadStage}>
                {loadProgress < 42
                  ? a11y.loadingStages[0]
                  : loadProgress < 92
                    ? a11y.loadingStages[1]
                    : a11y.loadingStages[2]}
              </span>
              <span className={styles.loadPct} aria-label={a11y.loadingLabel}>
                {loadProgress}%
              </span>
            </div>
          </div>
        </div>

        {headerEl}

        <div
          className={showIntro ? styles.intro : `${styles.intro} ${styles.off}`}
          style={{ background: surfaceBg }}
          inert={!showIntro || undefined}
        >
          {config.eyebrow && <p className={styles.eyebrow}>{config.eyebrow}</p>}
          <h1>{config.heading}</h1>
          <p>{config.intro}</p>
          <button
            type="button"
            className={styles.btn}
            style={{ background: ctaBg, color: ctaFg }}
            onClick={() => {
              const ctrl = controllerRef.current;
              if (ctrl) {
                if (works.length) ctrl.goTo(0);
                else ctrl.nudge(10, true);
              } else {
                enterOnReadyRef.current = true;
              }
            }}
          >
            {config.enterLabel}
          </button>
        </div>

        {currentWork && (
          <aside
            className={showCard ? styles.card : `${styles.card} ${styles.off}`}
            inert={!showCard || undefined}
            aria-live="polite"
            style={{ background: surfaceBg }}
          >
            <button
              key={cardWork}
              type="button"
              className={`${styles.cardBtn} ${styles.swap}`}
              aria-label={`${labels.viewWork}: ${currentWork.title}`}
              style={{ color: colors.ink }}
              onClick={(e) => openWorkDetail(cardWork, e.currentTarget)}
            >
              <strong>{currentWork.title}</strong>
              {currentWork.year && (
                <span className={styles.cardMeta}>{currentWork.year}</span>
              )}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </aside>
        )}

        {plan && (
          <nav
            className={styles.plan}
            aria-label={labels.plan}
            style={{ background: surfaceBg }}
            inert={drawerOpen || undefined}
          >
            <svg viewBox="0 0 118 24" role="presentation">
              {plan.solids.map((s, idx) => (
                <rect
                  key={`s-${idx}`}
                  x={13 - s[3]}
                  y={s[0] + 12}
                  width={s[3] - s[2]}
                  height={s[1] - s[0]}
                  fill={colors.ink}
                />
              ))}
              {plan.walls.map((line, idx) => (
                <polyline
                  key={`w-${idx}`}
                  points={line.map((p) => `${13 - p[1]},${p[0] + 12}`).join(" ")}
                  fill="none"
                  stroke={colors.ink}
                  strokeWidth={0.75}
                />
              ))}
              {plan.doors.map((d, idx) => (
                <line
                  key={`door-${idx}`}
                  x1={13 - d.z}
                  y1={12 - d.width / 2}
                  x2={13 - d.z}
                  y2={12 + d.width / 2}
                  stroke={epochs[d.roomIndex]?.accent ?? dynamicAccent}
                  strokeWidth={0.85}
                  strokeDasharray="1.1 0.8"
                />
              ))}
              {plan.circles.map((c, idx) => (
                <circle
                  key={`c-${idx}`}
                  cx={13 - c[1]}
                  cy={c[0] + 12}
                  r={c[2]}
                  fill={colors.ink}
                />
              ))}
              {plan.plinths.map((p, idx) => (
                <circle
                  key={`p-${idx}`}
                  cx={13 - p[1]}
                  cy={p[0] + 12}
                  r={p[2]}
                  fill={colors.ink}
                  opacity={0.16}
                />
              ))}
              <polyline
                points={plan.route
                  .map((pt) => `${13 - pt[1]},${pt[0] + 12}`)
                  .join(" ")}
                fill="none"
                stroke={colors.ink}
                strokeWidth={0.22}
                opacity={0.42}
              />
              <g ref={markerRef}>
                <path
                  d="M1.5 0 L-1 1.1 L-.45 0 L-1 -1.1 Z"
                  fill={isFuturistic ? dynamicAccent : colors.ink}
                />
              </g>
            </svg>

            <div className={styles.ticks}>
              {plan.works.map((pw, idx) => (
                <button
                  key={`tick-${idx}`}
                  type="button"
                  aria-label={works[idx]?.title || `Work ${idx + 1}`}
                  aria-current={
                    cardWork === idx && activeWork >= 0 ? "true" : undefined
                  }
                  style={{
                    left: `${((13 - pw.z - pw.nz * 0.5) / 118) * 100}%`,
                    top: `${((pw.x + pw.nx * 0.5 + 12) / 24) * 100}%`,
                    color:
                      isFuturistic && cardWork === idx && activeWork >= 0
                        ? dynamicAccent
                        : colors.ink,
                  }}
                  onClick={() => controllerRef.current?.goTo(idx)}
                >
                  <i />
                </button>
              ))}
              <button
                key="tick-archive-2046-b"
                type="button"
                className={styles.camoTick}
                aria-label={a11y.secretWingCta}
                title={a11y.secretWingBadge}
                style={{
                  left: `${((13 - -99.6) / 118) * 100}%`,
                  top: `${((3.1 + 12) / 24) * 100}%`,
                }}
                onClick={enterSecretVault}
              >
                <i />
              </button>
            </div>

            <div className={styles.track}>
              <div
                ref={progressRef}
                style={{ background: isFuturistic ? dynamicAccent : colors.ink }}
              />
            </div>

            <div className={styles.walk}>
              <button
                type="button"
                className={styles.link}
                style={{ color: colors.ink }}
                onClick={() => controllerRef.current?.stepWork(-1)}
              >
                {labels.previous}
              </button>
              <button
                type="button"
                className={styles.link}
                style={{ color: colors.ink }}
                onClick={() => controllerRef.current?.stepWork(1)}
              >
                {labels.next}
              </button>
            </div>
          </nav>
        )}

        {!drawerOpen && epochs.length >= 4 && (
          <nav
            className={styles.epochBar}
            aria-label={a11y.epochsNavLabel}
            style={{ background: surfaceBg }}
          >
            {epochs.map((ep, roomIdx) => {
              const isCurrent = activeRoom === roomIdx;
              const epColor = prefs.highContrast ? "#FFD84D" : ep.accent;
              return (
                <button
                  key={ep.id}
                  type="button"
                  className={
                    isCurrent
                      ? `${styles.epochPill} ${styles.epochPillActive}`
                      : styles.epochPill
                  }
                  aria-current={isCurrent ? "location" : undefined}
                  aria-label={`${ep.range} · ${ep.title}`}
                  style={
                    isCurrent
                      ? { borderColor: epColor, color: prefs.highContrast ? "#000000" : "#FFFFFF", background: prefs.highContrast ? "#FFD84D" : undefined }
                      : undefined
                  }
                  onClick={() => {
                    setAutoTour(false);
                    ambient.playSelectCue();
                    controllerRef.current?.goToRoom(roomIdx);
                  }}
                >
                  <span style={{ color: epColor, display: "inline-flex" }}>
                    <EpochIcon roomIdx={roomIdx} size={13} />
                  </span>
                  <span>{ep.range}</span>
                </button>
              );
            })}
            {activeRoom < epochs.length - 1 && (
              <button
                type="button"
                className={styles.epochDoorBtn}
                aria-label={a11y.doorToLabel(epochs[activeRoom + 1]?.range ?? "")}
                style={{
                  color: prefs.highContrast
                    ? "#000000"
                    : (colors.primaryInk ?? "#091022"),
                  background: prefs.highContrast
                    ? "#FFD84D"
                    : (epochs[activeRoom + 1]?.accent ?? dynamicAccent),
                }}
                onClick={() => {
                  setAutoTour(false);
                  controllerRef.current?.openDoor(activeRoom);
                }}
              >
                <DoorOpen size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>{a11y.passDoorLabel}</span>
              </button>
            )}
          </nav>
        )}

        {!drawerOpen && (
          <div
            className={styles.motorDock}
            role="toolbar"
            aria-label={a11y.a11yTitle}
            style={{ background: surfaceBg }}
          >
            <button
              type="button"
              className={`${styles.dockBtn} ${styles.dockIconBtn}`}
              aria-label={a11y.prevRoom}
              title={labels.previous}
              onClick={() => {
                setAutoTour(false);
                controllerRef.current?.stepWork(-1);
              }}
            >
              <ChevronLeft size={16} strokeWidth={1.85} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-pressed={autoTour}
              onClick={() => {
                setFreeWalk(false);
                setAutoTour((prev) => {
                  const next = !prev;
                  if (next && activeWork < 0 && works.length) {
                    controllerRef.current?.goTo(0);
                  } else if (!next) {
                    controllerRef.current?.hold();
                  }
                  return next;
                });
              }}
            >
              {autoTour ? (
                <Pause size={14} strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <Play size={14} strokeWidth={1.85} aria-hidden="true" />
              )}
              <span>{autoTour ? a11y.autoTourStop : a11y.autoTourStart}</span>
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-pressed={freeWalk}
              title={a11y.freeWalkHint}
              onClick={() => {
                ambient.playSelectCue();
                setAutoTour(false);
                setFreeWalk((prev) => !prev);
              }}
            >
              <Gamepad2 size={14} strokeWidth={1.85} aria-hidden="true" />
              <span>{freeWalk ? a11y.freeWalkStop : a11y.freeWalkStart}</span>
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-pressed={dockSpeaking}
              onClick={() => {
                const text =
                  activeWork >= 0 && activeNarrationWork
                    ? buildWorkSpeechText(activeNarrationWork)
                    : `${config.heading}. ${config.intro}`;
                speech.toggle(text, prefs.language, dockSpeechId);
              }}
            >
              {dockSpeaking ? (
                <VolumeX size={15} strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <Volume2 size={15} strokeWidth={1.85} aria-hidden="true" />
              )}
              <span>{dockSpeaking ? a11y.stopListening : a11y.listen}</span>
            </button>
            <button
              type="button"
              className={`${styles.dockBtn} ${styles.dockIconBtn}`}
              aria-label={a11y.nextRoom}
              title={labels.next}
              onClick={() => {
                setAutoTour(false);
                controllerRef.current?.stepWork(1);
              }}
            >
              <ChevronRight size={16} strokeWidth={1.85} aria-hidden="true" />
            </button>

            <span className={styles.dockDivider} aria-hidden="true" />

            <button
              type="button"
              className={`${styles.dockBtn} ${styles.dockIconBtn}`}
              aria-label={a11y.switchTo2D}
              title={a11y.switchTo2D}
              onClick={() => updatePrefs({ liteMode: true })}
            >
              <Monitor size={15} strokeWidth={1.85} aria-hidden="true" />
            </button>
            {ambient.supported && (
              <button
                type="button"
                className={`${styles.dockBtn} ${styles.dockIconBtn}`}
                aria-pressed={ambient.enabled}
                aria-label={ambient.enabled ? a11y.ambientSoundOn : a11y.ambientSoundOff}
                title={`${ambient.enabled ? a11y.ambientSoundOn : a11y.ambientSoundOff} · ${ambient.currentTrack.title}`}
                onClick={() => ambient.toggle()}
              >
                <Headphones size={15} strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className={`${styles.dockBtn} ${styles.dockIconBtn} ${styles.shortcutsBtn}`}
              aria-expanded={showShortcuts}
              aria-label={a11y.shortcutsButton}
              title={a11y.shortcutsButton}
              onClick={() => setShowShortcuts((prev) => !prev)}
            >
              <Keyboard size={15} strokeWidth={1.85} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-haspopup="dialog"
              onClick={() => {
                setAutoTour(false);
                ambient.playSelectCue();
                setCopilotOpen(true);
              }}
            >
              <Bot size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>{a11y.copilotButton}</span>
            </button>
          </div>
        )}

        {roomToast !== null && epochs[roomToast] && !drawerOpen && (
          <div
            className={styles.roomToast}
            role="status"
            aria-live="polite"
            style={{
              background: surfaceBg,
              borderColor: prefs.highContrast
                ? "#FFD84D"
                : epochs[roomToast].accent,
              color: prefs.highContrast ? "#FFFFFF" : colors.ink,
            }}
          >
            <span
              className={styles.roomToastIcon}
              style={{
                background: prefs.highContrast
                  ? "#FFD84D"
                  : epochs[roomToast].accent,
                color: "#091022",
              }}
            >
              <EpochIcon roomIdx={roomToast} size={15} />
            </span>
            <span>
              {a11y.roomEnteredLabel(
                epochs[roomToast].range,
                epochs[roomToast].title,
              )}
            </span>
          </div>
        )}

        {showShortcuts && (
          <div
            className={styles.shortcutsBackdrop}
            onClick={() => setShowShortcuts(false)}
          >
            <div
              className={styles.shortcutsDialog}
              role="dialog"
              aria-label={a11y.shortcutsTitle}
              style={{
                background: drawerBg,
                color: prefs.highContrast ? "#FFFFFF" : colors.ink,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.shortcutsHead}>
                <h3>
                  <Keyboard size={18} strokeWidth={1.8} aria-hidden="true" />
                  {a11y.shortcutsTitle}
                </h3>
                <button
                  type="button"
                  className={styles.shortcutsClose}
                  aria-label={labels.sheetClose}
                  onClick={() => setShowShortcuts(false)}
                >
                  <X size={16} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
              <dl className={styles.shortcutsList}>
                {a11y.shortcutsItems.map((item) => (
                  <div key={item.keys}>
                    <dt>
                      <kbd>{item.keys}</kbd>
                    </dt>
                    <dd>{item.action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {freeWalk && !drawerOpen && !copilotOpen && (
          <>
            <div
              className={styles.gameHud}
              role="status"
              style={{
                background: surfaceBg,
                color: prefs.highContrast ? "#FFFFFF" : colors.ink,
              }}
            >
              <Gamepad2 size={15} strokeWidth={1.9} aria-hidden="true" />
              <span className={styles.gameHintText}>{a11y.freeWalkHint}</span>
              <button
                type="button"
                className={styles.gameExitBtn}
                onClick={() => setFreeWalk(false)}
              >
                {a11y.freeWalkStop}
              </button>
            </div>

            <div
              className={styles.touchPad}
              style={{
                background: surfaceBg,
                color: prefs.highContrast ? "#FFFFFF" : colors.ink,
              }}
              aria-label={a11y.freeWalkStart}
            >
              <span aria-hidden="true" />
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Walk forward"
                onPointerDown={() => controllerRef.current?.setFreeInput({ forward: 1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ forward: 0 })}
              >
                ▲
              </button>
              <span aria-hidden="true" />
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Turn left"
                onPointerDown={() => controllerRef.current?.setFreeInput({ turn: -1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ turn: 0 })}
              >
                ◄
              </button>
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Walk backward"
                onPointerDown={() => controllerRef.current?.setFreeInput({ forward: -1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ forward: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ forward: 0 })}
              >
                ▼
              </button>
              <button
                type="button"
                className={styles.padBtn}
                aria-label="Turn right"
                onPointerDown={() => controllerRef.current?.setFreeInput({ turn: 1 })}
                onPointerUp={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerCancel={() => controllerRef.current?.setFreeInput({ turn: 0 })}
                onPointerLeave={() => controllerRef.current?.setFreeInput({ turn: 0 })}
              >
                ►
              </button>
            </div>
          </>
        )}

        {captionLayer}
        {drawerLayer}
        <MuseumCopilot
          open={copilotOpen}
          onClose={() => setCopilotOpen(false)}
          language={prefs.language}
          highContrast={prefs.highContrast}
          surfaceBg={drawerBg}
          inkColor={prefs.highContrast ? "#FFFFFF" : colors.ink}
          accentColor={dynamicAccent}
          works={works}
          epochs={epochs}
          activeWork={activeWork}
          activeRoom={activeRoom}
          isLiteView={isLiteView}
          onExecuteAction={handleAgentAction}
        />
        {vaultEntering && (
          <div className={styles.vaultPortalOverlay} role="status" aria-live="polite">
            <div>
              <KeyRound
                size={28}
                strokeWidth={1.8}
                aria-hidden="true"
                style={{ margin: "0 auto 12px", display: "block" }}
              />
              <div>{a11y.secretWingEnteredToast}</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
