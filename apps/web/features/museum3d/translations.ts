import type {
  Museum3DConfig,
  MuseumLanguage,
  MuseumWork,
} from "./types";

export interface A11yUiStrings {
  skipToContent: string;
  a11yButton: string;
  a11yTitle: string;
  a11yIntro: string;
  presetsTitle: string;
  presetVisual: string;
  presetSimple: string;
  presetMotor: string;
  presetEco: string;
  languageLabel: string;
  fontSizeLabel: string;
  fontSizes: { normal: string; large: string; xlarge: string };
  highContrast: string;
  highContrastDesc: string;
  simpleLanguage: string;
  simpleLanguageDesc: string;
  captions: string;
  captionsDesc: string;
  dyslexiaSpacing: string;
  dyslexiaSpacingDesc: string;
  reducedMotion: string;
  reducedMotionDesc: string;
  liteMode: string;
  liteModeDesc: string;
  resetPrefs: string;
  listen: string;
  stopListening: string;
  autoTourStart: string;
  autoTourStop: string;
  openRoom: string;
  prevRoom: string;
  nextRoom: string;
  roomAnnounce: (index: number, total: number, title: string, year: string) => string;
  simpleModeBanner: string;
  glossaryHeading: string;
  captionPrefix: string;
  liteModeBanner: string;
  switchTo3D: string;
  switchTo2D: string;
  epochsNavLabel: string;
  passDoorLabel: string;
  doorToLabel: (range: string) => string;
  autoRead: string;
  autoReadDesc: string;
  ambientSoundOn: string;
  ambientSoundOff: string;
  roomEnteredLabel: (range: string, title: string) => string;
  shortcutsButton: string;
  shortcutsTitle: string;
  shortcutsItems: Array<{ keys: string; action: string }>;
  contributionsHeading: string;
  contributionsEmpty: string;
  hideBars: string;
  showBars: string;
  loadingLabel: string;
  loadingStages: [string, string, string];
  ephemeralHeading: string;
  ephemeralBadge: string;
  ephemeralIntro: string;
  ephemeralCta: string;
  ephemeralItems: Array<{ title: string; tag: string; summary: string }>;
  secretWingBadge: string;
  secretWingTitle: string;
  secretWingSummary: string;
  secretWingCta: string;
  secretWingStageLabels: [string, string, string, string];
  secretWingStatusLabel: string;
  secretWingEnteredToast: string;
  copilotButton: string;
  freeWalkStart: string;
  freeWalkStop: string;
  freeWalkHint: string;
}

