import inventionsRaw from "./copilot-inventions.json";
import type { MuseumLanguage, MuseumWork } from "./types";

export type AgentLevel = "kid" | "beginner" | "expert";

export type AgentAction =
  | { type: "go-room"; roomIndex: number; label: string }
  | { type: "go-work"; workIndex: number; label: string }
  | { type: "start-tour"; label: string }
  | {
      type: "open-section";
      section: "accessibility" | "collection" | "about" | "contact";
      label: string;
    }
  | { type: "toggle-lite"; lite: boolean; label: string }
  | { type: "toggle-audio"; label: string }
  | { type: "toggle-freewalk"; enabled: boolean; label: string };

export interface AgentSource {
  id: string;
  title: string;
  era: "real" | "imagined" | null;
}

export interface AgentReply {
  answer: string;
  actions: AgentAction[];
  sources: AgentSource[];
  matchedWorkIndex?: number;
  matchedRoomIndex?: number;
}

interface RawMilestone {
  id: string;
  title: string;
  year: number | string;
  era: "real" | "imagined";
  theme: string;
  summary: string;
  simpleExplanation: string;
  simpleExplanationFr?: string;
  impact?: string;
  contributors?: string[];
  exhibitionId?: string;
}

const MILESTONES = inventionsRaw as RawMilestone[];

const STOPWORDS = new Set(
  `a an the and or of to in on at is are was were be been for from with by that this these those
  it its you your my we our i me what which who when where why how tell show give explain
  can could would should do does did more much many very just about into
  le la les un une des de du d l et ou est sont pour par sur dans avec ce cette ces mon ton son
  je tu il elle nous vous ils elles qui que quoi quel quelle quels quelles comment pourquoi quand
  ou est-ce puis peux veut dis parle moi sur tout plus tres faire aller voir museum musee
  من في على إلى عن مع هذا هذه هو هي هم ما ماذا كيف لماذا أين هل أنا نحن أنت متحف`
    .split(/\s+/)
    .filter(Boolean),
);

const SYNONYMS: Record<string, string> = {
  // EN & FR cross-mapping
  smartphone: "mobile",
  smartphones: "mobile",
  telephone: "mobile",
  iphone: "mobile",
  phone: "mobile",
  tactile: "mobile",
  touch: "mobile",
  lepine: "insolite",
  inventeur: "insolite",
  inventors: "insolite",
  inventor: "insolite",
  curious: "insolite",
  quirky: "insolite",
  serendipity: "hasard",
  serendipite: "hasard",
  accident: "hasard",
  penicillin: "hasard",
  microwave: "hasard",
  ai: "ia",
  intelligence: "ia",
  artificial: "ia",
  artificielle: "ia",
  transformer: "transformers",
  llm: "transformers",
  cloud: "cloud",
  mrna: "arn",
  vaccine: "arn",
  vaccin: "arn",
  vaccins: "arn",
  health: "sante",
  medicine: "crispr",
  medecine: "crispr",
  gene: "crispr",
  climate: "climat",
  climatique: "climat",
  energy: "energie",
  solar: "solaire",
  sodium: "sodium",
  battery: "sodium",
  sponge: "eponges",
  sponges: "eponges",
  city: "villes",
  cities: "villes",
  steel: "acier",
  wood: "bois",
  timber: "bois",
  fusion: "fusion",
  robot: "robotique",
  robots: "robotique",
  robotics: "robotique",
  farm: "robotique",
  ocean: "regeneration",
  forest: "regeneration",
  space: "lunaire",
  lunar: "lunaire",
  moon: "lunaire",
  james: "webb",
  jwst: "webb",
  telescope: "webb",
  alphafold: "protein",
  proteins: "protein",
  bitcoin: "bitcoin",
  crypto: "bitcoin",
  higgs: "higgs",
  velib: "velib",
  bike: "velib",
  accessibility: "accessibilite",
  dyslexia: "accessibilite",
  contrast: "accessibilite",
  language: "langue",
  sign: "langue",
  // Arabic cross-mapping
  هاتف: "mobile",
  هواتف: "mobile",
  ذكي: "mobile",
  مخترعين: "insolite",
  صدفة: "hasard",
  سحابة: "cloud",
  ذكاء: "ia",
  اصطناعي: "ia",
  لقاح: "arn",
  صحة: "sante",
  طب: "crispr",
  كريسبر: "crispr",
  مناخ: "climat",
  طاقة: "energie",
  شمسية: "solaire",
  مدن: "villes",
  اسفنجية: "eponges",
  فولاذ: "acier",
  اندماج: "fusion",
  روبوت: "robotique",
  روبوتات: "robotique",
  فضاء: "lunaire",
  قمر: "lunaire",
  تلسكوب: "webb",
  ويب: "webb",
  وصول: "accessibilite",
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, " ")
    .split(" ")
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
    .map((w) => SYNONYMS[w] || w)
    .map((w) => (w.length > 3 && /^[a-z]+$/.test(w) && w.endsWith("s") ? w.slice(0, -1) : w));
}

