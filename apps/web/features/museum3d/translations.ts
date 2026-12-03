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
    liteModeDesc: "Remplace la 3D WebGL par une galerie légère instantanée et économe en batterie.",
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
    liteModeDesc: "Replaces WebGL 3D with a fast, low-data, battery-friendly gallery.",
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
    hideBars: "",
    showBars: "",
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
  },
};

interface LocalizedWorkPatch {
  title: string;
  discipline: string;
  badge: string;
  description: string;
  simpleDescription: string;
  brief: string;
  idea: string;
  result: string;
  glossary?: Array<{ term: string; explanation: string }>;
}

const enWorks: Record<string, LocalizedWorkPatch> = {
  knowledge: {
    title: "The Touchscreen Shift",
    discipline: "Mobile computing",
    badge: "Historical milestone",
    description:
      "Before 2007, physical keypads ruled (Nokia, Motorola, BlackBerry). The original iPhone (June 2007), App Store, and first Android device (2008) turned phones into app-based pocket computers.",
    simpleDescription:
      "Between 2006 and 2008, phones with tiny keyboards gave way to touchscreens and apps, turning mobile phones into pocket computers.",
    brief: "In 2006, mobile phones were mostly built around physical keypads for calls and text messages.",
    idea: "Multi-touch screens paired with downloadable app stores unleashed an entire mobile software ecosystem.",
    result: "Billions of people gained a programmable computer that fit inside a pocket.",
    glossary: [
      { term: "Multi-touch", explanation: "A touchscreen that detects multiple fingers at once for tapping, pinching, and smooth scrolling." },
    ],
  },
  commons: {
    title: "Mainstream Tipping Point",
    discipline: "Mass adoption",
    badge: "Historical milestone",
    description:
      "Led by the iPhone 4 and Samsung Galaxy S series, smartphones outsold traditional feature phones and reached roughly 50% ownership across North America, Europe, and parts of Asia by 2013.",
    simpleDescription:
      "From 2010 to 2013, smartphones like the iPhone 4 and Galaxy S became more popular than classic keypad phones.",
    brief: "High-density displays and 3G/4G networks turned smartphones from niche gadgets into everyday essentials.",
    idea: "Better cameras, instant messaging, and mobile browsers drove adoption past the 50% tipping point.",
    result: "By 2013, smartphones officially outsold feature phones worldwide.",
    glossary: [
      { term: "Feature phone", explanation: "A classic keypad phone made mainly for calls and SMS before app stores existed." },
    ],
  },
  planet: {
    title: "Global Ubiquity",
    discipline: "Connected society",
    badge: "Historical milestone",
    description:
      "Affordable Android devices accelerated majority adoption across Africa and developing nations: by 2016, smartphones replaced standalone MP3 players, cameras, and GPS units and surpassed desktop web use.",
    simpleDescription:
      "By 2016, affordable smartphones replaced cameras, music players, and GPS devices and became how most people connect to the internet.",
    brief: "Digital access needed to cross income barriers so communities everywhere could get online.",
    idea: "Low-cost Android phones unlocked mobile banking, maps, and education across developing markets between 2013 and 2016.",
    result: "In 2016, daily mobile internet traffic surpassed desktop computers globally.",
    glossary: [
      { term: "Digital convergence", explanation: "When one single device combines a camera, music player, GPS map, and web browser." },
    ],
  },
  care: {
    title: "Global Cloud & Transformers",
    discipline: "Cloud & AI",
    badge: "Historical milestone",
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
    title: "mRNA, AlphaFold & James Webb",
    discipline: "Science & Space",
    badge: "Historical milestone",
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
    description:
      "Multimodal AI assistants and open-weights models meet digital accessibility mandates (EAA 2025), making coding, translation, and inclusive design accessible to everyone in 2026.",
    simpleDescription:
      "In 2023–2026, AI helps people write, translate, and learn while websites add audio guides, subtitles, and readable contrast for all visitors.",
    brief: "Technology in 2026 is measured not only by speed, but by who it includes.",
    idea: "Combining open AI companions with built-in voice narration, captions, and low-bandwidth 2D views.",
    result: "The launchpad from which La Nuit de l'Info 2026 builders imagine the next twenty years.",
    glossary: [
      { term: "Open-weights model", explanation: "An AI model whose learned parameters are published openly so researchers and students can inspect and adapt it." },
    ],
  },
  energy: {
    title: "Solar Surge & Sodium-Ion Grids",
    discipline: "Clean energy",
    badge: "2046 Projection",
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
    description:
      "Digital climate twins guide cities in replacing heat-trapping asphalt with permeable sponge streets, shaded tree corridors, and reopened rivers — cooling summers by up to 5°C.",
    simpleDescription:
      "3D weather simulations help cities replace hot concrete with trees, cool parks, and ground that soaks up heavy rain safely.",
    brief: "Extreme summer heat and flash floods push 2030s cities to unseal impervious pavement.",
    idea: "Mapping every street in climate digital twins to prioritize shade canopies and water-absorbing soil.",
    result: "Cooler, flood-resilient neighborhoods designed safely for children and elders.",
  },
  bioclimatic: {
    title: "Green Steel, Bio-Homes & Fusion",
    discipline: "Decarbonized industry",
    badge: "2046 Projection",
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
    title: "Eco-Robotics & Soil Healing",
    discipline: "Robotics & Ecology",
    badge: "2046 Projection",
    description:
      "Lightweight solar field robots weed mechanically without chemical herbicides while bio-acoustic sensors track returning pollinators and birds across rural watersheds.",
    simpleDescription:
      "Small solar robots carefully clear weeds without chemicals and listen to bees and birds so farms and nature thrive together.",
    brief: "Heavy tractors compact living soils while chemical sprays harm bees and groundwater.",
    idea: "Autonomous lightweight eco-robots guided by vision and acoustic biodiversity monitoring.",
    result: "Fertile soils, healthier harvests, and spared rural workers.",
  },
  education: {
    title: "Precision CRISPR & Zero Barriers",
    discipline: "Health & Access",
    badge: "2046 Projection",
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
    title: "Lunar Labs & Shared Horizon 2046",
    discipline: "Space & Future 2046",
    badge: "2046 Finale",
    description:
      "International research bases at the lunar south pole pioneer 100% closed-loop water and energy recycling — returning circular technology to protect Earth.",
    simpleDescription:
      "By 2046, scientists work together on the Moon and master zero-waste recycling systems that help take care of Earth back home.",
    brief: "From the 2007 iPhone to 2046, forty years prove technology shines brightest when it serves human solidarity.",
    idea: "Treating space research as a closed-loop sustainability lab benefiting life on Earth.",
    result: "Now it is our turn at La Nuit de l'Info 2026 to build the first prototypes.",
  },
};