export const a11yStrings: Record<MuseumLanguage, A11yUiStrings> = {
  fr: {
    skipToContent: "Aller directement au contenu du musée",
    a11yButton: "Accessibilité",
    a11yTitle: "Accessibilité & Langues",
    a11yIntro:
      "Un musée pensé pour toutes et tous. Adaptez l'affichage, la voix, le rythme et la langue selon vos besoins.",
    presetsTitle: "Profils rapides en un clic",
    presetVisual: "Confort visuel",
    presetSimple: "Facile à lire",
    presetMotor: "Navigation assistée",
    presetEco: "Bas débit / Éco",
    languageLabel: "Langue du musée",
    fontSizeLabel: "Taille du texte",
    fontSizes: { normal: "Normal", large: "Grand +20%", xlarge: "Très grand +40%" },
    highContrast: "Contraste élevé (AAA)",
    highContrastDesc: "Fond sombre pur, texte blanc net et bordures dorées à fort contraste.",
    simpleLanguage: "Langage simplifié (sans jargon)",
    simpleLanguageDesc: "Explications courtes et accessibles aux enfants, seniors et non-techniciens.",
    captions: "Sous-titres synchronisés",
    captionsDesc: "Affiche en direct les phrases lues par l'audioguide.",
    dyslexiaSpacing: "Confort de lecture (dyslexie)",
    dyslexiaSpacingDesc: "Interlignage élargi et espacement accru entre les lettres.",
    reducedMotion: "Réduire les animations",
    reducedMotionDesc: "Désactive les transitions rapides et les mouvements de caméra.",
    liteMode: "Vue 2D Éco / Connexion limitée",
    liteModeDesc: "Remplace la vue 3D par une galerie légère instantanée et économe en batterie.",
    resetPrefs: "Réinitialiser les réglages",
    listen: "Écouter",
    stopListening: "Arrêter l'audio",
    autoTourStart: "Visite guidée",
    autoTourStop: "Pause visite",
    openRoom: "Ouvrir la fiche",
    prevRoom: "Salle précédente",
    nextRoom: "Salle suivante",
    roomAnnounce: (index, total, title, year) =>
      `Salle ${index + 1} sur ${total} : ${title}, ${year}.`,
    simpleModeBanner: "Mode Facile à lire activé — explications sans jargon technique",
    glossaryHeading: "Mots-clés expliqués simplement",
    captionPrefix: "Audioguide",
    liteModeBanner: "Mode Éco 2D actif — navigation légère, clavier et lecteur d'écran optimisés.",
    switchTo3D: "Passer en vue 3D",
    switchTo2D: "Vue 2D accessible",
    epochsNavLabel: "Portes des époques (2006 — 2046)",
    passDoorLabel: "Passer la porte",
    doorToLabel: (range) => `Ouvrir la porte vers ${range}`,
    autoRead: "Audioguide continu",
    autoReadDesc: "Lit automatiquement la fiche à voix haute en entrant devant chaque œuvre.",
    ambientSoundOn: "Ambiance sonore : activée",
    ambientSoundOff: "Ambiance",
    roomEnteredLabel: (range, title) => `${range} · ${title}`,
    shortcutsButton: "Raccourcis (?)",
    shortcutsTitle: "Raccourcis clavier",
    shortcutsItems: [
      { keys: "1 / 2 / 3 / 4", action: "Aller directement à l'époque I, II, III ou IV" },
      { keys: "← / →", action: "Passer à l'œuvre précédente ou suivante" },
      { keys: "W / S ou ↑ / ↓", action: "Avancer ou reculer dans le musée" },
      { keys: "A / D", action: "Tourner le regard à gauche ou à droite" },
      { keys: "M", action: "Activer / couper l'ambiance sonore" },
      { keys: "H", action: "Masquer / afficher les barres de l'interface" },
      { keys: "Alt + A", action: "Ouvrir / fermer l'Accessibilité" },
      { keys: "? / Échap", action: "Aide clavier / fermer le panneau" },
    ],
    contributionsHeading: "Souvenirs déjà déposés",
    contributionsEmpty: "Aucune proposition locale pour l'instant — soyez le premier à imaginer 2046.",
    hideBars: "Masquer les barres",
    showBars: "Afficher les barres",
    loadingLabel: "Chargement du musée",
    loadingStages: [
      "Préparation des quatre salles…",
      "Chargement des œuvres & textures…",
      "Ouverture des portes…",
    ],
    ephemeralHeading: "Collection Éphémère & Insolite",
    ephemeralBadge: "Éphémère",
    ephemeralIntro:
      "Objets curieux, trouvailles du moment et idées proposées par les visiteurs : une vitrine vivante qui change au fil des contributions.",
    ephemeralCta: "Proposer une trouvaille",
    ephemeralItems: [
      {
        title: "Le Réveil Olfactif aux Agrumes",
        tag: "Concours Lépine · Objet curieux",
        summary:
          "Plutôt qu'une sonnerie stridente, une capsule diffuse un parfum de café ou d'orange pour réveiller en douceur — preuve que l'invention peut être poétique.",
      },
      {
        title: "Bouteille-Lampe Solaire de Nuit",
        tag: "Invention frugale · Collectif",
        summary:
          "Un litre d'eau purifiée encastré dans un toit diffuse la lumière du jour sans électricité, puis une minuscule batterie solaire éclaire le foyer le soir.",
      },
    ],
    secretWingBadge: "Archive 2046-B",
    secretWingTitle: "13 · Dossier [Non classé]",
    secretWingSummary: "███ · Réserve 2046-B",
    secretWingCta: "Inspecter l'anomalie 2046-B",
    secretWingStageLabels: ["2046?", "◇ I/3", "◇ II/3", "◆ III/3"],
    secretWingStatusLabel: "2046?",
    secretWingEnteredToast: "Ouverture du Salon Noir · Réserve 2046-B…",
    copilotButton: "Guide IA",
    freeWalkStart: "Mode Jeu",
    freeWalkStop: "Quitter Jeu",
    freeWalkHint: "↑↓←→ / ZQSD · Shift courir · Glisser pour pivoter",
  },
  en: {
    skipToContent: "Skip to museum content",
    a11yButton: "Accessibility",
    a11yTitle: "Accessibility & Languages",
    a11yIntro:
      "A museum open to everyone. Adjust text size, contrast, audio guide, plain language, and bandwidth mode.",
    presetsTitle: "One-click presets",
    presetVisual: "Visual comfort",
    presetSimple: "Easy to read",
    presetMotor: "Assisted tour",
    presetEco: "Low bandwidth",
    languageLabel: "Museum language",
    fontSizeLabel: "Text size",
    fontSizes: { normal: "Default", large: "Large +20%", xlarge: "Extra large +40%" },
    highContrast: "High contrast (AAA)",
    highContrastDesc: "Pure dark background, crisp white text, and high-visibility gold borders.",
    simpleLanguage: "Plain language (no jargon)",
    simpleLanguageDesc: "Clear, friendly explanations for children, elders, and non-specialists.",
    captions: "Live captions / subtitles",
    captionsDesc: "Displays synchronized text whenever the audio guide is speaking.",
    dyslexiaSpacing: "Reading comfort (dyslexia)",
    dyslexiaSpacingDesc: "Wider line height and letter spacing for easier reading.",
    reducedMotion: "Reduce motion",
    reducedMotionDesc: "Disables camera transitions and sliding animations.",
    liteMode: "2D Eco Mode / Low connection",
    liteModeDesc: "Replaces the 3D gallery with a fast, low-data, battery-friendly view.",
    resetPrefs: "Reset settings",
    listen: "Listen",
    stopListening: "Stop audio",
    autoTourStart: "Guided tour",
    autoTourStop: "Pause tour",
    openRoom: "Open story",
    prevRoom: "Previous room",
    nextRoom: "Next room",
    roomAnnounce: (index, total, title, year) =>
      `Room ${index + 1} of ${total}: ${title}, ${year}.`,
    simpleModeBanner: "Plain-language mode active — jargon-free explanations",
    glossaryHeading: "Key terms in plain words",
    captionPrefix: "Audio guide",
    liteModeBanner: "2D Eco Mode active — lightweight, keyboard and screen-reader friendly.",
    switchTo3D: "Switch to 3D view",
    switchTo2D: "Accessible 2D view",
    epochsNavLabel: "Time Epoch Doors (2006 — 2046)",
    passDoorLabel: "Open door",
    doorToLabel: (range) => `Open door to ${range}`,
    autoRead: "Continuous audio guide",
    autoReadDesc: "Automatically narrates each exhibit when you arrive in front of it.",
    ambientSoundOn: "Soundscape: On",
    ambientSoundOff: "Soundscape",
    roomEnteredLabel: (range, title) => `${range} · ${title}`,
    shortcutsButton: "Shortcuts (?)",
    shortcutsTitle: "Keyboard shortcuts",
    shortcutsItems: [
      { keys: "1 / 2 / 3 / 4", action: "Jump directly to Epoch Room I, II, III, or IV" },
      { keys: "← / →", action: "Step to previous or next exhibit" },
      { keys: "W / S or ↑ / ↓", action: "Walk forward or backward" },
      { keys: "A / D", action: "Turn view left or right" },
      { keys: "M", action: "Toggle ambient soundscape" },
      { keys: "H", action: "Hide / show interface bars" },
      { keys: "Alt + A", action: "Open / close Accessibility settings" },
      { keys: "? / Esc", action: "Keyboard help / close panel" },
    ],
    contributionsHeading: "Visitor memories saved here",
    contributionsEmpty: "No local contributions yet — be the first to imagine 2046.",
    hideBars: "Hide bars",
    showBars: "Show bars",
    loadingLabel: "Loading museum",
    loadingStages: [
      "Preparing all four epoch rooms…",
      "Loading exhibits & textures…",
      "Opening the museum doors…",
    ],
    ephemeralHeading: "Ephemeral & Quirky Spotlight",
    ephemeralBadge: "Ephemeral",
    ephemeralIntro:
      "Curious inventions, seasonal highlights, and visitor-submitted discoveries in a rotating showcase.",
    ephemeralCta: "Suggest a curiosity",
    ephemeralItems: [
      {
        title: "The Citrus Scent Alarm Clock",
        tag: "Invention Fair · Curious object",
        summary:
          "Instead of a harsh buzzer, a warm mist diffuses roasted coffee or orange blossom to wake sleepers gently — proof that engineering can be poetic.",
      },
      {
        title: "Solar Water-Bottle Roof Lamp",
        tag: "Frugal invention · Grassroots",
        summary:
          "A sealed bottle of clean water set into a roof refracts bright daylight indoors without wiring, paired with a tiny solar cell for evening light.",
      },
    ],
    secretWingBadge: "Archive 2046-B",
    secretWingTitle: "13 · Record [Unlisted]",
    secretWingSummary: "███ · Wing 2046-B",
    secretWingCta: "Inspect anomaly 2046-B",
    secretWingStageLabels: ["2046?", "◇ I/3", "◇ II/3", "◆ III/3"],
    secretWingStatusLabel: "2046?",
    secretWingEnteredToast: "Decrypting Salon Noir Airlock · Archive 2046-B…",
    copilotButton: "AI Guide",
    freeWalkStart: "Free Walk",
    freeWalkStop: "Exit Game",
    freeWalkHint: "↑↓←→ / WASD · Shift sprint · Drag to look",
  },
  ar: {
    skipToContent: "الانتقال مباشرة إلى محتوى المتحف",
    a11yButton: "إمكانية الوصول",
    a11yTitle: "إمكانية الوصول واللغات",
    a11yIntro:
      "متحف مفتوح للجميع. يمكنك تعديل حجم الخط، التباين، الدليل الصوتي، اللغة المبسطة ووضع الاتصال المحدود.",
    presetsTitle: "إعدادات سريعة بنقرة واحدة",
    presetVisual: "راحة بصرية",
    presetSimple: "لغة مبسطة",
    presetMotor: "جولة تلقائية",
    presetEco: "اتصال محدود",
    languageLabel: "لغة المتحف",
    fontSizeLabel: "حجم النص",
    fontSizes: { normal: "عادي", large: "كبير +20%", xlarge: "كبير جداً +40%" },
    highContrast: "تباين عالٍ (AAA)",
    highContrastDesc: "خلفية داكنة نقية ونصوص بيضاء واضحة مع حدود ذهبية بارزة.",
    simpleLanguage: "لغة مبسطة (بدون مصطلحات تقنية)",
    simpleLanguageDesc: "شروحات واضحة مناسبة للأطفال وكبار السن والجميع.",
    captions: "ترجمة نصية مباشرة",
    captionsDesc: "عرض الجمل المقروءة صوتياً على الشاشة بشكل متزامن.",
    dyslexiaSpacing: "راحة القراءة",
    dyslexiaSpacingDesc: "تباعد أكبر بين الأسطر والحروف لتسهيل القراءة.",
    reducedMotion: "تقليل الحركة",
    reducedMotionDesc: "إيقاف الانتقالات السريعة وحركات الكاميرا.",
    liteMode: "الوضع الاقتصادي ثنائي الأبعاد",
    liteModeDesc: "استبدال العرض ثلاثي الأبعاد بمعرض خفيف وسريع مناسب للإنترنت البطيء.",
    resetPrefs: "إعادة ضبط الإعدادات",
    listen: "استماع",
    stopListening: "إيقاف الصوت",
    autoTourStart: "جولة موجهة",
    autoTourStop: "إيقاف الجولة",
    openRoom: "فتح القاعة",
    prevRoom: "القاعة السابقة",
    nextRoom: "القاعة التالية",
    roomAnnounce: (index, total, title, year) =>
      `القاعة ${index + 1} من ${total}: ${title}، ${year}.`,
    simpleModeBanner: "وضع اللغة المبسطة مفعّل — شروحات واضحة للجميع",
    glossaryHeading: "مصطلحات مشروحة ببساطة",
    captionPrefix: "الدليل الصوتي",
    liteModeBanner: "الوضع الاقتصادي ثنائي الأبعاد مفعّل — خفيف ومتوافق مع لوحة المفاتيح وقارئ الشاشة.",
    switchTo3D: "العرض ثلاثي الأبعاد",
    switchTo2D: "عرض ثنائي الأبعاد مبسط",
    epochsNavLabel: "أبواب الحقب الزمنية (2006 — 2046)",
    passDoorLabel: "فتح الباب",
    doorToLabel: (range) => `فتح الباب نحو ${range}`,
    autoRead: "الدليل الصوتي التلقائي",
    autoReadDesc: "يقرأ وصف كل عمل تلقائياً عند الوصول أمامه.",
    ambientSoundOn: "الصوت المحيطي: مفعّل",
    ambientSoundOff: "الصوت المحيطي",
    roomEnteredLabel: (range, title) => `${range} · ${title}`,
    shortcutsButton: "اختصارات (؟)",
    shortcutsTitle: "اختصارات لوحة المفاتيح",
    shortcutsItems: [
      { keys: "1 / 2 / 3 / 4", action: "الانتقال مباشرة إلى القاعة الزمنية 1 إلى 4" },
      { keys: "← / →", action: "الانتقال بين الأعمال السابقة والتالية" },
      { keys: "W / S أو ↑ / ↓", action: "التقدم أو التراجع داخل المتحف" },
      { keys: "A / D", action: "تدوير النظر يميناً ويساراً" },
      { keys: "M", action: "تشغيل أو كتم الصوت المحيطي" },
      { keys: "H", action: "إخفاء أو إظهار أشرطة الواجهة" },
      { keys: "Alt + A", action: "فتح / إغلاق إعدادات إمكانية الوصول" },
      { keys: "؟ / Esc", action: "المساعدة / إغلاق اللوحة" },
    ],
    contributionsHeading: "مساهمات الزوار المحفوظة",
    contributionsEmpty: "لا توجد مساهمات محلية بعد — كن أول من يشارك فكرة لعام 2046.",
    hideBars: "إخفاء الأشرطة",
    showBars: "إظهار الأشرطة",
    loadingLabel: "جارٍ تجهيز المتحف",
    loadingStages: [
      "تجهيز القاعات الزمنية الأربع…",
      "تحميل المعروضات والصور…",
      "فتح أبواب المتحف…",
    ],
    ephemeralHeading: "مختارات مؤقتة وابتكارات طريفة",
    ephemeralBadge: "معرض مؤقت",
    ephemeralIntro:
      "اختراعات غير مألوفة ومشاركات الزوار الحيّة في واجهة متجددة تحتفي بالفضول الإنساني.",
    ephemeralCta: "اقترح ابتكاراً طريفاً",
    ephemeralItems: [
      {
        title: "المنبه العطري بالبرتقال والقهوة",
        tag: "مسابقة ليپين · غرض طريف",
        summary:
          "بدلاً من الرنين المزعج، يطلق المنبه رذاذاً لطيفاً برائحة القهوة أو الحمضيات لإيقاظ النائم بهدوء وابتسامة.",
      },
      {
        title: "مصباح الزجاجة الشمسية البسيط",
        tag: "ابتكار مقتصد · مبادرة مجتمعية",
        summary:
          "زجاجة ماء نقية مثبّتة في السقف تعكس ضوء النهار داخل الغرفة بلا كهرباء، مع خلية شمسية صغيرة لإضاءة المساء.",
      },
    ],
    secretWingBadge: "أرشيف 2046-B",
    secretWingTitle: "13 · ملف [غير مصنّف]",
    secretWingSummary: "███ · الجناح 2046-B",
    secretWingCta: "فحص الملاحظة 2046-B",
    secretWingStageLabels: ["2046؟", "◇ 1/3", "◇ 2/3", "◆ 3/3"],
    secretWingStatusLabel: "2046؟",
    secretWingEnteredToast: "جارٍ فتح بوابة الرواق الأسود · الأرشيف 2046-B…",
    copilotButton: "الدليل الذكي",
    freeWalkStart: "تجول حر",
    freeWalkStop: "إنهاء اللعب",
    freeWalkHint: "↑↓←→ / WASD · Shift للجري · اسحب للنظر",
  },
};