function eraTag(era: "real" | "imagined", lang: MuseumLanguage): string {
  if (lang === "fr") return era === "real" ? "[RÉEL]" : "[IMAGINÉ 2046]";
  if (lang === "ar") return era === "real" ? "[حقيقي]" : "[متخيّل 2046]";
  return era === "real" ? "[REAL]" : "[IMAGINED 2046]";
}

function getWorkEra(workIndex: number): "real" | "imagined" {
  return workIndex < 6 ? "real" : "imagined";
}

function formatWorkAnswer(
  work: MuseumWork,
  workIndex: number,
  level: AgentLevel,
  lang: MuseumLanguage,
  isFollowUp: boolean,
): string {
  const tag = eraTag(getWorkEra(workIndex), lang);
  const roomNum = Math.floor(workIndex / 3) + 1;

  if (level === "kid") {
    const simple = work.simpleDescription || work.description;
    if (lang === "fr") {
      return `${tag} ${work.title} (${work.year} · Salle ${roomNum})\n${simple}${isFollowUp && work.idea ? `\n\nAstuce : ${work.idea}` : ""}`;
    }
    if (lang === "ar") {
      return `${tag} ${work.title} (${work.year} · القاعة ${roomNum})\n${simple}${isFollowUp && work.idea ? `\n\nفكرة: ${work.idea}` : ""}`;
    }
    return `${tag} ${work.title} (${work.year} · Hall ${roomNum})\n${simple}${isFollowUp && work.idea ? `\n\nFun detail: ${work.idea}` : ""}`;
  }

  if (level === "expert") {
    const parts = [`${tag} ${work.title} (${work.year} · ${work.discipline})`];
    if (work.brief) parts.push(work.brief);
    else parts.push(work.description);
    if (work.idea) parts.push(work.idea);
    if (work.result) parts.push(work.result);
    if (work.materials) parts.push(`${work.materials}`);
    return parts.join("\n\n");
  }

  // Beginner
  const parts = [`${tag} ${work.title} (${work.year})`];
  parts.push(work.description);
  if (isFollowUp) {
    if (work.result) parts.push(work.result);
    else if (work.simpleDescription) parts.push(work.simpleDescription);
  }
  return parts.join("\n\n");
}