const arWorks: Record<string, LocalizedWorkPatch> = {
  knowledge: {
    title: "التحول إلى اللمس",
    discipline: "الحوسبة المحمولة",
    badge: "محطة تاريخية",
    description:
      "قبل 2007 سادت لوحات المفاتيح الفعلية (نوكيا، موتورولا، بلاك بيري)، ثم حوّل إطلاق آيفون الأول 2007 ومتجر التطبيقات وأندرويد 2008 الهاتف إلى حاسوب جيب.",
    simpleDescription:
      "بين 2006 و2008 تحولت الهواتف ذات الأزرار إلى شاشات لمس وتطبيقات، ليصبح الهاتف حاسوباً صغيراً في الجيب.",
    brief: "كانت الهواتف تعتمد على الأزرار للمكالمات والرسائل النصية فقط.",
    idea: "جمع الشاشات اللمسية المتعددة مع متاجر التطبيقات المفتوحة للمطورين.",
    result: "بداية عصر التطبيقات والحوسبة المحمولة للجميع.",
  },
  commons: {
    title: "نقطة التحول الجماهيرية",
    discipline: "الانتشار الواسع",
    badge: "محطة تاريخية",
    description:
      "بقيادة آيفون 4 وسلسلة سامسونج جالاكسي S، تجاوزت الهواتف الذكية الهواتف التقليدية لتصل لنحو 50% امتلاكاً في أمريكا الشمالية وأوروبا وآسيا بحلول 2013.",
    simpleDescription:
      "بين 2010 و2013 أصبحت الهواتف الذكية أكثر انتشاراً من الهواتف القديمة في معظم المنازل.",
    brief: "تطورت الشاشات والشبكات السريعة 3G/4G بسرعة كبيرة.",
    idea: "دمج التصوير والإنترنت والرسائل الفورية في أجهزة يومية سهلة.",
    result: "تفوق مبيعات الهواتف الذكية عالمياً لأول مرة نحو عام 2013.",
  },
  planet: {
    title: "الانتشار العالمي الشامل",
    discipline: "مجتمع متصل",
    badge: "محطة تاريخية",
    description:
      "أدت هواتف أندرويد الاقتصادية إلى انتشار الأغلبية في أفريقيا والدول النامية، وبحلول 2016 استبدل الهاتف مشغلات MP3 والكاميرات وGPS وتفوق على الحواسيب المكتبية.",
    simpleDescription:
      "بحلول 2016 استبدلت الهواتف ميسورة التكلفة الكاميرا ومشغل الموسيقى والخرائط وأصبحت البوابة الأولى للإنترنت.",
    brief: "كان لابد أن يصبح الهاتف الذكي متاحاً بتكلفة منخفضة في كل قارة.",
    idea: "توفير أجهزة أندرويد اقتصادية تدمج الدفع والخرائط والتعليم عبر الجوال.",
    result: "تفوق تصفح الإنترنت عبر الهاتف على الحاسوب المكتبي عالمياً عام 2016.",
  },
  care: {
    title: "السحابة ومعمارية المحولات",
    discipline: "السحابة والذكاء الاصطناعي",
    badge: "محطة تاريخية",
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
    description:
      "تتلاقى النماذج اللغوية والمفتوحة مع قوانين الإتاحة الرقمية (EAA 2025) لجعل البرمجة والترجمة والمتاحف متاحة لجميع الناس عام 2026.",
    simpleDescription:
      "في 2023–2026 يساعد الذكاء الاصطناعي في الترجمة والتعلم بينما تصبح المواقع أسهل للقراءة والاستماع للجميع.",
    brief: "لم يعد نجاح التكنولوجيا يُقاس بالسرعة فقط، بل بمن تشمله.",
    idea: "دمج المساعدات الذكية مع القراءة الصوتية والترجمة ووضع الاقتصاد في الإنترنت.",
    result: "نقطة الانطلاق لطلاب ليلة المعلوميات 2026 لتصميم المستقبل.",
  },
  energy: {
    title: "الطاقة الشمسية وبطاريات الصوديوم",
    discipline: "طاقة نظيفة",
    badge: "رؤية 2046",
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
    description:
      "تطوّر المحطات العلمية الدولية عند القطب الجنوبي للقمر أنظمة إعادة تدوير كاملة للماء والطاقة تعود فائدتها لحماية الأرض.",
    simpleDescription:
      "بحلول 2046 يتعاون العلماء على القمر في مختبرات بلا هدر، وتُستخدم ابتكاراتهم لحماية كوكب الأرض.",
    brief: "من أول هاتف ذكي عام 2007 إلى 2046: التكنولوجيا تزدهر بالتعاون.",
    idea: "جعل أبحاث الفضاء مختبراً للاقتصاد الدائري لصالح الحياة على الأرض.",
    result: "الآن يبدأ دورنا في ليلة المعلوميات 2026 لصناعة الخطوة الأولى.",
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
          description: patch.description,
          simpleDescription: patch.simpleDescription,
          brief: patch.brief,
          idea: patch.idea,
          result: patch.result,
          glossary: patch.glossary ?? w.glossary,
        }
      : w;

  if (lang === "en") {
    return {
      ...base,
      eyebrow: "LA NUIT DE L'INFO 2026 · 20TH EDITION · 2006 — 2046",
      brand: "Museum of Possibilities",
      heading: "Humanity's Achievements",
      intro:
        "Projected to 2046 through a single prompt, we brought back twelve rooms of inventions, happy accidents, and hopeful futures.",
      enterLabel: "Enter the museum",
      rooms: [
        "2006 — 2016 · Mobile & Touchscreen Era",
        "2016 — 2026 · Cloud, Science & AI",
        "2026 — 2036 · Energy & Living Cities",
        "2036 — 2046 · Robotics, Health & Space",
      ],
      epochs: [
        {
          id: "2006-2016",
          range: "2006 — 2016",
          title: "Mobile & Touchscreen Shift",
          subtitle: "From physical keypads to global smartphone ubiquity",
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
      about: {
        ...base.about,
        heading: "About this museum",
        statement:
          "A museum open to everyone, connecting real breakthroughs from 2006–2025 with hopeful futures up to 2046.",
        paragraphs: [
          "Created for the 20th edition of La Nuit de l'Info (December 3–4, 2026), this museum pairs real historical milestones through 2025 with imagined projections from 2026 to 2046.",
          "Built with lightweight WebGL2 and zero heavy dependencies, it organizes each decade into its own themed room behind sliding doors, with audio narration, captions, plain language, and an instant 2D eco view.",
        ],
        facts: [
          { label: "Event", value: "La Nuit de l'Info 2026 (20th edition)" },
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
          { title: "Room I · 2006 — 2016 · Mobile Shift", price: "Exhibits 01–03", description: "Touchscreen revolution (2007–2008), 50% smartphone tipping point (2010–2013), and global mobile ubiquity (2014–2016)." },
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
        emailPlaceholder: "team@nuitdelinfo.org",
        projectLabel: "Achievement or projection",
        projectPlaceholder: "Describe the invention, period (2006–2046), and why it inspires you...",
        submitLabel: "Save to archive",
        sendingLabel: "Saving...",
        sentLabel: "Saved to archive",
        errorLabel: "Try again",
      },
    };
  }

  // Arabic ("ar")
  return {
    ...base,
    eyebrow: "ليلة المعلوميات 2026 · النسخة العشرون · 2006 — 2046",
    brand: "متحف الممكنات",
    heading: "إنجازات الإنسانية",
    intro:
      "بعد رحلة خاطفة إلى عام 2046، عدنا باثنتي عشرة قاعة تروي الابتكارات والاكتشافات والمستقبل الذي نستطيع بناءه معاً.",
    enterLabel: "الدخول إلى المتحف",
    rooms: [
      "2006 — 2016 · ثورة الهواتف واللمس",
      "2016 — 2026 · السحابة والعلوم والذكاء",
      "2026 — 2036 · الطاقة والمدن الحيّة",
      "2036 — 2046 · الروبوتات والطب والفضاء",
    ],
    epochs: [
      {
        id: "2006-2016",
        range: "2006 — 2016",
        title: "ثورة الهواتف واللمس",
        subtitle: "من لوحات المفاتيح الفعلية إلى انتشار الهواتف الذكية عالمياً",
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
    about: {
      ...base.about,
      heading: "عن المتحف",
      statement:
        "متحف مفتوح للجميع يربط إنجازات 2006–2025 برؤى مستقبلية ملهمة حتى عام 2046.",
      paragraphs: [
        "أُنشئ هذا المتحف للنسخة العشرين من ليلة المعلوميات 2026، ليجمع بين محطات تاريخية حقيقية وتصورات مستقبلية من 2026 إلى 2046.",
        "كل عقد زمني يمتلك قاعة بتصميم خاص تفصلها أبواب تفاعلية، مع دعم كامل للقراءة الصوتية والترجمة والوضع الاقتصادي ثنائي الأبعاد.",
      ],
      facts: [
        { label: "الحدث", value: "ليلة المعلوميات 2026 (النسخة 20)" },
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
        { title: "القاعة 1 · 2006 — 2016 · ثورة الهواتف", price: "الأعمال 01–03", description: "التحول إلى اللمس (2007–2008)، تجاوز الهواتف التقليدية (2013)، والانتشار العالمي الشامل (2016)." },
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
      emailPlaceholder: "team@nuitdelinfo.org",
      projectLabel: "الإنجاز أو الفكرة",
      projectPlaceholder: "صف الفكرة والفترة الزمنية ولماذا تلهم المستقبل...",
      submitLabel: "حفظ في الأرشيف",
      sendingLabel: "جارٍ الحفظ...",
      sentLabel: "تم الحفظ بنجاح",
      errorLabel: "أعد المحاولة",
    },
  };
}
