"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { Bot, Compass, Info, Send, Sparkles, X } from "lucide-react";
import styles from "./MuseumCopilot.module.css";
import {
  askStaticMuseumAgent,
  type AgentAction,
  type AgentLevel,
  type AgentSource,
} from "./static-agent";
import type { MuseumLanguage, MuseumWork } from "./types";

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  actions?: AgentAction[];
  sources?: AgentSource[];
}

interface MuseumCopilotProps {
  open: boolean;
  onClose: () => void;
  language: MuseumLanguage;
  highContrast: boolean;
  surfaceBg: string;
  inkColor: string;
  accentColor: string;
  works: MuseumWork[];
  epochs: Array<{ id: string; range: string; title: string; subtitle: string }>;
  activeWork: number;
  activeRoom: number;
  isLiteView: boolean;
  onExecuteAction: (action: AgentAction) => void;
}

const COPY: Record<
  MuseumLanguage,
  {
    title: string;
    subtitle: string;
    greeting: string;
    templatesPrompt: string;
    templates: string[];
    levelLegend: string;
    levels: Array<{ value: AgentLevel; label: string }>;
    placeholder: string;
    send: string;
    sourcesTitle: string;
    closeLabel: string;
    infoToggleLabel: string;
    realLabel: string;
    imaginedLabel: string;
    infoTitle: string;
    infoItems: Array<{ heading: string; bullets: string[] }>;
  }