function formatMilestoneAnswer(
  m: RawMilestone,
  level: AgentLevel,
  lang: MuseumLanguage,
): string {
  const tag = eraTag(m.era, lang);
  if (level === "kid") {
    const expl =
      lang === "fr" && m.simpleExplanationFr
        ? m.simpleExplanationFr
        : m.simpleExplanation;
    return `${tag} ${m.title} (${m.year})\n${expl}`;
  }
  if (level === "expert") {
    return [
      `${tag} ${m.title} (${m.year})`,
      m.summary,
      m.impact || "",
      m.contributors?.length ? `— ${m.contributors.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  return `${tag} ${m.title} (${m.year})\n${m.summary}`;
}

export function askStaticMuseumAgent({
  message,
  language,
  level,
  works,
  epochs,
  activeWork,
  activeRoom,
  isLiteView,
  lastWorkIndex,
  lastRoomIndex,
}: {
  message: string;
  language: MuseumLanguage;
  level: AgentLevel;
  works: MuseumWork[];
  epochs: Array<{ id: string; range: string; title: string; subtitle: string }>;
  activeWork: number;
  activeRoom: number;
  isLiteView: boolean;
  lastWorkIndex?: number;
  lastRoomIndex?: number;
}): AgentReply {
  const clean = message.trim();
  const norm = clean
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const roomLabel = (i: number) =>
    language === "fr"
      ? `Salle ${i + 1} (${epochs[i]?.range ?? ""})`
      : language === "ar"
        ? `القاعة ${i + 1} (${epochs[i]?.range ?? ""})`
        : `Hall ${i + 1} (${epochs[i]?.range ?? ""})`;

  // 1. Secret / Anomaly / Mystery curiosity query (playful hint, no spoiler!)
  if (
    /\b(secret|hidden|easter|anomaly|anomali|cache|cachee|mystere|salon noir|black gallery|2046-?b|coffre|unlisted|non classe)\b/i.test(
      norm,
    ) ||
    /سري|مخفي|لغز|غامض/.test(clean)
  ) {
    const answer =
      language === "fr"
        ? "Chut… les inventaires officiels comptent 12 œuvres. Pourtant, certains visiteurs attentifs remarquent un discret pilier de pierre dans le coin droit de la Salle IV (2046), un point doré sur le plan, ou une 13e ligne raturée dans la Collection…"
        : language === "ar"
          ? "همساً… السجلات الرسمية تضم 12 عملاً فقط. لكن الزائر دقيق الملاحظة قد يلمح عموداً حجرياً خفياً في زاوية القاعة الرابعة، أو نقطة ذهبية على الخريطة، أو سطراً ثالث عشر محجوباً في قائمة المجموعات…"
          : "Officially the museum holds 12 catalogued works. Yet perceptive visitors sometimes notice an understated stone pillar in the right corner of Hall IV, a faintly pulsing pin on the floorplan, or a redacted 13th record inside Collection…";
    return {
      answer,
      actions: [
        { type: "go-room", roomIndex: 3, label: roomLabel(3) },
        {
          type: "open-section",
          section: "collection",
          label:
            language === "fr"
              ? "Inspecter la Collection"
              : language === "ar"
                ? "تفحص المجموعات"
                : "Inspect Collection",
        },
      ],
      sources: [],
    };
  }

  // 2. App Controls & Features (Free-Walk Game Mode, Tour, Accessibility, 2D/3D, Audio, Contribute, About)
  if (
    /\b(free[- ]?walk|free[- ]?roam|game mode|mode jeu|marcher librement|arrow keys|fleches|wasd|zqsd|walk around)\b/i.test(
      norm,
    ) ||
    /تجول حر|وضع اللعب|مشي حر|أسهم/.test(clean)
  ) {
    return {
      answer:
        language === "fr"
          ? "En Mode Jeu (Exploration libre), déplacez-vous librement partout dans les 4 salles avec ↑↓←→ ou ZQSD/WASD (Shift pour courir) et glissez la souris pour regarder à 360° !"
          : language === "ar"
            ? "في وضع التجول الحر (اللعب)، تحرك بحرية في جميع القاعات الأربع باستخدام الأسهم أو WASD (مع Shift للجري) واسحب الشاشة للالتفات بزاوية 360°!"
            : "In Free-Walk / Game Mode you roam anywhere inside all 4 halls with full wall-sliding physics using Arrow Keys or WASD/ZQSD (Shift to sprint) and drag to look 360°!",
      actions: [
        {
          type: "toggle-freewalk",
          enabled: true,
          label:
            language === "fr"
              ? "Activer Mode Jeu"
              : language === "ar"
                ? "بدء التجول الحر"
                : "Enter Free-Walk Mode",
        },
      ],
      sources: [],
    };
  }

  if (
    /\b(guided tour|auto[- ]?tour|visite guidee|demarrer la visite|start tour|automatic tour|parcours auto)\b/i.test(
      norm,
    ) ||
    /جولة تلقائية|جولة موجهة/.test(clean)
  ) {
    return {
      answer:
        language === "fr"
          ? "La visite guidée automatique vous conduit à travers les 4 salles et ouvre l'audio et la fiche de chaque œuvre pas à pas."
          : language === "ar"
            ? "الجولة التلقائية تأخذك عبر القاعات الأربع وتفتح شرح كل عمل وصوته تلقائياً."
            : "The automated Guided Tour glides through all 4 decade halls and opens each exhibit card with narration along the way.",
      actions: [
        {
          type: "start-tour",
          label:
            language === "fr"
              ? "Lancer la visite guidée"
              : language === "ar"
                ? "بدء الجولة التلقائية"
                : "Start Guided Tour",
        },
      ],
      sources: [],
    };
  }

  if (
    /\b(accessib|contraste|contrast|dyslex|font|taille|handicap|langue|languages|arabic|french|english|lecteur|ecran)\b/i.test(
      norm,
    ) ||
    /إمكانية الوصول|تباين|خط|لغة|لغات/.test(clean)
  ) {
    return {
      answer:
        language === "fr"
          ? "Le musée propose le Français, l'Anglais et l'Arabe (RTL), un contraste élevé AAA, 3 tailles de texte, l'espacement dyslexie, un langage simplifié, le mode Éco 2D et des sous-titres synchronisés."
          : language === "ar"
            ? "يدعم المتحف العربية والفرنسية والإنجليزية، مع تباين عالٍ AAA، وتكبير النص، وتباعد عسر القراءة، واللغة المبسطة، والوضع الاقتصادي 2D والترجمة الفورية."
            : "You can switch between French, English, and Arabic (RTL), enable AAA high contrast, resize text, add dyslexia spacing, simplify descriptions, switch to 2D Eco mode, or toggle synchronized captions.",
      actions: [
        {
          type: "open-section",
          section: "accessibility",
          label:
            language === "fr"
              ? "Ouvrir Accessibilité & Langues"
              : language === "ar"
                ? "فتح إمكانية الوصول واللغات"
                : "Open Accessibility & Languages",
        },
      ],
      sources: [],
    };
  }

  if (
    /\b(2d|eco|low bandwidth|bas debit|lag|slow|vue 3d|3d mode|switch to 3d|lite mode)\b/i.test(
      norm,
    ) ||
    /الوضع الاقتصادي|ثنائي الأبعاد|ثلاثي الأبعاد/.test(clean)
  ) {
    return {
      answer:
        language === "fr"
          ? isLiteView
            ? "Vous êtes en Mode Éco 2D (ultra léger). Vous pouvez basculer vers la galerie WebGL 3D à tout moment."
            : "Le Mode Éco 2D affiche toutes les salles sous forme de cartes rapides et sobres, idéal pour les connexions limitées ou lecteurs d'écran."
          : language === "ar"
            ? isLiteView
              ? "أنت حالياً في الوضع الاقتصادي 2D السريع، ويمكنك العودة للعرض ثلاثي الأبعاد في أي وقت."
              : "يوفر الوضع الاقتصادي 2D عرضاً خفيفاً وسريعاً لجميع القاعات."
            : isLiteView
              ? "You are currently using 2D Eco mode for instant browsing. You can switch back to the 3D gallery anytime."
              : "2D Eco mode renders all four epochs cleanly with minimal battery and zero WebGL load.",
      actions: [
        {
          type: "toggle-lite",
          lite: !isLiteView,
          label: isLiteView
            ? language === "fr"
              ? "Passer en Vue 3D"
              : language === "ar"
                ? "الانتقال للعرض 3D"
                : "Switch to 3D View"
            : language === "fr"
              ? "Activer le Mode Éco 2D"
              : language === "ar"
                ? "تفعيل الوضع الاقتصادي 2D"
                : "Switch to 2D Eco",
        },
      ],
      sources: [],
    };
  }

  if (
    /\b(contrib|suggest|proposer|trouvaille|contact|ephemeral|ephemere|quirky|invent)\b/i.test(
      norm,
    ) &&
    !/\b(lepine|concours|work|oeuvre)\b/i.test(norm)
  ) {
    return {
      answer:
        language === "fr"
          ? "La vitrine « Collection Éphémère & Insolite » permet à chaque visiteur de proposer une trouvaille ou invention curieuse directement dans le musée."
          : language === "ar"
            ? "يمكنك اقتراح ابتكار أو فكرة طريفة لعرضها في قسم المختارات المؤقتة للمتحف."
            : "In our Collection & Contribute sections, visitors can propose their own curious inventions or ideas for 2046.",
      actions: [
        {
          type: "open-section",
          section: "collection",
          label:
            language === "fr"
              ? "Voir la Collection"
              : language === "ar"
                ? "عرض المجموعة"
                : "Open Collection",
        },
        {
          type: "open-section",
          section: "contact",
          label:
            language === "fr"
              ? "Proposer une trouvaille"
              : language === "ar"
                ? "اقترح ابتكاراً"
                : "Contribute an idea",
        },
      ],
      sources: [],
    };
  }

  if (/\b(music|sound|audio|ambiance|ecouter|listen|son)\b/i.test(norm) || /صوت|موسيقى|استماع/.test(clean)) {
    return {
      answer:
        language === "fr"
          ? "Le musée inclut une ambiance sonore douce (qui s'atténue automatiquement quand la voix du guide parle) et des narrations audio pour chaque œuvre en FR, EN et AR."
          : language === "ar"
            ? "يضم المتحف موسيقى خلفية هادئة مع دليل صوتي لكل معروض باللغات الثلاث."
            : "The museum features an ambient soundscape (automatically ducked during speech) plus studio voice narration for every exhibit.",
      actions: [
        {
          type: "toggle-audio",
          label:
            language === "fr"
              ? "Activer / Couper l'ambiance"
              : language === "ar"
                ? "تبديل الصوت المحيطي"
                : "Toggle Ambient Audio",
        },
      ],
      sources: [],
    };
  }

  // 3. "Where am I / What am I looking at?"
  if (
    /\b(this work|this exhibit|what is this|looking at|current|where am i|cette oeuvre|cette salle|ici|actuel|ou suis[- ]je)\b/i.test(
      norm,
    ) ||
    /هذا العمل|هذه اللوحة|أين أنا|هنا/.test(clean)
  ) {
    if (activeWork >= 0 && works[activeWork]) {
      const w = works[activeWork];
      return {
        answer: formatWorkAnswer(w, activeWork, level, language, false),
        actions: [
          {
            type: "go-work",
            workIndex: activeWork,
            label: w.title,
          },
        ],
        sources: [{ id: w.id, title: w.title, era: getWorkEra(activeWork) }],
        matchedWorkIndex: activeWork,
      };
    }
    const rIdx = Math.max(0, Math.min(3, activeRoom));
    const ep = epochs[rIdx];
    const startIdx = rIdx * 3;
    return {
      answer:
        language === "fr"
          ? `Vous êtes actuellement dans ${roomLabel(rIdx)} : ${ep?.title ?? ""}. Elle rassemble 3 œuvres majeures : ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join(", ")}.`
          : language === "ar"
            ? `أنت الآن في ${roomLabel(rIdx)}: ${ep?.title ?? ""}. تضم هذه القاعة 3 أعمال رئيسية: ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join("، ")}.`
            : `You are currently exploring ${roomLabel(rIdx)}: ${ep?.title ?? ""}. This hall features 3 works: ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join(", ")}.`,
      actions: works.slice(startIdx, startIdx + 3).map((w, i) => ({
        type: "go-work",
        workIndex: startIdx + i,
        label: w.title,
      })),
      sources: [],
      matchedRoomIndex: rIdx,
    };
  }

  // 4. Follow-up ("tell me more", "why", "impact", "dis-m'en plus")
  if (
    /\b(tell me more|more info|more detail|elaborate|why|how does it work|plus de detail|dis[- ]m'?en plus|en savoir plus|approfondir)\b/i.test(
      norm,
    ) &&
    lastWorkIndex !== undefined &&
    works[lastWorkIndex]
  ) {
    const w = works[lastWorkIndex];
    return {
      answer: formatWorkAnswer(w, lastWorkIndex, "expert", language, true),
      actions: [{ type: "go-work", workIndex: lastWorkIndex, label: w.title }],
      sources: [{ id: w.id, title: w.title, era: getWorkEra(lastWorkIndex) }],
      matchedWorkIndex: lastWorkIndex,
    };
  }

  // 5. Explicit Room / Decade queries (Salle 1..4 / 2006..2046)
  const roomMatch = /\b(salle|hall|room|decennie|decade|epoch)\s*(1|2|3|4|i|ii|iii|iv)\b/i.exec(norm);
  if (roomMatch) {
    const rawNum = roomMatch[2].toLowerCase();
    const map: Record<string, number> = { "1": 0, i: 0, "2": 1, ii: 1, "3": 2, iii: 2, "4": 3, iv: 3 };
    const rIdx = map[rawNum] ?? 0;
    const ep = epochs[rIdx];
    const startIdx = rIdx * 3;
    const era = rIdx < 2 ? "real" : "imagined";
    return {
      answer:
        language === "fr"
          ? `${eraTag(era, language)} ${roomLabel(rIdx)} — ${ep?.title ?? ""}\n${ep?.subtitle ?? ""}\n\nŒuvres exposées : ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join(" · ")}.`
          : language === "ar"
            ? `${eraTag(era, language)} ${roomLabel(rIdx)} — ${ep?.title ?? ""}\n${ep?.subtitle ?? ""}\n\nالأعمال المعروضة: ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join(" · ")}.`
            : `${eraTag(era, language)} ${roomLabel(rIdx)} — ${ep?.title ?? ""}\n${ep?.subtitle ?? ""}\n\nExhibits in this hall: ${works.slice(startIdx, startIdx + 3).map((w) => w.title).join(" · ")}.`,
      actions: [
        { type: "go-room", roomIndex: rIdx, label: roomLabel(rIdx) },
        ...works.slice(startIdx, startIdx + 3).map((w, i) => ({
          type: "go-work" as const,
          workIndex: startIdx + i,
          label: w.title,
        })),
      ],
      sources: [],
      matchedRoomIndex: rIdx,
    };
  }

  // 6. Greeting / General overview / "Where to start"
  const isOverview =
    /^(hi|hello|hey|bonjour|bonsoir|salut|coucou|مرحبا|السلام|اهلا)\b/i.test(norm) ||
    /\b(where should i start|where to start|start my|overview|what is this|all rooms|all exhibits|ou commencer|par ou commencer|presente|commencer|قاعات|أبدأ|جولة)\b/i.test(
      norm,
    );

  if (isOverview) {
    const answer =
      language === "fr"
        ? "Le Musée des Possibles (2006–2046) est organisé en 4 salles chronologiques et 12 œuvres :\n" +
          `• ${roomLabel(0)} [RÉEL] : Smartphones, Concours Lépine & découvertes par hasard.\n` +
          `• ${roomLabel(1)} [RÉEL] : Cloud, Transformers, ARN messager, AlphaFold & James-Webb.\n` +
          `• ${roomLabel(2)} [IMAGINÉ 2046] : Solaire massif, villes-éponges & acier vert.\n` +
          `• ${roomLabel(3)} [IMAGINÉ 2046] : Robotique frugale, CRISPR & observatoires lunaires.\n\n` +
          "Choisissez une salle ou lancez directement la visite guidée :"
        : language === "ar"
          ? "ينقسم متحف الممكنات (2006–2046) إلى 4 قاعات زمنية و12 عملاً:\n" +
            `• ${roomLabel(0)} [حقيقي]: الهواتف الذكية وابتكارات الصدفة.\n` +
            `• ${roomLabel(1)} [حقيقي]: السحابة والذكاء الاصطناعي ولقاحات mRNA وتلسكوب جيمس ويب.\n` +
            `• ${roomLabel(2)} [متخيّل 2046]: الطاقة الشمسية والمدن الإسفنجية.\n` +
            `• ${roomLabel(3)} [متخيّل 2046]: الروبوتات المقتصدة وطب كريسبر ومراصد القمر.\n\n` +
            "اختر قاعة للانتقال إليها أو ابدأ الجولة التلقائية:"
          : "Musée des Possibles (2006–2046) spans 4 chronological halls and 12 curated works:\n" +
            `• ${roomLabel(0)} [REAL]: Smartphones, playful Lépine inventions & serendipity.\n` +
            `• ${roomLabel(1)} [REAL]: Cloud, Transformers, mRNA, AlphaFold & James Webb.\n` +
            `• ${roomLabel(2)} [IMAGINED 2046]: Mass solar, sponge cities & green steel.\n` +
            `• ${roomLabel(3)} [IMAGINED 2046]: Frugal robotics, CRISPR & lunar observatories.\n\n` +
            "Pick any hall below to teleport there or launch the Guided Tour:";

    return {
      answer,
      actions: [
        { type: "go-room", roomIndex: 0, label: roomLabel(0) },
        { type: "go-room", roomIndex: 1, label: roomLabel(1) },
        { type: "go-room", roomIndex: 2, label: roomLabel(2) },
        { type: "go-room", roomIndex: 3, label: roomLabel(3) },
        {
          type: "start-tour",
          label:
            language === "fr"
              ? "Visite guidée"
              : language === "ar"
                ? "جولة تلقائية"
                : "Guided Tour",
        },
      ],
      sources: [],
    };
  }

  // 7. Semantic Keyword Search over our 12 live works + 24 historical/future milestones
  const qWords = tokenize(clean);

  // Also inject work-specific search aliases so FR/EN/AR queries find the right work effortlessly
  const workSearchHints = [
    "mobile iphone tactile blackberry smartphones 2006 2016",
    "insolite lepine invention curieux reveil olfactif bouteille",
    "hasard serendipite science penicilline micro ondes post it",
    "cloud transformers ia attention alphago 2016 2019",
    "arn mrna alphafold james webb telescope espace space sante",
    "ia generative web inclusif accessibilite eaa gpt",
    "solaire sodium ion energie micro reseaux 2026 2029",
    "jumeaux climatiques villes eponges climat inondations pluie",
    "acier vert bois terre fusion industrie hydrogene",
    "robotique frugale regeneration bioacoustique ocean foret",
    "crispr medecine sante langue signes interfaces sans barrieres",
    "observatoires lunaires lune espace sobriete 2046",
  ];

  const scoredWorks = works
    .map((w, idx) => {
      const hay = tokenize(
        `${w.title} ${w.discipline} ${w.year} ${w.description} ${w.simpleDescription ?? ""} ${w.brief ?? ""} ${w.idea ?? ""} ${w.result ?? ""} ${workSearchHints[idx] ?? ""}`,
      );
      const set = new Set(hay);
      const titleSet = new Set(tokenize(w.title));
      let score = 0;
      for (const q of qWords) {
        if (titleSet.has(q)) score += 4;
        else if (set.has(q)) score += 2;
        else if (q.length >= 4 && hay.some((t) => t.startsWith(q) || q.startsWith(t))) score += 1;
      }
      return { work: w, idx, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const scoredMilestones = MILESTONES.map((m) => {
    const hay = tokenize(
      `${m.title} ${m.theme} ${m.year} ${m.summary} ${m.simpleExplanation} ${m.simpleExplanationFr ?? ""} ${m.impact ?? ""} ${(m.contributors ?? []).join(" ")}`,
    );
    const set = new Set(hay);
    const titleSet = new Set(tokenize(m.title));
    let score = 0;
    for (const q of qWords) {
      if (titleSet.has(q)) score += 4;
      else if (set.has(q)) score += 2;
      else if (q.length >= 4 && hay.some((t) => t.startsWith(q) || q.startsWith(t))) score += 1;
    }
    return { m, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scoredWorks.length > 0) {
    const top = scoredWorks[0];
    const secondary = scoredWorks[1];
    const extraMilestone =
      scoredMilestones[0] && scoredMilestones[0].score >= 3
        ? `\n\n• ${formatMilestoneAnswer(scoredMilestones[0].m, level, language)}`
        : "";

    return {
      answer:
        formatWorkAnswer(top.work, top.idx, level, language, false) +
        extraMilestone,
      actions: [
        { type: "go-work", workIndex: top.idx, label: top.work.title },
        ...(secondary
          ? [{ type: "go-work" as const, workIndex: secondary.idx, label: secondary.work.title }]
          : []),
      ],
      sources: [
        {
          id: top.work.id,
          title: top.work.title,
          era: getWorkEra(top.idx),
        },
        ...(scoredMilestones[0]
          ? [
              {
                id: scoredMilestones[0].m.id,
                title: scoredMilestones[0].m.title,
                era: scoredMilestones[0].m.era,
              },
            ]
          : []),
      ],
      matchedWorkIndex: top.idx,
    };
  }

  if (scoredMilestones.length > 0) {
    const topM = scoredMilestones[0].m;
    const roomMap: Record<string, number> = {
      computing: 0,
      society: 0,
      health: 1,
      space: 1,
      climate: 2,
    };
    const rIdx = roomMap[topM.exhibitionId ?? ""] ?? (topM.era === "real" ? 1 : 2);
    return {
      answer: formatMilestoneAnswer(topM, level, language),
      actions: [{ type: "go-room", roomIndex: rIdx, label: roomLabel(rIdx) }],
      sources: [{ id: topM.id, title: topM.title, era: topM.era }],
      matchedRoomIndex: rIdx,
    };
  }

  // 8. Graceful curator fallback (never a dead end!)
  const suggestedRoom = lastRoomIndex !== undefined && lastRoomIndex >= 0 ? lastRoomIndex : 0;
  return {
    answer:
      language === "fr"
        ? "Je veille exclusivement sur les archives du Musée des Possibles (2006–2046) : smartphones, Concours Lépine, Transformers, James-Webb, villes-éponges, acier vert, CRISPR, robotique ou bases lunaires.\n\nPar quelle salle souhaitez-vous commencer ?"
        : language === "ar"
          ? "أنا مختص بمحتوى متحف الممكنات (2006–2046) فقط: الهواتف الذكية، الذكاء الاصطناعي، جيمس ويب، المدن الإسفنجية، طب كريسبر ومراصد القمر.\n\nأي قاعة تود زيارتها؟"
          : "I focus specifically on Musée des Possibles (2006–2046): smartphones, Lépine inventions, Transformers, James Webb, sponge cities, green steel, CRISPR, robotics, or lunar observatories.\n\nWhich hall would you like to jump into?",
    actions: [
      { type: "go-room", roomIndex: 0, label: roomLabel(0) },
      { type: "go-room", roomIndex: 1, label: roomLabel(1) },
      { type: "go-room", roomIndex: 2, label: roomLabel(2) },
      { type: "go-room", roomIndex: 3, label: roomLabel(3) },
      ...(suggestedRoom >= 0
        ? [
            {
              type: "open-section" as const,
              section: "collection" as const,
              label:
                language === "fr"
                  ? "Toute la Collection"
                  : language === "ar"
                    ? "كل المجموعة"
                    : "Full Collection",
            },
          ]
        : []),
    ],
    sources: [],
  };
}