interface LocalizedWorkPatch {
  title: string;
  discipline: string;
  badge: string;
  client: string;
  role: string;
  materials: string;
  size: string;
  madeIn: string;
  description: string;
  simpleDescription: string;
  brief: string;
  idea: string;
  result: string;
  glossary?: Array<{ term: string; explanation: string }>;
}

const enWorks: Record<string, LocalizedWorkPatch> = {
  knowledge: {
    title: "Smartphones & Mobile Phones",
    discipline: "Mobile computing",
    badge: "Historical milestone",
    client: "Keypad phones to global smartphones",
    role: "Founding shift",
    materials: "Multi-touch screen, sensors, cellular networks",
    size: "Global",
    madeIn: "Global workshops & consortia",
    description:
      "From physical keypad phones to the first multi-touch smartphones (2007), the 50% adoption tipping point (2013), and affordable Android handsets by 2016, mobile phones merged cameras, GPS maps, music, and web access worldwide.",
    simpleDescription:
      "Between 2006 and 2016, keypad mobile phones evolved into touchscreen smartphones — putting a camera, GPS map, music player, and the internet inside one phone.",
    brief: "In 2006, mobile phones mostly made calls and sent texts while photos, music, and navigation required separate gadgets.",
    idea: "Combining multi-touch displays (2007), app stores (2008), and affordable smartphones across every continent (2013–2016).",
    result: "By 2016, mobile phone browsing surpassed desktop computers globally, putting maps, translation, and libraries in billions of pockets.",
    glossary: [
      { term: "Multi-touch", explanation: "A touchscreen that detects multiple fingers at once for tapping, pinching, and smooth scrolling." },
      { term: "Digital convergence", explanation: "When one smartphone combines a camera, music player, GPS map, and web browser." },
    ],
  },
  commons: {
    title: "Everyday Inventors & Frugal Makers",
    discipline: "Ingenuity & Solidarity",
    badge: "Inventors & Makers",
    client: "Independent inventors & community workshops",
    role: "Frugal invention",
    materials: "Precision clockwork, solidary 3D printing, natural aromas",
    size: "Local hubs & open sharing",
    madeIn: "Paris Invention Fair & citizen fablabs",
    description:
      "From gentle citrus-scent alarm clocks celebrated at France's invention fair to open 3D-printed prosthetic hands gifted freely to children, independent inventors and grassroots workshops turn clever ideas into everyday relief.",
    simpleDescription:
      "Curious inventors and volunteer workshops build clever, helpful objects — from peaceful scent alarm clocks to free 3D-printed mechanical hands for children.",
    brief: "Life-changing ideas do not only come from giant corporations; often an observant tinkerer spots an overlooked daily need.",
    idea: "Uniting classic invention-fair ingenuity — brass clockwork gears and soothing sensory domes — with open workshops sharing free 3D prosthetic hand plans.",
    result: "Thousands of families supported worldwide and joyful proof that a workbench and curiosity can transform everyday life.",
    glossary: [
      { term: "Invention fair", explanation: "A showcase where independent creators present original, practical, and often surprising objects for daily life." },
      { term: "Frugal invention", explanation: "A smart, low-cost solution built from simple materials so anyone can use or repair it." },
    ],
  },
  planet: {
    title: "Happy Accidents in Science",
    discipline: "Serendipity & Discovery",
    badge: "Lucky breakthrough",
    client: "Curious chemists & patient observers",
    role: "Unexpected discovery",
    materials: "Plastic-eating enzymes, graphene sheets, observation",
    size: "Global",
    madeIn: "Japan, Europe & open networks",
    description:
      "From a plastic-eating enzyme spotted by chance outside a Japanese recycling plant (2016) to atom-thin graphene sheets peeled with ordinary tape, attentive scientists turn laboratory surprises into major progress.",
    simpleDescription:
      "Sometimes science leaps forward by happy surprise: in 2016 researchers accidentally spotted natural bacteria that break down plastic bottles for cleaner recycling.",
    brief: "In science and workshops alike, an unexpected result or odd sample often hides the key to a supposedly unsolvable problem.",
    idea: "Noticing the unexpected: plastic-digesting enzymes studied in 2016, tape-peeled carbon honeycomb sheets, and distant planets spotted by careful amateurs.",
    result: "Biological plastic recycling begins to scale and reminds us that attentive human curiosity remains our strongest compass.",
    glossary: [
      { term: "Serendipity", explanation: "Making a fortunate, unexpected scientific discovery while looking for something else." },
      { term: "Enzyme", explanation: "A tiny natural molecule that speeds up chemical reactions, such as breaking down waste plastic." },
    ],
  },
  care: {
    title: "Cloud Computing & Transformers",
    discipline: "Cloud & AI",
    badge: "Historical milestone",
    client: "AlphaGo (2016) & Google Research (2017)",
    role: "Modern backbone",
    materials: "Cloud containers, Transformer attention architecture",
    size: "International",
    madeIn: "Data centers & research labs",
    description:
      "From AlphaGo (2016) to the landmark 'Attention Is All You Need' Transformer paper (2017) and hyperscale cloud computing, machines gained breakthrough capabilities in language and science.",
    simpleDescription:
      "Between 2016 and 2019, cloud computing and a new AI method called the Transformer helped computers master complex games and understand human language.",
    brief: "As mobile data exploded worldwide, scientists needed faster parallel ways to train models.",
    idea: "The 2017 Transformer architecture replaced slow step-by-step reading with parallel attention across cloud GPUs.",
    result: "That single architecture powered modern translation, protein research, and AI assistants.",
    glossary: [
      { term: "Transformer", explanation: "An AI design invented in 2017 that looks at all words in a sentence at once to grasp context." },
    ],
  },
  "climate-watch": {
    title: "mRNA Vaccines, AlphaFold & James Webb",
    discipline: "Science & Space",
    badge: "Historical milestone",
    client: "Open science & space agencies",
    role: "Triple breakthrough",
    materials: "Open sequencing, structural AI, infrared mirrors",
    size: "Biological & cosmic",
    madeIn: "Global labs & L2 orbit",
    description:
      "Open-sequence sharing produced COVID-19 mRNA vaccines in under a year (2020), AlphaFold predicted ~200 million protein structures, and the James Webb Telescope imaged early galaxies (2022).",
    simpleDescription:
      "From 2020 to 2022, open science created rapid vaccines, mapped biology's proteins, and sent a giant gold telescope to photograph deep space.",
    brief: "A global pandemic and deep questions in biology and astronomy tested open scientific collaboration.",
    idea: "Pairing open genomic data with protein-folding AI and infrared space optics.",
    result: "A triple milestone proving shared science accelerates medicine and cosmic discovery together.",
    glossary: [
      { term: "mRNA", explanation: "A temporary biological message that teaches our cells how to defend against a virus." },
    ],
  },
  creation: {
    title: "Generative AI & Inclusive Web",
    discipline: "AI & Accessibility",
    badge: "Present 2026",
    client: "Open models & European Accessibility Act",
    role: "Current turning point",
    materials: "Multimodal assistants, WCAG AAA, audio guides",
    size: "Universal",
    madeIn: "Research centers & creators worldwide",
    description:
      "Multimodal AI assistants and open-weights models meet digital accessibility mandates (EAA 2025), making coding, translation, and inclusive design accessible to everyone in 2026.",
    simpleDescription:
      "In 2023–2026, AI helps people write, translate, and learn while websites add audio guides, subtitles, and readable contrast for all visitors.",
    brief: "Technology in 2026 is measured not only by speed, but by who it includes.",
    idea: "Combining open AI companions with built-in voice narration, captions, and low-bandwidth 2D views.",
    result: "A shared foundation from which today's creators and citizens imagine the next twenty years.",
    glossary: [
      { term: "Open-weights model", explanation: "An AI model whose learned parameters are published openly so researchers and students can inspect and adapt it." },
    ],
  },
  energy: {
    title: "Solar Roofs & Sodium-Ion Grids",
    discipline: "Clean energy",
    badge: "2046 Projection",
    client: "Energy cooperatives & smart grids",
    role: "Shifting the mix",
    materials: "Perovskite solar panels, sodium-ion storage cells",
    size: "Local & federated",
    madeIn: "Solar rooftops & pilot districts",
    description:
      "Record solar deployment and stationary sodium-ion battery storage (without scarce lithium) make neighborhood micro-grids the cheapest clean power backbone.",
    simpleDescription:
      "By 2029, solar roofs and new batteries made using abundant salt (sodium) store clean power for entire neighborhoods.",
    brief: "Generating solar electricity at noon requires affordable, abundant storage for nights and clouds.",
    idea: "Deploying stationary sodium-ion batteries across local cooperative micro-grids.",
    result: "Resilient, low-cost clean electricity steered directly by communities before 2030.",
    glossary: [
      { term: "Sodium-ion battery", explanation: "A rechargeable battery using abundant sodium rather than scarce metals — ideal for stationary grid storage." },
    ],
  },
  cities: {
    title: "Climate Twins & Sponge Cities",
    discipline: "Climate urbanism",
    badge: "2046 Projection",
    client: "Resilient cities & hydrologists",
    role: "Adapting cities",
    materials: "Permeable soils, reopened rivers, 3D climate twins",
    size: "Metropolitan",
    madeIn: "Living sponge districts",
    description:
      "Digital climate twins guide cities in replacing heat-trapping asphalt with permeable sponge streets, shaded tree corridors, and reopened rivers — cooling summers by up to 5°C.",
    simpleDescription:
      "3D weather simulations help cities replace hot concrete with trees, cool parks, and ground that soaks up heavy rain safely.",
    brief: "Extreme summer heat and flash floods push 2030s cities to unseal impervious pavement.",
    idea: "Mapping every street in climate digital twins to prioritize shade canopies and water-absorbing soil.",
    result: "Cooler, flood-resilient neighborhoods designed safely for children and elders.",
  },
  bioclimatic: {
    title: "Green Steel, Timber & Fusion",
    discipline: "Decarbonized industry",
    badge: "2046 Projection",
    client: "Clean builders & fusion physicists",
    role: "Heavy decarbonization",
    materials: "Green hydrogen, printed earth & timber, confined plasma",
    size: "Continental",
    madeIn: "Zero-coal steelworks & fusion pilots",
    description:
      "Hydrogen-reduced green steel, robotic earth-and-timber architecture, and magnetic-confinement fusion pilots transform heavy construction and clean baseload power.",
    simpleDescription:
      "Around 2035, clean hydrogen replaces coal in steel factories, homes use local timber and earth, and labs test star-like clean energy.",
    brief: "Cement, steel, and industrial heat were among the hardest emissions to eliminate.",
    idea: "Pairing green-hydrogen metallurgy with bio-sourced architecture and plasma physics breakthroughs.",
    result: "Healthy buildings powered by clean industrial supply chains.",
    glossary: [
      { term: "Nuclear fusion", explanation: "Clean star-like energy produced by joining light atoms together without long-lived radioactive waste." },
    ],
  },
  regeneration: {
    title: "Solar Eco-Robots & Living Soils",
    discipline: "Robotics & Ecology",
    badge: "2046 Projection",
    client: "Agri-robotics teams & ecologists",
    role: "Mechanical allies",
    materials: "Lightweight solar rovers, bio-acoustic sensors",
    size: "Rural watersheds",
    madeIn: "Farms & nature reserves",
    description:
      "Lightweight solar field robots weed mechanically without chemical herbicides while bio-acoustic sensors track returning pollinators and birds across rural watersheds.",
    simpleDescription:
      "Small solar robots carefully clear weeds without chemicals and listen to bees and birds so farms and nature thrive together.",
    brief: "Heavy tractors compact living soils while chemical sprays harm bees and groundwater.",
    idea: "Autonomous lightweight eco-robots guided by vision and acoustic biodiversity monitoring.",
    result: "Fertile soils, healthier harvests, and spared rural workers.",
  },
  education: {
    title: "CRISPR Medicine & Barrier-Free Access",
    discipline: "Health & Accessibility",
    badge: "2046 Projection",
    client: "Genomic hospitals & open schools",
    role: "Human progress",
    materials: "Precision gene editing, live voice & sign translation",
    size: "Universal",
    madeIn: "Public hospitals & campuses",
    description:
      "Targeted CRISPR therapies cure hereditary illnesses early while real-time voice, plain-language, and sign-language interfaces remove barriers across schools and museums.",
    simpleDescription:
      "Doctors repair genetic diseases early in life, while museums and schools adapt seamlessly to every language, screen, and ability.",
    brief: "Healthcare and education remained unequal depending on region, language, or disability.",
    idea: "Making genomic medicine public-health accessible alongside universal adaptive interfaces.",
    result: "Equal opportunity to heal, learn, and create across every background.",
    glossary: [
      { term: "CRISPR", explanation: "A high-precision biological tool that can fix a tiny DNA typo causing an inherited illness." },
    ],
  },
  horizon: {
    title: "Lunar Labs & Circular Future 2046",
    discipline: "Space & Horizon 2046",
    badge: "2046 Finale",
    client: "Space cooperation & Earth 2046",
    role: "Shared horizon",
    materials: "Closed water/oxygen loops, lunar observatories",
    size: "Cislunar & planetary",
    madeIn: "Lunar South Pole & Earth",
    description:
      "International research bases at the lunar south pole pioneer 100% closed-loop water and energy recycling — returning circular technology to protect Earth.",
    simpleDescription:
      "By 2046, scientists work together on the Moon and master zero-waste recycling systems that help take care of Earth back home.",
    brief: "From the 2007 smartphone to 2046, forty years prove technology shines brightest when it serves human solidarity.",
    idea: "Treating space research as a closed-loop sustainability lab benefiting life on Earth.",
    result: "Now it is up to each of us to build the next chapter, starting with a concrete step today.",
  },
};

