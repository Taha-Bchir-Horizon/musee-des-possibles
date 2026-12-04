"use client";

import {
  BookOpen,
  Eye,
  Languages,
  Play,
  Sparkles,
  Type,
  Wifi,
} from "lucide-react";
import type {
  AccessibilityPreferences,
  MuseumFontScale,
  MuseumLanguage,
} from "./types";
import type { A11yUiStrings } from "./translations";
import styles from "./Museum3D.module.css";

interface AccessibilityPanelProps {
  prefs: AccessibilityPreferences;
  strings: A11yUiStrings;
  onUpdate: (patch: Partial<AccessibilityPreferences>) => void;
  autoTour: boolean;
  onToggleAutoTour: () => void;
  accentColor: string;
  ctaBg: string;
  ctaFg: string;
  inkColor: string;
}

const LANGUAGES: Array<{ code: MuseumLanguage; label: string }> = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

export function AccessibilityPanel({
  prefs,
  strings,
  onUpdate,
  autoTour,
  onToggleAutoTour,
  ctaBg,
  ctaFg,
  inkColor,
}: AccessibilityPanelProps) {
  const fontOptions: Array<{ value: MuseumFontScale; label: string }> = [
    { value: 1, label: strings.fontSizes.normal },
    { value: 1.2, label: strings.fontSizes.large },
    { value: 1.4, label: strings.fontSizes.xlarge },
  ];

  const toggles: Array<{
    key: keyof Pick<
      AccessibilityPreferences,
      | "highContrast"
      | "simpleLanguage"
      | "captionsEnabled"
      | "autoRead"
      | "dyslexiaSpacing"
      | "reducedMotion"
      | "liteMode"
    >;
    label: string;
    desc: string;
  }> = [
    {
      key: "highContrast",
      label: strings.highContrast,
      desc: strings.highContrastDesc,
    },
    {
      key: "simpleLanguage",
      label: strings.simpleLanguage,
      desc: strings.simpleLanguageDesc,
    },
    {
      key: "captionsEnabled",
      label: strings.captions,
      desc: strings.captionsDesc,
    },
    {
      key: "autoRead",
      label: strings.autoRead,
      desc: strings.autoReadDesc,
    },
    {
      key: "dyslexiaSpacing",
      label: strings.dyslexiaSpacing,
      desc: strings.dyslexiaSpacingDesc,
    },
    {
      key: "reducedMotion",
      label: strings.reducedMotion,
      desc: strings.reducedMotionDesc,
    },
    {
      key: "liteMode",
      label: strings.liteMode,
      desc: strings.liteModeDesc,
    },
  ];

  return (
    <>
      <h2>{strings.a11yTitle}</h2>
      <p className={styles.lead}>{strings.a11yIntro}</p>

      <div className={styles.a11ySection}>
        <span className={styles.a11yLabel}>
          <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
          {strings.presetsTitle}
        </span>
        <div className={styles.a11yChips}>
          {(() => {
            const visualActive =
              prefs.highContrast && prefs.dyslexiaSpacing && prefs.fontScale >= 1.2;
            const simpleActive =
              prefs.simpleLanguage && prefs.captionsEnabled && prefs.fontScale >= 1.2;
            const ecoActive = prefs.liteMode && prefs.reducedMotion;
            const chipStyle = (active: boolean) =>
              active
                ? { background: ctaBg, color: ctaFg, borderColor: ctaBg }
                : { color: inkColor };

            return (
              <>
                <button
                  type="button"
                  aria-pressed={visualActive}
                  className={styles.a11yChip}
                  style={chipStyle(visualActive)}
                  onClick={() =>
                    onUpdate(
                      visualActive
                        ? { fontScale: 1, highContrast: false, dyslexiaSpacing: false }
                        : { fontScale: 1.2, highContrast: true, dyslexiaSpacing: true },
                    )
                  }
                >
                  <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>{strings.presetVisual}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={simpleActive}
                  className={styles.a11yChip}
                  style={chipStyle(simpleActive)}
                  onClick={() =>
                    onUpdate(
                      simpleActive
                        ? { simpleLanguage: false, captionsEnabled: false, fontScale: 1 }
                        : { simpleLanguage: true, captionsEnabled: true, fontScale: 1.2 },
                    )
                  }
                >
                  <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>{strings.presetSimple}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={autoTour}
                  className={styles.a11yChip}
                  style={chipStyle(autoTour)}
                  onClick={() => {
                    if (!autoTour) onUpdate({ reducedMotion: false });
                    onToggleAutoTour();
                  }}
                >
                  <Play size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>{strings.presetMotor}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={ecoActive}
                  className={styles.a11yChip}
                  style={chipStyle(ecoActive)}
                  onClick={() =>
                    onUpdate(
                      ecoActive
                        ? { liteMode: false, reducedMotion: false }
                        : { liteMode: true, reducedMotion: true },
                    )
                  }
                >
                  <Wifi size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>{strings.presetEco}</span>
                </button>
              </>
            );
          })()}
        </div>
      </div>

      <fieldset className={styles.a11yFieldset}>
        <legend className={styles.a11yLabel}>
          <Languages size={14} strokeWidth={1.8} aria-hidden="true" />
          {strings.languageLabel}
        </legend>
        <div className={styles.a11ySegmented}>
          {LANGUAGES.map((lang) => {
            const active = prefs.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                aria-pressed={active}
                className={
                  active
                    ? `${styles.a11ySegBtn} ${styles.a11ySegActive}`
                    : styles.a11ySegBtn
                }
                style={
                  active
                    ? { background: ctaBg, color: ctaFg, borderColor: ctaBg }
                    : { color: inkColor }
                }
                onClick={() => onUpdate({ language: lang.code })}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={styles.a11yFieldset}>
        <legend className={styles.a11yLabel}>
          <Type size={14} strokeWidth={1.8} aria-hidden="true" />
          {strings.fontSizeLabel}
        </legend>
        <div className={styles.a11ySegmented}>
          {fontOptions.map((opt) => {
            const active = prefs.fontScale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                className={
                  active
                    ? `${styles.a11ySegBtn} ${styles.a11ySegActive}`
                    : styles.a11ySegBtn
                }
                style={
                  active
                    ? { background: ctaBg, color: ctaFg, borderColor: ctaBg }
                    : { color: inkColor }
                }
                onClick={() => onUpdate({ fontScale: active ? 1 : opt.value })}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.a11yToggles}>
        {toggles.map((item) => {
          const checked = prefs[item.key];
          return (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={checked}
              className={styles.a11ySwitchRow}
              style={{ color: inkColor }}
              onClick={() => onUpdate({ [item.key]: !checked })}
            >
              <span className={styles.a11ySwitchCopy}>
                <strong>{item.label}</strong>
                <small>{item.desc}</small>
              </span>
              <span
                className={
                  checked
                    ? `${styles.a11yTrack} ${styles.a11yTrackOn}`
                    : styles.a11yTrack
                }
                aria-hidden="true"
                style={checked ? { background: ctaBg, borderColor: ctaBg } : undefined}
              >
                <span
                  className={styles.a11yThumb}
                  style={checked ? { background: ctaFg } : undefined}
                />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
