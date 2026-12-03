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
    title: "Shared Knowledge",
    discipline: "Knowledge",
    badge: "Historical milestone",
    description:
      "When the whole world fits in a pocket and anyone can learn, share, and contribute.",
    simpleDescription:
      "Thanks to the internet and phones, millions of people began sharing free encyclopedias and lessons with anyone on Earth.",
    brief: "In 2006, the web turned participatory: knowledge stopped flowing in only one direction.",
    idea: "Millions of volunteers documented, translated, and checked shared knowledge openly.",
    result: "A living common memory that fueled science and learning for decades.",
    glossary: [
      { term: "Open protocols", explanation: "Public rules that let any computer or phone talk to another without paying a gatekeeper." },
    ],
  },
  commons: {
    title: "Digital Commons",
    discipline: "Open source",
    badge: "Historical milestone",
    description:
      "Software building blocks built together became the invisible foundation of modern science and the web.",
    simpleDescription:
      "Programmers decided to share their code for free so students, doctors, and small teams could build faster together.",
    brief: "Instead of rebuilding basic tools in secret, developers published shared open-source foundations.",
    idea: "Any student or small lab could stand on the shoulders of thousands of collaborators.",
    result: "A culture of open sharing that accelerated innovation far beyond software.",
    glossary: [
      { term: "Open source", explanation: "Software whose recipe is public so everyone can inspect, fix, and reuse it." },
    ],
  },
  planet: {
    title: "A Networked Planet",
    discipline: "Cooperation",
    badge: "Historical milestone",
    description:
      "Seeing the world differently together: shared maps, open data, and collective emergency response.",
    simpleDescription:
      "Citizens around the world used shared maps on their phones to help rescue teams and protect nature faster.",
    brief: "In climate and humanitarian crises, isolated data slowed down local help.",
    idea: "Communities connected local observations onto open maps usable by responders and scientists.",
    result: "Proof that lightweight, shared infrastructure transforms mutual aid worldwide.",
  },
  care: {
    title: "Science That Unites",
    discipline: "Health & Science",
    badge: "Historical milestone",
    description:
      "Discoveries placed at everyone's service through real-time sharing of sequences and open research.",
    simpleDescription:
      "Scientists from every country shared their medical research right away so treatments could be created in record time.",
    brief: "A global health crisis tested how fast science could collaborate across borders.",
    idea: "Publishing core data immediately allowed labs everywhere to build life-saving vaccines.",
    result: "Clear proof that open science saves lives and redefines discovery.",
    glossary: [
      { term: "mRNA", explanation: "A temporary biological message that teaches our cells how to defend against a virus." },
    ],
  },
  "climate-watch": {
    title: "Climate Sentinels",
    discipline: "Ecology",
    badge: "Historical milestone",
    description:
      "Continuously measuring oceans, forests, and the atmosphere to guide public decisions.",
    simpleDescription:
      "Satellites and ocean buoys watch Earth's temperature and forests every day so cities can protect people and nature.",
    brief: "We can only protect what we understand clearly and transparently.",
    idea: "Combining free satellite imagery with local sensors made ecosystem changes visible to all.",
    result: "Open climate dashboards accessible to towns, farmers, and schools.",
  },
  creation: {
    title: "Creating with Intelligence",
    discipline: "Artificial intelligence",
    badge: "Historical milestone",
    description:
      "New tools, new questions: amplifying human imagination while keeping human judgment at the center.",
    simpleDescription:
      "Smart computer assistants began helping people draw, translate, and learn — while humans stay in charge of choices.",
    brief: "Artificial intelligence entered everyday studios, classrooms, and labs.",
    idea: "Designing AI as a verifiable, energy-conscious companion rather than an opaque black box.",
    result: "The exact threshold of 2026: choosing what future these tools should serve.",
  },
  energy: {
    title: "Energy in Common",
    discipline: "Energy",
    badge: "2046 Projection",
    description:
      "Neighborhoods generate, store, and share clean solar energy guided by local communities.",
    simpleDescription:
      "In 2046, neighbors connect their solar roofs together so everyone has clean electricity even when clouds pass.",
    brief: "By 2046, energy is no longer only distant: every rooftop and block is a cooperative partner.",
    idea: "Smart neighborhood micro-grids balance solar surpluses, transit, and home needs in real time.",
    result: "Lower bills, resilience against blackouts, and communities steering their own power.",
    glossary: [
      { term: "Micro-grid", explanation: "A small neighborhood electricity network that can share power locally and stay lit on its own." },
    ],
  },
  cities: {
    title: "The Living City",
    discipline: "Urbanism",
    badge: "2046 Projection",
    description:
      "Making room for life: streets become cool green corridors and shared neighborhood gardens.",
    simpleDescription:
      "Hot asphalt streets are replaced by trees, cool water paths, and shady gardens where children and elders meet safely.",
    brief: "Facing hotter summers in the 2030s, solid concrete gives way to breathable ground.",
    idea: "Cities reopen buried streams, shade facades with plants, and design cool spaces for every age.",
    result: "Neighborhoods up to 5°C cooler in summer where public space feels welcoming again.",
  },
  bioclimatic: {
    title: "Bioclimatic Habitats",
    discipline: "Architecture",
    badge: "2046 Projection",
    description:
      "Frugal, nature-inspired buildings that capture winter sun and shade themselves in summer.",
    simpleDescription:
      "Homes built from natural earth and wood stay warm in winter and cool in summer without wasting energy.",
    brief: "Building without exhausting quarries or overusing air conditioning becomes standard in the 2030s.",
    idea: "Combining local bio-based materials with passive solar geometry.",
    result: "Healthy, repairable, sunlit spaces — the very inspiration for this museum's skylights.",
  },
  regeneration: {
    title: "Regenerating Landscapes",
    discipline: "Regeneration",
    badge: "2046 Projection",
    description:
      "Healing ecosystems: technology listens to living soil and pollinators to help restore them.",
    simpleDescription:
      "Farmers and scientists use gentle sound sensors to listen for bees and birds and bring tired farmland back to life.",
    brief: "Exhausted soils and rivers recover when fieldwork meets frugal technology.",
    idea: "Acoustic sensors track returning wildlife and guide where hedgerows and wetlands are planted.",
    result: "Thriving countrysides that hold rainwater and nourish communities sustainably.",
  },
  education: {
    title: "Knowledge Without Borders",
    discipline: "Accessibility",
    badge: "2046 Projection",
    description:
      "Education natively accessible in every language and adapted to every sensory or cognitive need.",
    simpleDescription:
      "Every school and museum works in your language, reads aloud, shows subtitles, and adapts to how you learn best.",
    brief: "By 2046, nobody is left outside knowledge by language, sight, hearing, or slow hardware.",
    idea: "Every course and museum automatically adapts to keyboard, voice, contrast, and pace.",
    result: "An entire generation able to learn, create, and participate on equal footing.",
  },
  horizon: {
    title: "A Future to Share",
    discipline: "Horizon 2046",
    badge: "2046 Projection",
    description:
      "Progress is measured not by how much we accumulate, but by what it makes possible for everyone.",
    simpleDescription:
      "The biggest success of 2046 is simple: people working together so everyone can live well and protect the planet.",
    brief: "Despite hard moments between 2026 and 2046, humanity found smarter ways to thrive.",
    idea: "Connecting the energy of 2026 students to the breakthroughs of 2046.",
    result: "Now it is our turn to imagine, build, and share what comes next.",
  },
};