> = {
  fr: {
    title: "Guide du Musée 2046",
    subtitle: "Agent conservateur instantané · Faits RÉEL / IMAGINÉ 2046",
    greeting:
      "Bonjour et bienvenue au Musée des Possibles (2006–2046) ! Je connais les 4 salles, les 12 œuvres et tous les contrôles du musée (visite guidée, Mode Éco 2D, accessibilité, secrets). Que voulez-vous explorer ?",
    templatesPrompt: "Essayez une question ou une commande :",
    templates: [
      "Par où commencer la visite ?",
      "Parle-moi de la Salle III et des villes-éponges",
      "Quelles œuvres parlent de James-Webb et d'IA ?",
      "Démarre la visite guidée automatique",
      "Y a-t-il un secret caché dans le musée ?",
    ],
    levelLegend: "Niveau :",
    levels: [
      { value: "kid", label: "Enfant" },
      { value: "beginner", label: "Débutant" },
      { value: "expert", label: "Expert" },
    ],
    placeholder: "Posez une question ou demandez d'ouvrir un mode…",
    send: "Envoyer",
    sourcesTitle: "Archives citées",
    closeLabel: "Fermer le guide",
    infoToggleLabel: "Fonctionnement de l'agent",
    realLabel: "RÉEL",
    imaginedLabel: "IMAGINÉ 2046",
    infoTitle: "Agent Statique Intégré (100% local)",
    infoItems: [
      {
        heading: "Zéro serveur externe · Réponse instantanée",
        bullets: [
          "Fonctionne entièrement dans votre navigateur sans aucune clé API ni appel réseau.",
          "Aucune donnée personnelle, adresse IP ou conversation ne quitte votre appareil.",
        ],
      },
      {
        heading: "Données exactes du musée",
        bullets: [
          "Indexe les 12 œuvres du Musée des Possibles (FR/EN/AR), les 4 salles et 24 repères 2006–2046.",
          "Adapte le vocabulaire (Enfant / Débutant / Expert) et téléporte directement dans la vue 3D ou Éco 2D.",
        ],
      },
    ],
  },
  en: {
    title: "Museum 2046 Guide",
    subtitle: "Instant local curator agent · REAL / IMAGINED 2046",
    greeting:
      "Welcome to Musée des Possibles (2006–2046)! I know all 4 halls, 12 works, and every app control (Guided Tour, 2D Eco mode, Accessibility, hidden clues). How can I guide you?",
    templatesPrompt: "Try a question or command:",
    templates: [
      "Where should I start my visit?",
      "Tell me about Hall III and sponge cities",
      "Which exhibits cover James Webb and AI?",
      "Start the automated Guided Tour",
      "Is there a hidden secret in this museum?",
    ],
    levelLegend: "Level:",
    levels: [
      { value: "kid", label: "Kid" },
      { value: "beginner", label: "Beginner" },
      { value: "expert", label: "Expert" },
    ],
    placeholder: "Ask about any exhibit or ask to launch a mode…",
    send: "Send",
    sourcesTitle: "Museum records",
    closeLabel: "Close guide",
    infoToggleLabel: "How this agent works",
    realLabel: "REAL",
    imaginedLabel: "IMAGINED 2046",
    infoTitle: "Built-in Static Curator Agent",
    infoItems: [
      {
        heading: "100% client-side · Zero API dependency",
        bullets: [
          "Runs instantaneously inside your browser with zero external requests or API keys.",
          "Zero user data, IP addresses, or chat logs ever leave your device.",
        ],
      },
      {
        heading: "Full-App Museum Awareness",
        bullets: [
          "Indexes all 12 Musée des Possibles works (FR/EN/AR), 4 decade halls, and 24 milestones.",
          "Adapts depth (Kid / Beginner / Expert) and triggers real 3D jumps, Guided Tour, and settings.",
        ],
      },
    ],
  },
  ar: {
    title: "دليل متحف 2046",
    subtitle: "مساعد محلي فوري · تمييز الحقيقي والمتخيّل",
    greeting:
      "أهلاً بكم في متحف الممكنات (2006–2046)! أعرف القاعات الأربع والأعمال الـ12 وجميع ميزات المتحف (الجولة التلقائية، الوضع الاقتصادي 2D، إمكانية الوصول). بماذا تود أن تبدأ؟",
    templatesPrompt: "جرّب سؤالاً أو أمراً سريعاً:",
    templates: [
      "من أين أبدأ جولتي في المتحف؟",
      "حدّثني عن القاعة الثالثة والمدن الإسفنجية",
      "أي قاعة تضم تلسكوب جيمس ويب والذكاء الاصطناعي؟",
      "ابدأ الجولة التلقائية الآن",
      "هل يوجد سر مخفي في المتحف؟",
    ],
    levelLegend: "المستوى:",
    levels: [
      { value: "kid", label: "طفل" },
      { value: "beginner", label: "مبتدئ" },
      { value: "expert", label: "خبير" },
    ],
    placeholder: "اسأل عن أي معروض أو اطلب فتح أي ميزة…",
    send: "إرسال",
    sourcesTitle: "سجلات المتحف",
    closeLabel: "إغلاق الدليل",
    infoToggleLabel: "كيف يعمل الدليل",
    realLabel: "حقيقي",
    imaginedLabel: "متخيّل 2046",
    infoTitle: "مساعد محلي متكامل (يعمل بدون إنترنت)",
    infoItems: [
      {
        heading: "سريع 100% بدون مفاتيح خارجية",
        bullets: [
          "يعمل مباشرة داخل المتصفح دون الحاجة لخوادم أو مفاتيح ذكاء اصطناعي.",
          "لا تغادر أي بيانات جهازك إطلاقاً.",
        ],
      },
      {
        heading: "مرتبط بكامل أجزاء المتحف",
        bullets: [
          "يفهم الأعمال الـ12 والقاعات الأربع باللغات العربية والفرنسية والإنجليزية.",
          "يتحكم بالجولة التلقائية، إمكانية الوصول، والانتقال المباشر ثلاثي الأبعاد.",
        ],
      },
    ],
  },
};

