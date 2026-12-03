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
  Headphones,
  History,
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

  const speech = useSpeechGuide();
  const ambient = useAmbientAudio();
  const ambientRef = useRef(ambient);
  ambientRef.current = ambient;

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
  }, []);

  const updatePrefs = useCallback((patch: Partial<AccessibilityPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      if (patch.language && patch.language !== prev.language) {
        speech.stop();
      }
      return next;
    });
  }, [speech]);

  const resetPrefs = useCallback(() => {
    speech.stop();
    setAutoTour(false);
    setPrefs(DEFAULT_A11Y_PREFS);
    try {
      window.localStorage.removeItem(A11Y_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, [speech]);

  const baseConfig = useMemo(
    () => mergeMuseumConfig(configOverrides),
    [configOverrides],
  );
  const config = useMemo(
    () => localizeMuseumConfig(baseConfig, prefs.language),
    [baseConfig, prefs.language],
  );
  const a11y = a11yStrings[prefs.language];
  const { colors, labels } = config;
  const works = useMemo(() => config.projects.slice(0, 12), [config.projects]);
  const worksRef = useRef(works);
  worksRef.current = works;

  const journalRef = useRef(config.journal);
  journalRef.current = config.journal;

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

  const [activeWork, setActiveWork] = useState(-1);
  const [activeRoom, setActiveRoom] = useState(0);
  const [cardWork, setCardWork] = useState(0);
  const [openWork, setOpenWork] = useState(-1);
  const [section, setSection] = useState<MuseumDrawerSection>(null);
  const [articleIndex, setArticleIndex] = useState(-1);
  const [plan, setPlan] = useState<MuseumPlanData | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [ready, setReady] = useState(false);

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
  const articleRef = useRef(-1);
  articleRef.current = articleIndex;
  const reducedMotionRef = useRef(false);
  reducedMotionRef.current = prefs.reducedMotion;

  const onWorkOpenRef = useRef(onWorkOpen);
  onWorkOpenRef.current = onWorkOpen;
  const onActiveWorkChangeRef = useRef(onActiveWorkChange);
  onActiveWorkChangeRef.current = onActiveWorkChange;

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 7000);
    return () => window.clearTimeout(timer);
  }, []);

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
        setArticleIndex(-1);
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

  const leaveArticle = useCallback(() => {
    setArticleIndex(-1);
    if (sheetRef.current) sheetRef.current.scrollTop = 0;
    if ((window.history.state as { muArticle?: boolean } | null)?.muArticle) {
      window.history.back();
    } else {
      updateHash("journal");
    }
  }, [updateHash]);

  const openArticle = useCallback(
    (index: number) => {
      const slug = journalRef.current[index]?.slug;
      setArticleIndex(index);
      if (sheetRef.current) sheetRef.current.scrollTop = 0;
      if (slug) updateHash(`journal/${slug}`, true, true);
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
        if (next === "journal" && articleRef.current >= 0) leaveArticle();
        return;
      }
      const isFreshOpen = !sectionRef.current && openWorkRef.current < 0;
      if (isFreshOpen) returnFocusRef.current = triggerEl || null;
      if (openWorkRef.current >= 0) {
        setOpenWork(-1);
        void controllerRef.current?.release();
      }
      setSection(next);
      setArticleIndex(-1);
      updateHash(next, isFreshOpen);
      if (sheetRef.current) sheetRef.current.scrollTop = 0;
    },
    [leaveArticle, updateHash],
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
      setArticleIndex(-1);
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
        hash === "journal" ||
        hash === "contact" ||
        hash === "accessibility"
      ) {
        releaseIfWork();
        setSection(hash);
        setArticleIndex(-1);
      } else if (hash.startsWith("journal/")) {
        releaseIfWork();
        setSection("journal");
        const idx = journalRef.current.findIndex(
          (p) => p.slug === hash.slice(8),
        );
        setArticleIndex(idx);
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
      JSON.stringify(
        works.map((w) => [imageSrc(w.image), w.title, w.discipline, w.year]),
      ),
    [works],
  );

  useEffect(() => {
    if (prefs.liteMode) {
      setReady(true);
      return;
    }
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const computedFont =
      getComputedStyle(stage).fontFamily ||
      "Geist, Inter, Helvetica, Arial, sans-serif";

    const ctrl = createWebGLMuseum(canvas, {
      theme: config.theme,
      projects: worksRef.current.map((w) => ({
        image: imageSrc(w.image),
        title: w.title,
        discipline: w.discipline,
        year: w.year,
      })),
      wall: colors.wall,
      floor: colors.floor,
      stone: colors.stone,
      frame: colors.frame,
      accent: colors.accent,
      ink: colors.ink,
      mount: config.theme === "futuristic" ? "#E4ECFA" : colors.paper,
      rooms: config.rooms,
      epochs: config.epochs,
      closing: config.closing,
      fontFamily: computedFont,
      onReady: () => setReady(true),
      onActive: (idx) => {
        setActiveWork(idx);
        if (idx >= 0) {
          setCardWork(idx);
          onActiveWorkChangeRef.current?.(worksRef.current[idx] ?? null, idx);
        } else {
          onActiveWorkChangeRef.current?.(null, idx);
        }
      },
      onRoomChange: (roomIdx) => {
        setActiveRoom(roomIdx);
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
      setReady(true);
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
        window.setTimeout(() => openWorkDetail(idx, null, true), 300);
      }
    } else if (window.location.hash.startsWith("#epoch/")) {
      const epId = window.location.hash.slice(7);
      const epIdx = (config.epochs ?? []).findIndex((ep) => ep.id === epId);
      if (epIdx >= 0) {
        allowRoomToastRef.current = true;
        window.setTimeout(() => ctrl.goToRoom(epIdx), 250);
      }
    }

    const wheelSpeed = 0.0145 * (config.walkSpeed || 1);
    let touchLastY = 0;
    let touchLastX = 0;
    let touchMoved = 0;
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
      } else if (mag < prevDelta && ++streak >= 6) {
        isMomentum = true;
      }
      prevDelta = mag;
      prevTime = now;
      prevSign = sign;
      return isMomentum;
    };

    const onWheel = (e: WheelEvent) => {
      if (openWorkRef.current >= 0 || sectionRef.current) return;
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      ctrl.nudge(px * wheelSpeed * (checkTrackpadTail(e.deltaY) ? 0.22 : 1));
    };

    let gestureMode: "" | "walk" | "look" | "none" = "";
    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastTime = 0;
    let swipeVel = 0;

    const onTouchStart = (e: TouchEvent) => {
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
      if (openWorkRef.current >= 0 || sectionRef.current) return;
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
      if (!gestureMode && Math.hypot(cx - touchStartX, cy - touchStartY) > 7) {
        gestureMode =
          Math.abs(cx - touchStartX) > Math.abs(cy - touchStartY) * 1.25
            ? "look"
            : "walk";
      }
      if (gestureMode === "walk") {
        const delta = (touchLastY - cy) * wheelSpeed * 3.4;
        ctrl.nudge(delta, false, 3.6);
        const dtSec = Math.max(0.008, (now - touchLastTime) / 1000);
        swipeVel = swipeVel * 0.65 + (delta / dtSec) * 0.35;
      } else if (gestureMode === "look") {
        ctrl.look((touchLastX - cx) * -0.0036, 0);
      }
      touchLastY = cy;
      touchLastX = cx;
      touchLastTime = now;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length) return;
      const recent = performance.now() - touchLastTime < 90;
      if (
        e.type === "touchend" &&
        gestureMode === "walk" &&
        recent &&
        Math.abs(swipeVel) > 1.2 &&
        openWorkRef.current < 0 &&
        !sectionRef.current
      ) {
        ctrl.fling(swipeVel * 0.75);
      }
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
          (ctrl.pick(nx, ny) >= 0 || ctrl.pickDoor(nx, ny) >= 0);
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
        ambientRef.current.playSelectCue();
        openWorkDetail(hit);
        return;
      }
      const doorHit = ctrl.pickDoor(nx, ny);
      if (doorHit >= 0) {
        setAutoTour(false);
        ambientRef.current.playSelectCue();
        ctrl.openDoor(doorHit);
        return;
      }
      ctrl.walkTo(nx, ny);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setShowShortcuts(false);
        if (sectionRef.current === "accessibility") closeSheet();
        else openSection("accessibility", e.target as HTMLElement | null);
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
        if (e.key === "Escape") {
          if (articleRef.current >= 0) leaveArticle();
          else closeSheet();
        }
        return;
      }
      if (openWorkRef.current >= 0) {
        if (e.key === "Escape") closeSheet();
        else if (e.key === "ArrowRight") stepOpenWork(1);
        else if (e.key === "ArrowLeft") stepOpenWork(-1);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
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
        ctrl.stepWork(-1);
      } else if (key === "ArrowRight") {
        e.preventDefault();
        ctrl.stepWork(1);
      } else if (key === "a") {
        e.preventDefault();
        ctrl.look(0.14, 0);
      } else if (key === "d") {
        e.preventDefault();
        ctrl.look(-0.14, 0);
      } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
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
        ctrl.goToStart();
      } else if (e.key === "End") {
        e.preventDefault();
        ctrl.goToEnd();
      } else if (walkSteps[key] !== undefined) {
        e.preventDefault();
        ctrl.nudge(walkSteps[key], Math.abs(walkSteps[key]) > 2);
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
    config.rooms,
    config.epochs,
    config.closing,
    config.walkSpeed,
    config.theme,
    prefs.liteMode,
    prefs.language,
    openWorkDetail,
    openSection,
    leaveArticle,
    closeSheet,
    stepOpenWork,
  ]);

  // Auto-guided tour for motor/elderly/child accessibility
  useEffect(() => {
    if (!autoTour || prefs.liteMode || drawerOpen) return;
    const timer = window.setInterval(() => {
      const ctrl = controllerRef.current;
      if (!ctrl) return;
      if (activeWork < 0) {
        ctrl.goTo(0);
        return;
      }
      const nextIdx = activeWork + 1;
      if (nextIdx >= works.length) {
        setAutoTour(false);
        return;
      }
      ctrl.goTo(nextIdx);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoTour, prefs.liteMode, drawerOpen, activeWork, works.length]);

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
    speech.speak(text, prefs.language, `auto-${w.id}`);
  }, [
    prefs.autoRead,
    prefs.liteMode,
    prefs.simpleLanguage,
    prefs.language,
    drawerOpen,
    activeWork,
    works,
    speech,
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
      ["journal", labels.journal],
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
  const showIntro = activeWork === -1 && !drawerOpen;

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
            : section === "journal"
              ? labels.journal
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
          onReset={resetPrefs}
          onStartAutoTour={() => {
            closeSheet();
            setAutoTour(true);
            if (!prefs.liteMode && activeWork < 0 && works.length) {
              controllerRef.current?.goTo(0);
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
      const isReadingThis = speech.isSpeaking && speech.activeId === speechId;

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
          <button
            type="button"
            className={styles.audioAction}
            aria-pressed={isReadingThis}
            onClick={() =>
              speech.toggle(
                buildWorkSpeechText(openWorkItem),
                prefs.language,
                speechId,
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
          </ul>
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

    if (section === "journal") {
      const post = articleIndex >= 0 ? config.journal[articleIndex] : null;
      if (post) {
        return (
          <>
            <button
              type="button"
              className={`${styles.link} ${styles.back}`}
              style={{ color: colors.ink }}
              onClick={leaveArticle}
            >
              {labels.journalBack}
            </button>
            <h2>{post.title}</h2>
            <span className={styles.date}>{post.date}</span>
            {post.image && (
              <div className={styles.fig}>
                <img
                  src={imageSrc(post.image)}
                  srcSet={imageSrcSet(post.image)}
                  sizes="(max-width: 809px) 100vw, 42vw"
                  alt={imageAlt(post.image, post.title)}
                />
              </div>
            )}
            <div className={styles.text}>
              {post.body
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          </>
        );
      }

      return (
        <>
          <h2>{labels.journalHeading}</h2>
          <p className={styles.lead}>{labels.journalIntro}</p>
          <ul className={styles.posts}>
            {config.journal.map((item, idx) => (
              <li key={item.id || idx}>
                <button
                  type="button"
                  style={{ color: colors.ink }}
                  onClick={() => openArticle(idx)}
                >
                  {item.image && (
                    <img
                      src={imageSrc(item.image)}
                      srcSet={imageSrcSet(item.image)}
                      sizes="120px"
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  )}
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.date}</small>
                    <i>{item.excerpt}</i>
                  </span>
                </button>
              </li>
            ))}
          </ul>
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
            key={`${section ?? "work"}-${openWork}-${articleIndex}`}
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
        {captionLayer}
        {drawerLayer}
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
          aria-hidden="true"
          style={{ background: colors.floor }}
        >
          <i style={{ background: isFuturistic ? colors.accent : colors.ink }} />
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
              className={styles.dockBtn}
              aria-label={a11y.prevRoom}
              onClick={() => {
                setAutoTour(false);
                controllerRef.current?.stepWork(-1);
              }}
            >
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{labels.previous}</span>
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-pressed={autoTour}
              onClick={() => {
                setAutoTour((prev) => {
                  const next = !prev;
                  if (next && activeWork < 0 && works.length) {
                    controllerRef.current?.goTo(0);
                  }
                  return next;
                });
              }}
            >
              {autoTour ? (
                <Pause size={15} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Play size={15} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{autoTour ? a11y.autoTourStop : a11y.autoTourStart}</span>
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
                <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{dockSpeaking ? a11y.stopListening : a11y.listen}</span>
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              aria-label={a11y.nextRoom}
              onClick={() => {
                setAutoTour(false);
                controllerRef.current?.stepWork(1);
              }}
            >
              <span>{labels.next}</span>
              <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.dockBtn}
              onClick={() => updatePrefs({ liteMode: true })}
            >
              <Monitor size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{a11y.switchTo2D}</span>
            </button>
            {ambient.supported && (
              <button
                type="button"
                className={styles.dockBtn}
                aria-pressed={ambient.enabled}
                aria-label={ambient.enabled ? a11y.ambientSoundOn : a11y.ambientSoundOff}
                title={`${ambient.currentTrack.title} · ${ambient.currentTrack.artist} (${ambient.currentTrack.license})`}
                onClick={() => ambient.toggle()}
              >
                <Headphones size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{ambient.enabled ? a11y.ambientSoundOn : a11y.ambientSoundOff}</span>
              </button>
            )}
            <button
              type="button"
              className={styles.dockBtn}
              aria-expanded={showShortcuts}
              onClick={() => setShowShortcuts((prev) => !prev)}
            >
              <Keyboard size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{a11y.shortcutsButton}</span>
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

        {captionLayer}
        {drawerLayer}
      </div>
    </section>
  );
}