const arWorks: Record<string, LocalizedWorkPatch> = {
  knowledge: {
    title: "المعرفة المشتركة",
    discipline: "المعرفة",
    badge: "محطة تاريخية",
    description: "عندما يصبح العالم في متناول اليد ويستطيع الجميع التعلّم والمشاركة.",
    simpleDescription: "بفضل الإنترنت والهواتف، بدأ الملايين بمشاركة الموسوعات والدروس مجاناً مع كل الناس.",
    brief: "في عام 2006 أصبح الويب تشاركياً ولم تعد المعرفة تسير في اتجاه واحد.",
    idea: "ساهم ملايين المتطوعين في توثيق المعرفة وترجمتها وإتاحتها للجميع.",
    result: "ذاكرة جماعية حيّة مهّدت للتعاون العلمي والإنساني.",
  },
  commons: {
    title: "المشاع الرقمي المفتوح",
    discipline: "البرمجيات الحرة",
    badge: "محطة تاريخية",
    description: "أدوات برمجية بُنيت بشكل جماعي فأصبحت الأساس الخفي للبحث العلمي والويب.",
    simpleDescription: "شارك المبرمجون شيفراتهم مجاناً ليتمكن الطلاب والأطباء من البناء بسرعة معاً.",
    brief: "بدلاً من إخفاء الأدوات الأساسية، اختار المطورون نشرها برخص مفتوحة.",
    idea: "كل طالب أو مختبر صغير يمكنه البناء فوق عمل آلاف المتعاونين.",
    result: "ثقافة عطاء تقني سرّعت الابتكار في كل المجالات.",
  },
  planet: {
    title: "كوكب مترابط",
    discipline: "التعاون",
    badge: "محطة تاريخية",
    description: "خرائط تشاركية وبيانات مفتوحة تساعد المجتمعات على الاستجابة السريعة للأزمات.",
    simpleDescription: "استخدم الناس خرائط مشتركة لمساعدة فرق الإنقاذ وحماية الطبيعة بسرعة أكبر.",
    brief: "خلال الأزمات المناخية والإنسانية لم تعد البيانات المعزولة تكفي.",
    idea: "ربط الملاحظات المحلية في خرائط مفتوحة للباحثين والمسعفين.",
    result: "بنية رقمية خفيفة ومشتركة تعزز التكافل العالمي.",
  },
  care: {
    title: "علم يجمعنا",
    discipline: "الصحة والعلوم",
    badge: "محطة تاريخية",
    description: "اكتشافات طبية في خدمة الجميع بفضل المشاركة الفورية للبيانات العلمية.",
    simpleDescription: "تشارك العلماء أبحاثهم فوراً عبر الحدود لإيجاد علاجات تنقذ الأرواح في وقت قياسي.",
    brief: "اختبرت أزمة صحية عالمية قدرة المختبرات على التعاون بلا حدود.",
    idea: "نشر البيانات الأساسية مباشرة مكّن الباحثين حول العالم من تطوير اللقاحات بسرعة.",
    result: "دليل واضح على أن العلم المفتوح ينقذ الأرواح.",
  },
  "climate-watch": {
    title: "حراس المناخ",
    discipline: "البيئة",
    badge: "محطة تاريخية",
    description: "مراقبة مستمرة للمحيطات والغابات والغلاف الجوي لإنارة القرارات العامة.",
    simpleDescription: "تراقب الأقمار الصناعية والبحار حرارة الأرض يومياً لمساعدة المدن على حماية الطبيعة والناس.",
    brief: "لا يمكننا حماية ما لا نفهمه بدقة وشفافية.",
    idea: "دمج صور الفضاء المجانية مع حساسات الميدان لمتابعة تغير النظم البيئية.",
    result: "لوحات مناخية مفتوحة للمدن والمزارعين والمدارس.",
  },
  creation: {
    title: "الإبداع مع الذكاء",
    discipline: "الذكاء الاصطناعي",
    badge: "محطة تاريخية",
    description: "أدوات جديدة توسّع خيال الإنسان مع بقاء القرار والتمييز بيد البشر.",
    simpleDescription: "أصبحت البرامج الذكية تساعد الناس في الرسم والترجمة والتعلم، بينما يبقى الإنسان صاحب القرار.",
    brief: "دخل الذكاء الاصطناعي الحياة اليومية للباحثين والطلاب.",
    idea: "تطوير ذكاء اصطناعي موثوق ومقتصد في الطاقة يخدم الإنسان.",
    result: "نقطة الانطلاق نحو 2046: أن نختار ما يجب أن تخدمه هذه الأدوات.",
  },
  energy: {
    title: "طاقة مشتركة",
    discipline: "الطاقة",
    badge: "رؤية 2046",
    description: "أحياء تنتج وتخزّن وتتقاسم طاقتها النظيفة بذكاء وتضامن.",
    simpleDescription: "في عام 2046 تتصل الألواح الشمسية فوق البيوت ليتقاسم الجيران الكهرباء النظيفة دائماً.",
    brief: "لم تعد الطاقة تأتي من بعيد فقط، بل أصبح كل حي منتجاً ومتضامناً.",
    idea: "شبكات محلية ذكية توازن بين الفائض الشمسي واحتياجات السكان.",
    result: "تكاليف أقل وقدرة أكبر على الصمود واستقلالية محلية.",
  },
  cities: {
    title: "المدينة الحيّة",
    discipline: "العمران",
    badge: "رؤية 2046",
    description: "شوارع تتحول إلى ممرات خضراء منعشة وحدائق مفتوحة للجميع.",
    simpleDescription: "تُزرع الأشجار وتُفتح الممرات المائية في الشوارع لتبقى المدن باردة وجميلة للجميع.",
    brief: "أمام موجات الحر الشديدة، يترك الإسفلت مكانه لتربة تتنفس.",
    idea: "إعادة فتح الأنهار وتظليل الواجهات وتصميم فضاءات مريحة لكل الأعمار.",
    result: "مدن أبرد صيفاً وأكثر إنسانية وتلاقياً.",
  },
  bioclimatic: {
    title: "مبانٍ متناغمة مع المناخ",
    discipline: "العمارة",
    badge: "رؤية 2046",
    description: "مبانٍ مقتصدة تلتقط شمس الشتاء وتظلل نفسها في الصيف بشكل طبيعي.",
    simpleDescription: "بيوت مبنية من الطين والخشب الطبيعي تبقى دافئة شتاءً وباردة صيفاً بدون هدر للطاقة.",
    brief: "البناء دون استنزاف الموارد يصبح القاعدة في ثلاثينيات القرن.",
    idea: "الجمع بين المواد المحلية والهندسة الشمسية الهادئة.",
    result: "مساكن صحية ومشرقة ألهمت قاعات هذا المتحف.",
  },
  regeneration: {
    title: "إحياء الطبيعة",
    discipline: "الإحياء البيئي",
    badge: "رؤية 2046",
    description: "تكنولوجيا لطيفة تستمع للتربة والكائنات الحية لمساعدة النظم البيئية على التعافي.",
    simpleDescription: "يستمع الباحثون والمزارعون لأصوات الطيور والنحل بحساسات دقيقة لإعادة الحياة للأرض.",
    brief: "تستعيد التربة والأنهار عافيتها عندما يلتقي العمل الميداني بالتقنية الهادئة.",
    idea: "حساسات صوتية تتابع عودة التنوع الحيوي وتوجه عمليات التشجير.",
    result: "أرياف غنية بالماء والحياة والغذاء المستدام.",
  },
  education: {
    title: "معرفة بلا حدود",
    discipline: "إمكانية الوصول",
    badge: "رؤية 2046",
    description: "تعليم متاح بكل اللغات ومتكيّف مع كل الاحتياجات البصرية والسمعية والحركية.",
    simpleDescription: "كل مدرسة ومتحف يعمل بلغتك، ويقرأ النصوص صوتياً، ويعرض الترجمة ويتكيف مع احتياجاتك.",
    brief: "في عام 2046 لا يُحرم أحد من العلم بسبب اللغة أو الإعاقة أو ضعف الإنترنت.",
    idea: "تصميم الواجهات لتتكيّف تلقائياً مع لوحة المفاتيح والصوت والتباين.",
    result: "جيل كامل يتعلّم ويبدع على قدم المساواة.",
  },
  horizon: {
    title: "مستقبل نتقاسمه",
    discipline: "أفق 2046",
    description: "لا يُقاس التقدّم بكثرة الأشياء، بل بما يتيحه للجميع من كرامة وأمل.",
    badge: "رؤية 2046",
    simpleDescription: "أجمل نجاح في 2046 بسيط: أن نتعاون جميعاً لنعيش بسلام ونحمي كوكبنا.",
    brief: "رغم التحديات الصعبة، وجدت البشرية طريقاً أذكى للنمو المشترك.",
    idea: "ربط حماس طلاب 2026 بما رأيناه من حلول في 2046.",
    result: "الآن دورنا لنتخيل ونبني ما يأتي بعد ذلك.",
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
        "2006 — 2016 · Vintage Web Studio",
        "2016 — 2026 · Cloud & AI Hub",
        "2026 — 2036 · Bio-Digital Sanctuary",
        "2036 — 2046 · Robotic & Quantum Horizon",
      ],
      epochs: [
        {
          id: "2006-2016",
          range: "2006 — 2016",
          title: "Vintage Web Studio",
          subtitle: "Oak parquet, CRT terminal, brass orrery & open knowledge",
          accent: "#F5A623",
          surface: "#DDD6C8",
        },
        {
          id: "2016-2026",
          range: "2016 — 2026",
          title: "Cloud & AI Hub",
          subtitle: "Server racks, cyan telemetry grid & open science",
          accent: "#38BDF8",
          surface: "#4C6994",
        },
        {
          id: "2026-2036",
          range: "2026 — 2036",
          title: "Bio-Digital Sanctuary",
          subtitle: "Rammed earth, helical timber canopy & solar micro-grids",
          accent: "#4ADE80",
          surface: "#5C8374",
        },
        {
          id: "2036-2046",
          range: "2036 — 2046",
          title: "Robotic & Quantum Horizon",
          subtitle: "Articulated robotic sentinels, levitating gyroscope & 2046 vision",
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
          { title: "Room I · 2006 — 2016 · Dawn of the Web", price: "Exhibits 01–03", description: "Sunlit stone & early web grid: shared knowledge, open source, and citizen mapping." },
          { title: "Room II · 2016 — 2026 · Science & AI", price: "Exhibits 04–06", description: "Cobalt slate & cyan glow: open science, orbital climate monitors, and human-centered AI." },
          { title: "Room III · 2026 — 2036 · Bio Transition", price: "Exhibits 07–09", description: "Mineral sage & sunlit greenery: solar micro-grids, living cities, and bioclimatic homes." },
          { title: "Room IV · 2036 — 2046 · Bright Horizon", price: "Exhibits 10–12", description: "Luminous pearl & aurora gold: ecosystem healing, universal knowledge, and shared future." },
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
      "2006 — 2016 · استوديو الويب الكلاسيكي",
      "2016 — 2026 · مركز السحابة والذكاء",
      "2026 — 2036 · الملاذ البيئي الذكي",
      "2036 — 2046 · أفق الروبوتات والكم",
    ],
    epochs: [
      {
        id: "2006-2016",
        range: "2006 — 2016",
        title: "استوديو الويب الكلاسيكي",
        subtitle: "أرضية خشبية، شاشة CRT قديمة، إسطرلاب نحاسي والمعرفة المفتوحة",
        accent: "#F5A623",
        surface: "#DDD6C8",
      },
      {
        id: "2016-2026",
        range: "2016 — 2026",
        title: "مركز السحابة والذكاء",
        subtitle: "خوادم بيانات، شبكة قياس زرقاء، والعلوم المفتوحة",
        accent: "#38BDF8",
        surface: "#4C6994",
      },
      {
        id: "2026-2036",
        range: "2026 — 2036",
        title: "الملاذ البيئي الذكي",
        subtitle: "حجر طبيعي، أعمدة نباتية حلزونية وطاقة شمسية مشتركة",
        accent: "#4ADE80",
        surface: "#5C8374",
      },
      {
        id: "2036-2046",
        range: "2036 — 2046",
        title: "أفق الروبوتات والكم",
        subtitle: "حراس روبوتيون، جيروسكوب كمي معلق ومستقبل 2046 المشترك",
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
        { title: "القاعة 1 · 2006 — 2016", price: "الأعمال 01–03", description: "بدايات الويب المفتوح، البرمجيات الحرة والخرائط التشاركية." },
        { title: "القاعة 2 · 2016 — 2026", price: "الأعمال 04–06", description: "العلوم المفتوحة وأقمار المناخ والإبداع بالذكاء الاصطناعي." },
        { title: "القاعة 3 · 2026 — 2036", price: "الأعمال 07–09", description: "الشبكات الشمسية والمدينة الحيّة والعمارة المناخية." },
        { title: "القاعة 4 · 2036 — 2046", price: "الأعمال 10–12", description: "إحياء الطبيعة والتعليم المتاح والمستقبل المشترك." },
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