const arWorks: Record<string, LocalizedWorkPatch> = {
  knowledge: {
    title: "الهواتف الذكية واللمس",
    discipline: "الحوسبة المحمولة",
    badge: "محطة تاريخية",
    client: "من الأزرار التقليدية إلى الهواتف الذكية",
    role: "تحوّل تأسيسي",
    materials: "شاشات لمس متعددة، حساسات، شبكات خلوية",
    size: "عالمي",
    madeIn: "مختبرات وتحالفات عالمية",
    description:
      "من الهواتف ذات الأزرار إلى أولى الهواتف الذكية باللمس (2007)، وصولاً إلى نقطة التحول في 2013 والهواتف الاقتصادية عام 2016، جمع الهاتف المحمول الكاميرا والخرائط والموسيقى والإنترنت في متناول الجميع.",
    simpleDescription:
      "بين 2006 و2016 تحوّلت الهواتف ذات الأزرار إلى هواتف ذكية باللمس تجمع الكاميرا والخرائط والموسيقى والإنترنت في هاتف واحد.",
    brief: "كانت الهواتف للمكالمات فقط بينما تطلبت الصور والموسيقى والخرائط أجهزة منفصلة.",
    idea: "دمج شاشات اللمس السهلة (2007) ومتاجر التطبيقات والهواتف الذكية الميسورة التكلفة في كل القارات.",
    result: "تفوق تصفح الهاتف على الحاسوب المكتبي عالمياً عام 2016 وأصبحت المعرفة في متناول اليد.",
  },
  commons: {
    title: "المبتكرون اليوميون والمصنّعون",
    discipline: "الإبداع والتضامن",
    badge: "ابتكارات ومبادرات",
    client: "مخترعون مستقلون وورش تضامنية",
    role: "ابتكار مقتصد",
    materials: "تروس ميكانيكية دقيقة، طباعة ثلاثية، روائح طبيعية",
    size: "ورش محلية وشبكات مفتوحة",
    madeIn: "معارض الاختراعات وورش المواطنين",
    description:
      "من المنبهات العطرية الهادئة إلى الأطراف الاصطناعية المطبوعة ثلاثياً والمقدّمة مجاناً للأطفال، يثبت المخترعون المستقلون وورش التضامن أن فكرة بسيطة قد تغيّر حياة الآلاف.",
    simpleDescription:
      "يبتكر مخترعون ومتطوعون أدوات ذكية وطريفة تخدم الناس، مثل منبه الروائح اللطيفة أو أيدٍ صناعية مطبوعة ثلاثياً تُهدى مجاناً للأطفال.",
    brief: "لا تولد جميع الأفكار العظيمة في المختبرات الضخمة؛ غالباً ما تبدأ بملاحظة بسيطة لحاجة يومية.",
    idea: "الجمع بين روح الابتكار اليومي البسيط وورش التصنيع التشاركي للأدوات الطبية الميسّرة.",
    result: "آلاف العائلات المستفيدة ودليل حيّ على قوة الفضول والإبداع التضامني.",
  },
  planet: {
    title: "الصدفة السعيدة في العلم",
    discipline: "الصدفة والاكتشاف",
    badge: "اكتشاف غير متوقع",
    client: "كيميائيون فضوليون ومراقبون يقظون",
    role: "اكتشاف مفاجئ",
    materials: "إنزيمات مفككة للبلاستيك، صفائح جرافين",
    size: "عالمي",
    madeIn: "اليابان وأوروبا وشبكات مفتوحة",
    description:
      "من إنزيمٍ رُصد صدفة في اليابان عام 2016 وقادرٍ على تفكيك البلاستيك إلى رقائق الجرافين المفصولة بشريط لاصق عادي، تحوّل الملاحظة اليقظة المفاجآت إلى اختراقات علمية.",
    simpleDescription:
      "أحياناً يتقدم العلم بمفاجأة سارّة: في عام 2016 اكتشف الباحثون بالصدفة بكتيريا تهضم البلاستيك، ما فتح باباً جديداً لإعادة التدوير النظيف.",
    brief: "في البحث العلمي قد تخفي النتيجة غير المتوقعة مفتاحاً لمشكلة استعصت طويلاً.",
    idea: "تأمّل غير المألوف بدقة: إنزيمات هاضمة للبلاستيك (2016) ومواد فائقة النحافة واكتشافات الهواة.",
    result: "انطلاقة إعادة التدوير الحيوي للبلاستيك وتأكيد أن الفضول البشري يصنع الفارق دائماً.",
  },
  care: {
    title: "السحابة ومعمارية المحولات",
    discipline: "السحابة والذكاء الاصطناعي",
    badge: "محطة تاريخية",
    client: "AlphaGo (2016) وأبحاث Google (2017)",
    role: "ركيزة حديثة",
    materials: "حوسبة سحابية، معمارية المحولات",
    size: "عالمي",
    madeIn: "مراكز بيانات ومختبرات بحثية",
    description:
      "من AlphaGo (2016) إلى ورقة Transformers الشهيرة (2017) والحوسبة السحابية، اكتسبت الحواسيب قدرات غير مسبوقة في فهم اللغة والبحث العلمي.",
    simpleDescription:
      "بين 2016 و2019 ساعدت السحابة وتقنية المحولات الحواسيب على فهم لغتنا والعمل مع العلماء.",
    brief: "انفجار البيانات العالمية استلزم طرقاً متوازية أسرع للتعلم الآلي.",
    idea: "الانتقال إلى معمارية الانتباه المتوازي (Transformer) عبر خوادم السحابة.",
    result: "الأساس العلمي للترجمة الآلية والذكاء الاصطناعي الحديث.",
  },
  "climate-watch": {
    title: "لقاحات mRNA وAlphaFold وتلسكوب ويب",
    discipline: "العلوم والفضاء",
    badge: "محطة تاريخية",
    client: "العلم المفتوح ووكالات الفضاء",
    role: "إنجاز ثلاثي",
    materials: "بيانات جينية مفتوحة، ذكاء حيوي، مرايا فضائية",
    size: "حيوي وكوني",
    madeIn: "مختبرات عالمية ومدار L2",
    description:
      "أنتجت البيانات المفتوحة لقاحات mRNA في أقل من عام (2020)، وتنبأ AlphaFold بنحو 200 مليون بروتين، وكشف تلسكوب جيمس ويب أعماق الكون (2022).",
    simpleDescription:
      "من 2020 إلى 2022 ابتكر العلماء لقاحات سريعة، ورسموا خرائط البروتينات، والتقطوا صوراً لأقدم المجرات.",
    brief: "أزمة صحية عالمية وأسئلة كبرى في الطب والفضاء اختبرت التعاون المفتوح.",
    idea: "تشارك التسلسلات الجينية فورياً مع ذكاء اصطناعي حيوي ومرايا فضائية متطورة.",
    result: "دليل تاريخي على قوة العلم المفتوح والتقنية في خدمة الإنسان.",
  },
  creation: {
    title: "الذكاء التوليدي وإتاحة الويب",
    discipline: "الذكاء وإمكانية الوصول",
    badge: "حاضر 2026",
    client: "النماذج المفتوحة وقوانين الإتاحة الرقمية",
    role: "منعطف حالي",
    materials: "مساعدات ذكية، تباين عالٍ، قراءة صوتية",
    size: "شامل",
    madeIn: "مراكز أبحاث ومبدعون حول العالم",
    description:
      "تتلاقى النماذج اللغوية والمفتوحة مع قوانين الإتاحة الرقمية (EAA 2025) لجعل البرمجة والترجمة والمتاحف متاحة لجميع الناس عام 2026.",
    simpleDescription:
      "في 2023–2026 يساعد الذكاء الاصطناعي في الترجمة والتعلم بينما تصبح المواقع أسهل للقراءة والاستماع للجميع.",
    brief: "لم يعد نجاح التكنولوجيا يُقاس بالسرعة فقط، بل بمن تشمله.",
    idea: "دمج المساعدات الذكية مع القراءة الصوتية والترجمة ووضع الاقتصاد في الإنترنت.",
    result: "نقطة انطلاق ملهمة لمصممي ومبدعي الغد لبناء العقدين القادمين.",
  },
  energy: {
    title: "الطاقة الشمسية وبطاريات الصوديوم",
    discipline: "طاقة نظيفة",
    badge: "رؤية 2046",
    client: "تعاونيات الطاقة والشبكات الذكية",
    role: "تحويل مزيج الطاقة",
    materials: "ألواح شمسية متقدمة، بطاريات صوديوم",
    size: "محلي ومترابط",
    madeIn: "أسطح شمسية وأحياء نموذجية",
    description:
      "تصبح الطاقة الشمسية وبطاريات الصوديوم الثابتة (دون معادن نادرة) العمود الفقري الأرخص لشبكات الأحياء النظيفة بحلول 2029.",
    simpleDescription:
      "تخزن البطاريات المصنوعة من الملح (الصوديوم) كهرباء الشمس النظيفة لكل حي سكني بأمان وتكلفة منخفضة.",
    brief: "إنتاج الطاقة الشمسية نهاراً يحتاج لتخزين نظيف ومستقر ليلاً.",
    idea: "نشر بطاريات الصوديوم في شبكات أحياء ذكية وتضامنية.",
    result: "كهرباء محلية نظيفة وصامدة أمام الانقطاعات قبل 2030.",
  },
  cities: {
    title: "التوائم المناخية والمدن الإسفنجية",
    discipline: "العمران المناخي",
    badge: "رؤية 2046",
    client: "المدن المرنة وعلماء المياه",
    role: "تكييف المدن",
    materials: "تربة نفاذة، أنهار مفتوحة، محاكاة ثلاثية الأبعاد",
    size: "حضري",
    madeIn: "مدن إسفنجية حيّة",
    description:
      "توجّه التوائم الرقمية للمناخ استبدال الإسفلت بشوارع إسفنجية خضراء تمتص الأمطار وتخفض حرارة المدن صيفاً بنحو 5 درجات.",
    simpleDescription:
      "تساعد الخرائط المناخية المدن على زراعة الأشجار وفتح مجاري المياه لتبريد الشوارع ومنع الفيضانات.",
    brief: "موجات الحر والسيول في الثلاثينيات تدفع المدن لتحرير التربة.",
    idea: "محاكاة كل حي رقمياً لإعادة التشجير وتظليل الممرات للجميع.",
    result: "مدن هادئة ومريحة للمشي للأطفال وكبار السن.",
  },
  bioclimatic: {
    title: "الصلب الأخضر والعمارة الحيوية والاندماج",
    discipline: "صناعة نظيفة",
    badge: "رؤية 2046",
    client: "بنّاؤون وفيزيائيو الطاقة",
    role: "إزالة الكربون الثقيل",
    materials: "هيدروجين أخضر، خشب وطين، بلازما محتواة",
    size: "قاري",
    madeIn: "مصانع خضراء ومفاعلات تجريبية",
    description:
      "يحل الهيدروجين الأخضر محل الفحم في صناعة الصلب مع بناء روبوتي بالخشب والطين وتجارب طاقة الاندماج النووي النظيفة.",
    simpleDescription:
      "حوالي 2035 نصنع المعادن بلا فحم، ونبني منازل صحية من الخشب والطين، ونختبر طاقة النجوم النظيفة.",
    brief: "كانت الصناعات الثقيلة والخرسانة أصعب مصادر الانبعاثات.",
    idea: "الجمع بين الهيدروجين النظيف والعمارة الحيوية وبحوث البلازما.",
    result: "مدن ومبانٍ صحية مدعومة بصناعة منخفضة الكربون.",
  },
  regeneration: {
    title: "الروبوتات الزراعية وإحياء الطبيعة",
    discipline: "الروبوتات والبيئة",
    badge: "رؤية 2046",
    client: "فرق الروبوتات الزراعية وعلماء البيئة",
    role: "حلفاء ميكانيكيون",
    materials: "روبوتات شمسية خفيفة، حساسات صوتية حيوية",
    size: "أحواض زراعية",
    madeIn: "مزارع ومحميات طبيعية",
    description:
      "روبوتات شمسية خفيفة تزيل الأعشاب ميكانيكياً دون مبيدات بينما تتابع الحساسات الصوتية عودة النحل والطيور.",
    simpleDescription:
      "تعمل روبوتات شمسية صغيرة في الحقول دون مواد كيميائية وتستمع للنحل والطيور لحماية التربة.",
    brief: "الجرارات الثقيلة والمبيدات تضعف التربة والحشرات الملقّحة.",
    idea: "أسراب روبوتات زراعية مقتصدة تقودها الرؤية والصوتيات الحيوية.",
    result: "أرياف خصبة تحفظ التنوع الحيوي وتخفف مشقة العمل.",
  },
  education: {
    title: "الطب الجيني وواجهات بلا حواجز",
    discipline: "الصحة والإتاحة",
    badge: "رؤية 2046",
    client: "مراكز الجينوم والمدارس المفتوحة",
    role: "تقدّم إنساني",
    materials: "تحرير جيني دقيق، ترجمة صوتية وإشارية فورية",
    size: "شامل",
    madeIn: "مستشفيات عامة وجامعات",
    description:
      "تعالج تقنيات CRISPR الدقيقة أمراضاً وراثية منذ الصغر، بينما تترجم الواجهات الذكية الصوت ولغة الإشارة فورياً في المدارس والمتاحف.",
    simpleDescription:
      "يعالج الطب أمراضاً وراثية مبكراً، وتعمل المدارس والمتاحف بكل اللغات وبالصوت ولغة الإشارة تلقائياً.",
    brief: "ظلت فرص الصحة والتعليم متفاوتة حسب اللغة والإعاقة والدخل.",
    idea: "إتاحة العلاج الجيني في الصحة العامة ودمج الإتاحة الشاملة في كل أداة.",
    result: "تكافؤ حقيقي للجميع في الصحة والتعلّم والإبداع.",
  },
  horizon: {
    title: "المختبرات القمرية والأفق المشترك 2046",
    discipline: "الفضاء وأفق 2046",
    badge: "ختام 2046",
    client: "التعاون الفضائي والأرض 2046",
    role: "أفق جماعي",
    materials: "دورات مغلقة للماء والأكسجين، مراصد قمرية",
    size: "قمري وكوكبي",
    madeIn: "القطب الجنوبي للقمر والأرض",
    description:
      "تطوّر المحطات العلمية الدولية عند القطب الجنوبي للقمر أنظمة إعادة تدوير كاملة للماء والطاقة تعود فائدتها لحماية الأرض.",
    simpleDescription:
      "بحلول 2046 يتعاون العلماء على القمر في مختبرات بلا هدر، وتُستخدم ابتكاراتهم لحماية كوكب الأرض.",
    brief: "من أول هاتف ذكي عام 2007 إلى 2046: التكنولوجيا تزدهر بالتعاون.",
    idea: "جعل أبحاث الفضاء مختبراً للاقتصاد الدائري لصالح الحياة على الأرض.",
    result: "الآن يبدأ دورنا جميعاً لصناعة الخطوة الأولى نحو هذا المستقبل.",
  },
};