export function MuseumCopilot({
  open,
  onClose,
  language,
  highContrast,
  surfaceBg,
  inkColor,
  accentColor,
  works,
  epochs,
  activeWork,
  activeRoom,
  isLiteView,
  onExecuteAction,
}: MuseumCopilotProps) {
  const t = COPY[language];
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const msgCounter = useRef(0);
  const lastWorkRef = useRef<number | undefined>(undefined);
  const lastRoomRef = useRef<number | undefined>(undefined);

  const [level, setLevel] = useState<AgentLevel>("beginner");
  const [inputValue, setInputValue] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) {
        dlg.showModal();
      }
      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(focusTimer);
    } else if (dlg.open) {
      dlg.close();
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  const askQuestion = (raw: string) => {
    const message = raw.trim().slice(0, 500);
    if (!message) return;
    setInputValue("");

    const reply = askStaticMuseumAgent({
      message,
      language,
      level,
      works,
      epochs,
      activeWork,
      activeRoom,
      isLiteView,
      lastWorkIndex: lastWorkRef.current,
      lastRoomIndex: lastRoomRef.current,
    });

    if (reply.matchedWorkIndex !== undefined) {
      lastWorkRef.current = reply.matchedWorkIndex;
    }
    if (reply.matchedRoomIndex !== undefined) {
      lastRoomRef.current = reply.matchedRoomIndex;
    }

    const userMsgId = `u-${++msgCounter.current}`;
    const botMsgId = `b-${++msgCounter.current}`;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", text: message },
      {
        id: botMsgId,
        role: "bot",
        text: reply.answer,
        actions: reply.actions,
        sources: reply.sources,
      },
    ]);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askQuestion(inputValue);
  };

  const dialogStyle = {
    "--cp-bg": highContrast ? "#000000" : surfaceBg,
    "--cp-ink": highContrast ? "#FFFFFF" : inkColor,
    "--cp-accent": highContrast ? "#FFD84D" : accentColor,
    "--cp-border": highContrast ? "#FFD84D" : accentColor,
  } as CSSProperties;

  return (
    <dialog
      ref={dialogRef}
      dir={language === "ar" ? "rtl" : "ltr"}
      className={styles.dialog}
      style={dialogStyle}
      aria-labelledby="museum-copilot-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className={styles.shell}>
        <header className={styles.head}>
          <div>
            <div className={styles.titleRow}>
              <Bot size={18} strokeWidth={1.9} aria-hidden="true" />
              <h2 id="museum-copilot-title">{t.title}</h2>
            </div>
            <p className={styles.sub}>{t.subtitle}</p>
          </div>
          <div className={styles.headActions}>
            <button
              type="button"
              className={styles.iconBtn}
              aria-pressed={showInfo}
              aria-label={t.infoToggleLabel}
              title={t.infoToggleLabel}
              onClick={() => setShowInfo((prev) => !prev)}
            >
              <Info size={15} strokeWidth={1.9} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label={t.closeLabel}
              onClick={onClose}
            >
              <X size={16} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </div>
        </header>

        {showInfo ? (
          <div className={styles.infoView}>
            <div className={styles.infoCard}>
              <h3>
                <Sparkles
                  size={13}
                  strokeWidth={2}
                  aria-hidden="true"
                  style={{ display: "inline", marginInlineEnd: 6 }}
                />
                {t.infoTitle}
              </h3>
            </div>
            {t.infoItems.map((sec) => (
              <div key={sec.heading} className={styles.infoCard}>
                <h3>{sec.heading}</h3>
                <ul>
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <>
            <fieldset className={styles.levels}>
              <span className={styles.levelsLabel}>{t.levelLegend}</span>
              {t.levels.map((item) => (
                <label key={item.value} className={styles.levelChoice}>
                  <input
                    type="radio"
                    name="copilot-level"
                    value={item.value}
                    checked={level === item.value}
                    onChange={() => setLevel(item.value)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </fieldset>

            <div
              ref={logRef}
              className={styles.log}
              role="log"
              aria-live="polite"
              aria-label={t.title}
            >
              <div className={styles.msgBot}>
                <span className={styles.srOnly}>Guide: </span>
                <div>{t.greeting}</div>
              </div>

              <div className={styles.templates}>
                <p className={styles.templatesLabel}>{t.templatesPrompt}</p>
                {t.templates.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={styles.templateBtn}
                    onClick={() => askQuestion(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === "bot" ? styles.msgBot : styles.msgUser}
                >
                  <span className={styles.srOnly}>
                    {msg.role === "bot" ? "Guide: " : "Visitor: "}
                  </span>
                  <div>{msg.text}</div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className={styles.chips}>
                      {msg.actions.map((act, idx) => (
                        <button
                          key={`${act.type}-${idx}`}
                          type="button"
                          className={styles.chipBtn}
                          onClick={() => {
                            onExecuteAction(act);
                            onClose();
                          }}
                        >
                          <Compass size={13} strokeWidth={1.9} aria-hidden="true" />
                          <span>{act.label}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className={styles.sourcesBox}>
                      <strong>{t.sourcesTitle}</strong>
                      <ul>
                        {msg.sources.map((s) => (
                          <li key={s.id}>
                            {s.title}
                            {s.era === "real"
                              ? ` (${t.realLabel})`
                              : s.era === "imagined"
                                ? ` (${t.imaginedLabel})`
                                : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <label htmlFor="museum-copilot-input" className={styles.srOnly}>
                {t.placeholder}
              </label>
              <input
                ref={inputRef}
                id="museum-copilot-input"
                type="text"
                maxLength={500}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t.placeholder}
                autoComplete="off"
                className={styles.input}
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className={styles.sendBtn}
                aria-label={t.send}
              >
                <Send size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
