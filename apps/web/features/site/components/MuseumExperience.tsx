"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  BrainCircuit,
  CircleHelp,
  Globe2,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Share2,
  Sparkles,
  Sun,
  Waves,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  isMuseumExhibit,
  museumExhibits,
  type MuseumExhibit,
  type MuseumIconKey,
} from "@repo/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import styles from "./MuseumExperience.module.css";

const icons: Record<MuseumIconKey, LucideIcon> = {
  globe: Globe2,
  lightbulb: Lightbulb,
  community: HeartHandshake,
  intelligence: BrainCircuit,
  sun: Sun,
  water: Waves,
  leaf: Leaf,
  sparkles: Sparkles,
};

const createExhibit = (exhibit: MuseumExhibit) => ({
  ...exhibit,
  icon: icons[exhibit.iconKey],
});
type Exhibit = ReturnType<typeof createExhibit>;
const initialExhibits = museumExhibits.map(createExhibit);

type DialogView = "about" | "collection" | null;

export function MuseumExperience() {
  const prefersReducedMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [exhibits, setExhibits] = useState<Exhibit[]>(initialExhibits);
  const [dialog, setDialog] = useState<DialogView>(null);
  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const [apiMessage, setApiMessage] = useState("");
  const lastWheelTime = useRef(0);
  const touchStartY = useRef<number | null>(null);
  const activeExhibit = exhibits[activeIndex];
  const roomTransition = {
    duration: prefersReducedMotion ? 0 : 0.55,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
    if (!apiUrl) {
      setApiMessage("API non configurée : la collection locale est affichée.");
      return;
    }

    const controller = new AbortController();

    async function loadExhibits() {
      try {
        const response = await fetch(`${apiUrl}/exhibits`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`API responded with status ${response.status}`);
        }

        const payload: unknown = await response.json();
        const responseData =
          typeof payload === "object" && payload !== null && "data" in payload
            ? payload.data
            : null;
        if (
          !Array.isArray(responseData) ||
          responseData.length === 0 ||
          !responseData.every(isMuseumExhibit)
        ) {
          throw new Error(
            "API returned an invalid or empty exhibit collection",
          );
        }

        setExhibits(responseData.map(createExhibit));
        setActiveIndex((index) => Math.min(index, responseData.length - 1));
        setApiMessage("");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        console.error("Could not load museum exhibits from the API", error);
        setApiMessage(
          "Connexion à l'API impossible : la collection locale est affichée.",
        );
      }
    }

    void loadExhibits();
    return () => controller.abort();
  }, []);

  const move = useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((index) =>
        Math.min(exhibits.length - 1, Math.max(0, index + direction)),
      );
    },
    [exhibits.length],
  );

  useEffect(() => {
    if (!entered || dialog || selectedExhibit) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        move(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dialog, entered, move, selectedExhibit]);

  const handleWheel = (event: React.WheelEvent<HTMLElement>) => {
    if (!entered || Math.abs(event.deltaY) < 24) return;
    const now = Date.now();
    if (now - lastWheelTime.current < 650) return;
    lastWheelTime.current = now;
    move(event.deltaY > 0 ? 1 : -1);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const startY = touchStartY.current;
    const endY = event.changedTouches[0]?.clientY;
    touchStartY.current = null;
    if (
      !entered ||
      startY === null ||
      endY === undefined ||
      Math.abs(startY - endY) < 44
    ) {
      return;
    }
    move(startY > endY ? 1 : -1);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Musée des réussites de l'humanité",
          text: "Parcourons ensemble les idées qui façonnent notre avenir.",
          url: window.location.href,
        });
        setShareMessage("Merci de faire voyager le musée.");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage("Lien du musée copié.");
      } else {
        setShareMessage("Le partage n'est pas disponible dans ce navigateur.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Impossible de partager le musée pour le moment.");
    }
  };

  const visibleExhibits = [
    { exhibit: exhibits[activeIndex - 1], offset: -1 },
    { exhibit: activeExhibit, offset: 0 },
    { exhibit: exhibits[activeIndex + 1], offset: 1 },
  ].filter(
    (item): item is { exhibit: Exhibit; offset: number } =>
      item.exhibit !== undefined,
  );

  return (
    <main
      className={styles.experience}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Musée des réussites de l'humanité"
    >
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.floor} aria-hidden="true" />

      <section
        className={`${styles.intro} ${entered ? styles.introLeaving : ""}`}
        aria-hidden={entered}
        inert={entered}
      >
        <p className={styles.introEyebrow}>Une traversée de 2006 à 2046</p>
        <p className={styles.welcome}>Bienvenue dans</p>
        <h1>Le musée des réussites de l&apos;Humanité</h1>
        <p className={styles.introCopy}>
          Des idées qui ont changé nos vies aux inventions qui restent à
          imaginer. Entrez, explorez, et repartez avec une envie de construire
          la suite.
        </p>
        <button
          className={styles.enterButton}
          type="button"
          onClick={() => setEntered(true)}
        >
          Entrer dans le musée
          <ArrowDown aria-hidden="true" />
        </button>
        <p className={styles.introNote}>
          Visite immersive · 8 salles · 40 ans d&apos;idées
        </p>
      </section>

      <header className={styles.header} aria-hidden={!entered} inert={!entered}>
        <div className={styles.wordmark} aria-label="Musée des possibles">
          <span>Musée des</span>
          <span>possibles</span>
        </div>
        <p className={styles.headerYear} aria-live="polite">
          {activeExhibit.years}
        </p>
        <nav className={styles.controls} aria-label="Outils du musée">
          <button
            type="button"
            className={styles.iconButton}
            aria-label="À propos du musée"
            onClick={() => setDialog("about")}
          >
            <CircleHelp aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Parcourir les salles"
            onClick={() => setDialog("collection")}
          >
            <BookOpen aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Partager le musée"
            onClick={handleShare}
          >
            <Share2 aria-hidden="true" />
          </button>
        </nav>
      </header>

      <div
        className={styles.roomLabel}
        aria-live="polite"
        aria-hidden={!entered}
        inert={!entered}
      >
        <span>Salle {String(activeIndex + 1).padStart(2, "0")}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeExhibit.id}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -14 }}
            transition={roomTransition}
          >
            <h2>{activeExhibit.title}</h2>
            <p>{activeExhibit.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <section
        className={styles.gallery}
        aria-label="Salles d'exposition"
        aria-hidden={!entered}
        inert={!entered}
      >
        <AnimatePresence initial={false}>
          {visibleExhibits.map(({ exhibit, offset }) => {
            const Icon = exhibit.icon;
            const position =
              offset < 0
                ? styles.portalPrevious
                : offset > 0
                  ? styles.portalNext
                  : styles.portalActive;

            return (
              <motion.button
                type="button"
                key={exhibit.id}
                className={`${styles.portal} ${position}`}
                style={{ color: exhibit.accent }}
                aria-current={offset === 0 ? "step" : undefined}
                aria-label={`Ouvrir ${exhibit.title}, ${exhibit.years}`}
                initial={{
                  opacity: 0,
                  filter: prefersReducedMotion ? "none" : "blur(8px)",
                }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  filter: prefersReducedMotion ? "none" : "blur(8px)",
                }}
                transition={roomTransition}
                onClick={() => {
                  if (offset !== 0) {
                    setActiveIndex(activeIndex + offset);
                    return;
                  }
                  setSelectedExhibit(exhibit);
                }}
              >
                <span className={styles.portalHeading}>
                  <span>{exhibit.title}</span>
                  <span>{exhibit.years}</span>
                </span>
                <span className={styles.portalFrame} aria-hidden="true">
                  <span className={styles.portalGlow} />
                  <span className={styles.portalArtwork}>
                    <Icon className={styles.portalIcon} strokeWidth={1} />
                    <span className={styles.orbit} />
                    <span className={styles.orbitInner} />
                  </span>
                  <span className={styles.portalCaption}>
                    {offset === 0 ? "Explorer cette salle" : "Salle suivante"}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </section>

      <footer className={styles.footer} aria-hidden={!entered} inert={!entered}>
        <div className={styles.footerMeta}>
          <span>Une histoire collective</span>
          <span>
            2006 <i /> 2046
          </span>
        </div>
        <div className={styles.navigation}>
          <button
            type="button"
            className={styles.arrowButton}
            aria-label="Salle précédente"
            disabled={activeIndex === 0}
            onClick={() => move(-1)}
          >
            <ArrowUp aria-hidden="true" />
          </button>
          <span className={styles.scrollHint}>
            <ArrowDown aria-hidden="true" />
            Glisser ou défiler pour visiter
          </span>
          <button
            type="button"
            className={styles.arrowButton}
            aria-label="Salle suivante"
            disabled={activeIndex === exhibits.length - 1}
            onClick={() => move(1)}
          >
            <ArrowDown aria-hidden="true" />
          </button>
        </div>
        <div className={styles.progress} aria-label="Chronologie des salles">
          {exhibits.map((exhibit, index) => (
            <button
              type="button"
              key={exhibit.id}
              className={`${styles.progressButton} ${index === activeIndex ? styles.progressActive : ""}`}
              aria-label={`Aller à ${exhibit.title}, ${exhibit.years}`}
              aria-current={index === activeIndex ? "step" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </footer>

      <p className={styles.shareMessage} aria-live="polite">
        {shareMessage}
      </p>
      {apiMessage && (
        <p className={styles.apiMessage} role="status">
          {apiMessage}
        </p>
      )}

      <Dialog
        open={dialog === "about"}
        onOpenChange={(open) => setDialog(open ? "about" : null)}
      >
        <DialogContent className={styles.dialog}>
          <DialogHeader className={styles.dialogHeader}>
            <span className={styles.dialogEyebrow}>La visite</span>
            <DialogTitle className={styles.dialogTitle}>
              Un musée pour imaginer la suite
            </DialogTitle>
            <DialogDescription className={styles.dialogDescription}>
              Une traversée de quarante ans de réussites humaines, du passé
              récent aux futurs possibles.
            </DialogDescription>
          </DialogHeader>
          <div className={styles.dialogBody}>
            <p>
              Chaque salle raconte une idée, une découverte ou une aventure
              collective qui a rendu le monde un peu plus habitable.
            </p>
            <p>
              Les salles de 2026 à 2046 sont des projections imaginées pour
              cette visite : elles ne décrivent pas des événements déjà
              survenus, mais des futurs que nous pouvons choisir de construire.
            </p>
            <p className={styles.dialogHint}>
              Utilisez les flèches du clavier, les boutons ou le geste de
              défilement pour passer d&apos;une salle à l&apos;autre.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog === "collection"}
        onOpenChange={(open) => setDialog(open ? "collection" : null)}
      >
        <DialogContent
          className={`${styles.dialog} ${styles.collectionDialog}`}
        >
          <DialogHeader className={styles.dialogHeader}>
            <span className={styles.dialogEyebrow}>La collection</span>
            <DialogTitle className={styles.dialogTitle}>
              Choisir une salle
            </DialogTitle>
            <DialogDescription className={styles.dialogDescription}>
              Huit étapes, de 2006 à 2046.
            </DialogDescription>
          </DialogHeader>
          <div className={styles.collectionList}>
            {exhibits.map((exhibit, index) => (
              <button
                type="button"
                key={exhibit.id}
                className={`${styles.collectionItem} ${activeIndex === index ? styles.collectionItemActive : ""}`}
                onClick={() => {
                  setActiveIndex(index);
                  setDialog(null);
                }}
              >
                <span className={styles.collectionYears}>{exhibit.years}</span>
                <span className={styles.collectionTitle}>{exhibit.title}</span>
                <span className={styles.collectionArrow} aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={selectedExhibit !== null}
        onOpenChange={(open) => !open && setSelectedExhibit(null)}
      >
        <DialogContent className={`${styles.dialog} ${styles.exhibitDialog}`}>
          {selectedExhibit && (
            <>
              <DialogHeader className={styles.dialogHeader}>
                <span className={styles.dialogEyebrow}>
                  {selectedExhibit.isProjection
                    ? "Projection imaginée"
                    : "Repère historique"}
                </span>
                <DialogTitle className={styles.dialogTitle}>
                  {selectedExhibit.title}
                </DialogTitle>
                <DialogDescription className={styles.dialogDescription}>
                  {selectedExhibit.years} · {selectedExhibit.subtitle}
                </DialogDescription>
              </DialogHeader>
              <p className={styles.dialogBody}>{selectedExhibit.description}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