export function localizeMuseumConfig(
  base: Museum3DConfig,
  lang: MuseumLanguage,
): Museum3DConfig {
  if (lang === "fr") return base;

  const mapWork = (w: MuseumWork, patch?: LocalizedWorkPatch): MuseumWork =>
    patch
      ? {
          ...w,
          title: patch.title,
          discipline: patch.discipline,
          badge: patch.badge,
          client: patch.client,
          role: patch.role,
          materials: patch.materials,
          size: patch.size,
          madeIn: patch.madeIn,
          description: patch.description,
          simpleDescription: patch.simpleDescription,
          brief: patch.brief,
          idea: patch.idea,
          result: patch.result,
          glossary: patch.glossary ?? w.glossary,
          image: typeof w.image === "string" ? w.image : { ...w.image, alt: patch.title },
          gallery: w.gallery?.map((g) => (typeof g === "string" ? g : { ...g, alt: patch.title })),
        }
      : w;

  if (lang === "en") {
    return {
      ...base,
      eyebrow: "PERMANENT EXHIBITION · FOUR DECADE ROOMS · 2006 — 2046",
      brand: "Museum of Possibilities",
      heading: "Humanity's Achievements",
      intro:
        "From 2006 to 2046, walk through four themed rooms celebrating key breakthroughs, happy discoveries, and the hopeful futures we can build together.",
      enterLabel: "Enter the museum",
      rooms: [
        "2006 — 2016 · Smartphones, Inventors & Luck",
        "2016 — 2026 · Cloud, Science & AI",
        "2026 — 2036 · Energy & Living Cities",
        "2036 — 2046 · Robotics, Health & Space",
      ],
      epochs: [
        {
          id: "2006-2016",
          range: "2006 — 2016",
          title: "Smartphones, Inventors & Luck",
          subtitle: "Mobile phones, frugal invention fairs & happy accidents",
          accent: "#F5A623",
          surface: "#DDD6C8",
        },
        {
          id: "2016-2026",
          range: "2016 — 2026",
          title: "Cloud, Open Science & AI",
          subtitle: "Transformers, mRNA vaccines, James Webb & inclusive AI",
          accent: "#38BDF8",
          surface: "#4C6994",
        },
        {
          id: "2026-2036",
          range: "2026 — 2036",
          title: "Energy & Living Cities",
          subtitle: "Solar surge, sodium-ion storage & sponge cities",
          accent: "#4ADE80",
          surface: "#5C8374",
        },
        {
          id: "2036-2046",
          range: "2036 — 2046",
          title: "Robotics, Health & Space",
          subtitle: "Eco-robotics, precision CRISPR & lunar research labs",
          accent: "#F4CA5E",
          surface: "#A9BCE0",
        },
      ],
      closing: "The future is a collective work — 2006 · 2046",
      labels: {
        ...base.labels,
        home: "3D Museum",
        collection: "Collection",
        about: "About",
        services: "Epochs",
        journal: "2046 Log",
        contact: "Contribute",
        menu: "Menu",
        sheetClose: "Close",
        plan: "4-Epoch Floor Plan",
        viewWork: "Open archive",
        visitWork: "Explore archive",
        previous: "Previous",
        next: "Next",
        brief: "The context",
        idea: "The spark",
        result: "What remains",
        client: "Collective",
        discipline: "Theme",
        year: "Period",
        role: "Status",
        materials: "Medium",
        size: "Scale",
        madeIn: "Origin",
        collectionHeading: "Collection 2006 — 2046",
        collectionIntro:
          "Twelve exhibits across four decade rooms (one per 10 years), connected by sliding portal doors.",
        journalHeading: "Notes from 2046",
        journalIntro:
          "Four short notes written upon returning from 2046 before the memories fade.",
        journalBack: "Back to notes",
      },
      projects: base.projects.map((w) => mapWork(w, enWorks[w.id])),
      journal: [
        {
          ...base.journal[0],
          title: "Keeping the memory of possibilities alive",
          date: "Curatorial note · 2046",
          excerpt:
            "Connecting recent inventions with the breathable, supportive societies of tomorrow.",
          body: "Looking across forty years of human ingenuity makes one truth stand out: progress matters most when it serves everyday life. Breathable cities, shared clean power, and open science are not distant dreams.\n\nThis museum gathers twelve concrete milestones so anyone can explore what people are already building — and what remains for us to shape.",
        },
        {
          ...base.journal[1],
          title: "The architecture of luminous sobriety",
          date: "2036 Projection",
          excerpt:
            "How 2046 pavilions embrace natural daylight, quiet shade, and living materials.",
          body: "What strikes visitors first in 2046 is calm rather than excess. Buildings welcome daylight from above, reuse stone and timber, and cool shared courtyards with greenery.\n\nAll four halls of this museum follow that welcoming geometry where every doorway frames what truly matters.",
        },
        {
          ...base.journal[2],
          title: "The inventor's spark",
          date: "Exhibition log",
          excerpt:
            "How human curiosity and digital tools guide decisions without replacing people.",
          body: "Great discoveries grow out of curiosity, persistence, and sometimes a lucky surprise. Looking ahead to 2046 shows that our best tools assist human creativity while staying understandable to everyone.\n\nEvery room celebrates that balance between scientific boldness and everyday usefulness.",
        },
        {
          ...base.journal[3],
          title: "2006 — 2026 — 2046: forty years of momentum",
          date: "Retrospective",
          excerpt:
            "Forty years of digital, climate, and medical breakthroughs built for the common good.",
          body: "Since 2006, researchers, artisans, doctors, and neighbors have crafted practical answers to major challenges across accessibility, climate, health, and learning.\n\nLooking twenty years back gives us the confidence to sketch twenty years ahead.",
        },
      ],
      about: {
        ...base.about,
        heading: "About this museum",
        statement:
          "A museum open to everyone, connecting real breakthroughs from 2006–2025 with hopeful futures up to 2046.",
        paragraphs: [
          "Designed for all visitors, this interactive museum pairs landmark real-world breakthroughs through 2025 with scientific and ecological projections from 2026 to 2046.",
          "Each decade lives inside its own themed room behind sliding doors, complete with a natural voice guide, live captions, plain-language explanations, and an instant 2D eco view.",
        ],
        facts: [
          { label: "Exhibition", value: "Permanent Collection · Museum of Possibilities" },
          { label: "Timeline", value: "2006 — 2046 (4 decade rooms)" },
          { label: "Architecture", value: "4 themed rooms linked by portal doors" },
          { label: "Accessibility", value: "Audio, subtitles, plain language, 2D eco" },
        ],
        approachHeading: "How to explore",
        approach: [
          { title: "Step through doors", text: "Approach, click any 3D door, or use the bottom Epoch bar to move between decades." },
          { title: "Look around", text: "Drag to look around, or click the floor to walk there." },
          { title: "Listen & read", text: "Turn on the Audio Guide for spoken narration with live subtitles." },
          { title: "Use the floor plan", text: "Jump directly to any room or doorway using the top-right minimap." },
        ],
      },
      services: {
        heading: "Epoch rooms",
        intro: "Four rooms separated by time doors — one architectural theme for each decade from 2006 to 2046.",
        items: [
          { title: "Room I · 2006 — 2016 · Smartphones, Inventors & Luck", price: "Exhibits 01–03", description: "Touchscreen mobile phones (2006–2016), everyday invention fairs & frugal makers (2010–2014), and serendipitous science breakthroughs (2012–2016)." },
          { title: "Room II · 2016 — 2026 · Cloud, Science & AI", price: "Exhibits 04–06", description: "Cloud & Transformers (2017), mRNA vaccines, AlphaFold & James Webb, and inclusive generative AI in 2026." },
          { title: "Room III · 2026 — 2036 · Energy & Cities", price: "Exhibits 07–09", description: "Solar & sodium-ion grid storage, digital climate twins & sponge cities, green steel & fusion pilots." },
          { title: "Room IV · 2036 — 2046 · Robotics & Space", price: "Exhibits 10–12", description: "Autonomous eco-robotics, targeted CRISPR medicine & barrier-free interfaces, and circular lunar labs." },
        ],
        ctaLabel: "Suggest a milestone",
      },
      contact: {
        ...base.contact,
        heading: "Contribute to the museum",
        intro: "Have an inspiring invention or 2046 vision to share? Add it to the archive.",
        nameLabel: "Name or team",
        namePlaceholder: "Your name or team",
        emailLabel: "Email",
        emailPlaceholder: "hello@museum-of-possibilities.org",
        projectLabel: "Achievement or projection",
        projectPlaceholder: "Describe the invention, period (2006–2046), and why it inspires you...",
        submitLabel: "Save to archive",
        sendingLabel: "Saving...",
        sentLabel: "Saved to archive",
        errorLabel: "Try again",
        details: [
          { label: "Museum", value: "Museum of Possibilities · 2006 — 2046" },
          { label: "Hours", value: "Open continuously · Accessible to all" },
          { label: "Languages", value: "Français · English · العربية" },
        ],
        social: [
          { label: "Visitor Guide", href: "/docs" },
          { label: "Privacy", href: "/privacy" },
        ],
      },
    };
  }

  // Arabic ("ar")
  return {
    ...base,
    eyebrow: "معرض دائم · أربع قاعات زمنية · 2006 — 2046",
    brand: "متحف الممكنات",
    heading: "إنجازات الإنسانية",
    intro:
      "من عام 2006 إلى 2046، تجوّل عبر أربع قاعات مصممة بعناية تروي أبرز الابتكارات والاكتشافات والمستقبل الذي نستطيع بناءه معاً.",
    enterLabel: "الدخول إلى المتحف",
    rooms: [
      "2006 — 2016 · الهواتف الذكية والمبتكرون والصدفة",
      "2016 — 2026 · السحابة والعلوم والذكاء",
      "2026 — 2036 · الطاقة والمدن الحيّة",
      "2036 — 2046 · الروبوتات والطب والفضاء",
    ],
    epochs: [
      {
        id: "2006-2016",
        range: "2006 — 2016",
        title: "الهواتف والمبتكرون والصدفة",
        subtitle: "الهواتف الذكية، المبتكرون اليوميون واكتشافات الصدفة السعيدة",
        accent: "#F5A623",
        surface: "#DDD6C8",
      },
      {
        id: "2016-2026",
        range: "2016 — 2026",
        title: "السحابة والعلوم والذكاء",
        subtitle: "المحولات، لقاحات mRNA، جيمس ويب والذكاء التوليدي",
        accent: "#38BDF8",
        surface: "#4C6994",
      },
      {
        id: "2026-2036",
        range: "2026 — 2036",
        title: "الطاقة والمدن الحيّة",
        subtitle: "بطاريات الصوديوم، المدن الإسفنجية والصناعة النظيفة",
        accent: "#4ADE80",
        surface: "#5C8374",
      },
      {
        id: "2036-2046",
        range: "2036 — 2046",
        title: "الروبوتات والطب والفضاء",
        subtitle: "روبوتات زراعية، الطب الجيني CRISPR والمختبرات القمرية",
        accent: "#F4CA5E",
        surface: "#A9BCE0",
      },
    ],
    closing: "المستقبل عمل جماعي — 2006 · 2046",
    labels: {
      ...base.labels,
      home: "المتحف",
      collection: "المجموعة",
      about: "حول المتحف",
      services: "الحقب",
      journal: "دفتر 2046",
      contact: "مساهمة",
      menu: "القائمة",
      sheetClose: "إغلاق",
      plan: "مخطط الحقب الأربع",
      viewWork: "فتح القاعة",
      visitWork: "استكشاف الأرشيف",
      previous: "السابق",
      next: "التالي",
      brief: "السياق",
      idea: "الفكرة",
      result: "الأثر",
      client: "المبادرة",
      discipline: "المجال",
      year: "الفترة",
      role: "الحالة",
      materials: "الوسيط",
      size: "النطاق",
      madeIn: "المصدر",
      collectionHeading: "مجموعة 2006 — 2046",
      collectionIntro: "اثنتا عشرة محطة في أربع قاعات زمنية (كل عشر سنوات)، متصلة بأبواب منزلقة.",
      journalHeading: "ملاحظات من 2046",
      journalIntro: "أربع رسائل دوّناها فور عودتنا من المستقبل قبل أن تتلاشى الذكريات.",
      journalBack: "العودة إلى الدفتر",
    },
    projects: base.projects.map((w) => mapWork(w, arWorks[w.id])),
    journal: [
      {
        ...base.journal[0],
        title: "حفظ ذاكرة الممكنات",
        date: "مذكرة القيّم · 2046",
        excerpt: "ربط الاختراعات الكبرى الحديثة بمجتمعات أكثر رحابة وتضامناً في الغد.",
        body: "عند تأمّل أربعين عاماً من الابتكار تتضح حقيقة بسيطة: التقدم يبلغ ذروته عندما يخدم حياة الناس اليومية. المدن التي تتنفس، والطاقة المتجددة المشتركة، والعلم المفتوح ليست مجرد أحلام.\n\nيجمع هذا المتحف اثنتي عشرة محطة ملموسة ليبقى شاهداً على ما تستطيع الإنسانية إنجازه معاً.",
      },
      {
        ...base.journal[1],
        title: "عمارة الاعتدال المضيء",
        date: "رؤية 2036",
        excerpt: "كيف تستثمر أجنحة عام 2046 الضوء الطبيعي والظل والمواد الحيّة.",
        body: "أول ما يلفت النظر في 2046 هو السكينة لا المبالغة: مبانٍ تستقبل ضوء النهار الطبيعي، وتعتمد الحجر والخشب وتبرّد الساحات بالنباتات.\n\nتستلهم القاعات الأربع للمتحف هذه الهندسة الهادئة المفتوحة للجميع.",
      },
      {
        ...base.journal[2],
        title: "شرارة المبتكرين",
        date: "دفتر المعرض",
        excerpt: "كيف يضيء الفضول البشري والأدوات الرقمية الطريق دون أن يحلّ محل الإنسان.",
        body: "تولد الاكتشافات الكبرى من الفضول والمثابرة وأحياناً من صدفة سعيدة. تُظهر رحلتنا نحو 2046 أن أفضل الأدوات هي تلك التي تدعم الإبداع الإنساني وتبقى مفهومة للجميع.",
      },
      {
        ...base.journal[3],
        title: "2006 — 2026 — 2046: أربعون عاماً من الاندفاع",
        date: "نظرة شاملة",
        excerpt: "أربعون عاماً من الإنجازات الرقمية والمناخية والطبية في خدمة الصالح العام.",
        body: "منذ 2006 ابتكر الباحثون والحرفيون والأطباء حلولاً واقعية لتحديات الإتاحة والمناخ والصحة والتعليم.\n\nالنظر إلى عشرين عاماً مضت يمنحنا الثقة لرسم عشرين عاماً قادمة.",
      },
    ],
    about: {
      ...base.about,
      heading: "عن المتحف",
      statement:
        "متحف مفتوح للجميع يربط إنجازات 2006–2025 برؤى مستقبلية ملهمة حتى عام 2046.",
      paragraphs: [
        "متحف رقمي مفتوح للجميع يربط بين المحطات التاريخية الحقيقية حتى عام 2025 والتصورات العلمية والبيئية المشرقة من 2026 إلى 2046.",
        "كل عقد زمني يمتلك قاعة بتصميم خاص تفصلها أبواب تفاعلية، مع دعم كامل للقراءة الصوتية الطبيعية والترجمة المباشرة والوضع الاقتصادي ثنائي الأبعاد.",
      ],
      facts: [
        { label: "المعرض", value: "المجموعة الدائمة · متحف الممكنات" },
        { label: "المدى الزمني", value: "2006 — 2046 (4 قاعات زمنية)" },
        { label: "الهندسة", value: "4 قاعات متصلة بأبواب منزلقة" },
        { label: "إمكانية الوصول", value: "صوت، ترجمة، لغة مبسطة، وضع اقتصادي" },
      ],
      approachHeading: "كيفية الاستكشاف",
      approach: [
        { title: "العبور عبر الأبواب", text: "اقترب من أي باب أو انقر عليه للانتقال إلى الحقبة التالية." },
        { title: "الدليل الصوتي", text: "اضغط استماع لسماع وصف كل قاعة مع عرض النص مباشرة." },
        { title: "اللغة المبسطة", text: "فعّل الشرح المبسط لفهم كل فكرة بدون مصطلحات معقدة." },
        { title: "الوضع الاقتصادي", text: "بدّل إلى العرض ثنائي الأبعاد عند بطء الإنترنت." },
      ],
    },
    services: {
      heading: "قاعات الحقب الزمنية",
      intro: "أربع قاعات منفصلة بأبواب زمنية — قاعة لكل عشر سنوات من 2006 إلى 2046.",
      items: [
        { title: "القاعة 1 · 2006 — 2016 · الهواتف والمبتكرون والصدفة", price: "الأعمال 01–03", description: "الهواتف الذكية وشاشات اللمس (2006–2016)، المبتكرون اليوميون والمصنّعون (2010–2014)، واكتشافات الصدفة السعيدة في العلم (2012–2016)." },
        { title: "القاعة 2 · 2016 — 2026 · السحابة والعلوم", price: "الأعمال 04–06", description: "معمارية المحولات، لقاحات mRNA وتلسكوب ويب، والذكاء التوليدي المتاح للجميع 2026." },
        { title: "القاعة 3 · 2026 — 2036 · الطاقة والمدن", price: "الأعمال 07–09", description: "الطاقة الشمسية وبطاريات الصوديوم، المدن الإسفنجية الخضراء، والصلب الأخضر والاندماج." },
        { title: "القاعة 4 · 2036 — 2046 · الروبوتات والفضاء", price: "الأعمال 10–12", description: "روبوتات زراعية بلا مبيدات، الطب الجيني CRISPR وواجهات شاملة، والمختبرات القمرية." },
      ],
      ctaLabel: "اقترح إنجازاً",
    },
    contact: {
      ...base.contact,
      heading: "ساهم في المتحف",
      intro: "هل لديك اختراع ملهم أو فكرة لعام 2046؟ أضفها إلى أرشيفنا.",
      nameLabel: "الاسم أو الفريق",
      namePlaceholder: "اسمك أو اسم فريقك",
      emailLabel: "البريد الإلكتروني",
      emailPlaceholder: "hello@museum-of-possibilities.org",
      projectLabel: "الإنجاز أو الفكرة",
      projectPlaceholder: "صف الفكرة والفترة الزمنية ولماذا تلهم المستقبل...",
      submitLabel: "حفظ في الأرشيف",
      sendingLabel: "جارٍ الحفظ...",
      sentLabel: "تم الحفظ بنجاح",
      errorLabel: "أعد المحاولة",
      details: [
        { label: "المتحف", value: "متحف الممكنات · 2006 — 2046" },
        { label: "الأوقات", value: "زيارة مفتوحة باستمرار · متاح للجميع" },
        { label: "اللغات", value: "Français · English · العربية" },
      ],
      social: [
        { label: "دليل الزائر", href: "/docs" },
        { label: "الخصوصية", href: "/privacy" },
      ],
    },
  };
}
