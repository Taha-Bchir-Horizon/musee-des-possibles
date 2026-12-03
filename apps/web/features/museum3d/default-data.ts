import type {
  Museum3DConfig,
  Museum3DConfigOverrides,
  MuseumImage,
} from "./types";

const exhibitImg = (file: string, alt: string): MuseumImage => ({
  src: `/exhibits/${file}`,
  alt,
});

export const defaultMuseumConfig: Museum3DConfig = {
  theme: "futuristic",
  eyebrow: "LA NUIT DE L'INFO 2026 · 20e ÉDITION · 2006 — 2046",
  brand: "Musée des Possibles",
  heading: "Les réussites de l'Humanité",
  intro:
    "Projetés en 2046 le temps d'un prompt, nous en avons rapporté douze salles d'inventions, de hasards heureux et de futurs désirables.",
  enterLabel: "Entrer dans le musée",
  rooms: [
    "2006 — 2016 · Atelier Vintage Web",
    "2016 — 2026 · Hub Cloud & IA",
    "2026 — 2036 · Sanctuaire Bio-Numérique",
    "2036 — 2046 · Horizon Robotique & Quantique",
  ],
  epochs: [
    {
      id: "2006-2016",
      range: "2006 — 2016",
      title: "Atelier Vintage Web",
      subtitle: "Parquet bois, poste CRT 2006, archives papier & savoirs libres",
      accent: "#F5A623",
      surface: "#DDD6C8",
    },
    {
      id: "2016-2026",
      range: "2016 — 2026",
      title: "Hub Cloud & IA",
      subtitle: "Baies serveurs cyan, anneau orbital & recherche ouverte",
      accent: "#38BDF8",
      surface: "#4C6994",
    },
    {
      id: "2026-2036",
      range: "2026 — 2036",
      title: "Sanctuaire Bio-Numérique",
      subtitle: "Pierre naturelle, hélice végétale, bois & micro-réseaux solaires",
      accent: "#4ADE80",
      surface: "#5C8374",
    },
    {
      id: "2036-2046",
      range: "2036 — 2046",
      title: "Horizon Robotique 2046",
      subtitle: "Sentinelles robotiques, gyroscope quantique & futur collectif",
      accent: "#F4CA5E",
      surface: "#A9BCE0",
    },
  ],
  closing: "L'avenir est une œuvre collective — 2006 · 2046",
  walkSpeed: 1,
  colors: {
    wall: "#5E759E",
    floor: "#2C3D5E",
    stone: "#8EA4CA",
    frame: "#0F172A",
    accent: "#F4CA5E",
    paper: "#0D162C",
    ink: "#EEF4FF",
    primary: "#F4CA5E",
    primaryInk: "#091022",
    border: "rgba(94, 234, 212, 0.28)",
  },
  labels: {
    home: "Musée 3D",
    collection: "Collection",
    about: "À propos",
    services: "Parcours",
    journal: "Carnet 2046",
    contact: "Contribuer",
    menu: "Menu",
    sheetClose: "Fermer",
    plan: "Plan des quatre époques",
    viewWork: "Ouvrir l'archive",
    visitWork: "Explorer l'archive",
    previous: "Précédent",
    next: "Suivant",
    brief: "Le contexte",
    idea: "L'étincelle",
    result: "Ce qui reste",
    client: "Élan collectif",
    discipline: "Thématique",
    year: "Période",
    role: "Statut",
    materials: "Médium",
    size: "Portée",
    madeIn: "Origine",
    collectionHeading: "La collection 2006 — 2046",
    collectionIntro:
      "Douze œuvres réparties dans quatre salles d'époque (une salle tous les dix ans), reliées par des portes coulissantes.",
    journalHeading: "Carnet du futur",
    journalIntro:
      "Quatre notes griffonnées à notre retour de 2046, avant que les souvenirs du voyage ne s'effacent.",
    journalBack: "Retour au carnet",
  },
  extraLinks: [],
  projects: [
    {
      id: "knowledge",
      slug: "le-savoir-partage",
      title: "Le savoir partagé",
      client: "Web participatif & communs",
      discipline: "Connaissance",
      year: "2006 — 2010",
      badge: "Repère historique",
      role: "Archive fondatrice",
      materials: "Protocoles ouverts, encyclopédies libres",
      size: "Planétaire",
      madeIn: "Place publique numérique",
      description:
        "Quand le monde entier tient dans une poche et que chacun peut apprendre, raconter et contribuer.",
      simpleDescription:
        "Grâce à Internet et aux téléphones, tout le monde a pu lire des encyclopédies gratuites, apprendre et partager ses idées avec la planète entière.",
      glossary: [
        { term: "Protocoles ouverts", explanation: "Règles publiques et gratuites qui permettent à tous les ordinateurs de communiquer ensemble." },
      ],
      brief:
        "Au moment où naît la Nuit de l'Info en 2006, le web devient participatif : l'information cesse de circuler à sens unique.",
      idea: "Des millions d'anonymes documentent, traduisent et vérifient ensemble un savoir accessible gratuitement à tous.",
      result:
        "Une mémoire commune vivante qui pose les bases de la coopération scientifique et citoyenne des décennies suivantes.",
      image: exhibitImg("01-savoir-partage.svg", "Le savoir partagé"),
      gallery: [
        exhibitImg("01-savoir-partage.svg", "Le savoir partagé — schéma orbital"),
        exhibitImg("02-communs-numeriques.svg", "Architecture des communs ouverts"),
      ],
    },
    {
      id: "commons",
      slug: "les-communs-ouverts",
      title: "Les communs ouverts",
      client: "Communautés open source",
      discipline: "Logiciel libre",
      year: "2008 — 2012",
      badge: "Repère historique",
      role: "Archive fondatrice",
      materials: "Code libre, licences partagées",
      size: "Mondiale",
      madeIn: "Ateliers & campus",
      description:
        "Des briques logicielles construites en commun deviennent le socle invisible de la recherche et du web.",
      simpleDescription:
        "Des informaticiens ont choisi de partager gratuitement leurs recettes de programmes pour que les écoles, les médecins et les petites équipes avancent plus vite ensemble.",
      glossary: [
        { term: "Open source", explanation: "Un programme dont le code est public pour que chacun puisse l'étudier, l'améliorer et le réutiliser." },
      ],
      brief:
        "Plutôt que de réinventer chaque outil en secret, des développeurs choisissent de publier leurs découvertes sous licences libres.",
      idea: "Un étudiant, un laboratoire ou une petite équipe peut s'appuyer sur le travail collectif de milliers de pairs.",
      result:
        "Une culture du don technique et de la revue ouverte qui accélère l'innovation bien au-delà de l'informatique.",
      image: exhibitImg("02-communs-numeriques.svg", "Les communs ouverts"),
      gallery: [
        exhibitImg("02-communs-numeriques.svg", "Structure des communs"),
        exhibitImg("03-planete-reseau.svg", "Réseau distribué"),
      ],
    },
    {
      id: "planet",
      slug: "une-planete-en-reseau",
      title: "Une planète en réseau",
      client: "Collectifs citoyens",
      discipline: "Coopération",
      year: "2011 — 2015",
      badge: "Repère historique",
      role: "Archive historique",
      materials: "Cartographie ouverte, capteurs citoyens",
      size: "Transfrontalière",
      madeIn: "Villes & territoires",
      description:
        "Voir le monde autrement, ensemble : cartes partagées, données ouvertes et réponses collectives aux urgences.",
      simpleDescription:
        "Des citoyens partout sur Terre ont dessiné des cartes communes sur leur téléphone pour aider plus vite les secours et protéger la nature.",
      brief:
        "Face aux crises climatiques et humanitaires, les données dispersées ne suffisent plus à agir rapidement.",
      idea: "Des collectifs relient leurs observations locales sur des cartes ouvertes utilisables par les secours et les chercheurs.",
      result:
        "La preuve qu'une infrastructure légère et partagée transforme l'entraide à l'échelle d'un continent.",
      image: exhibitImg("03-planete-reseau.svg", "Une planète en réseau"),
      gallery: [
        exhibitImg("03-planete-reseau.svg", "Topologie collaborative"),
        exhibitImg("05-observation-climat.svg", "Sentinelles environnementales"),
      ],
    },
    {
      id: "care",
      slug: "la-science-qui-rassemble",
      title: "La science qui rassemble",
      client: "Recherche ouverte",
      discipline: "Santé & Science",
      year: "2016 — 2020",
      badge: "Repère historique",
      role: "Archive historique",
      materials: "ARN messager, données génomiques ouvertes",
      size: "Internationale",
      madeIn: "Laboratoires coopératifs",
      description:
        "Des découvertes mises au service de toutes et tous grâce au partage immédiat des séquences et protocoles.",
      simpleDescription:
        "Des chercheurs de tous les pays ont partagé leurs découvertes médicales sans attendre pour soigner et protéger des millions de personnes.",
      glossary: [
        { term: "ARN messager", explanation: "Un message temporaire qui apprend à notre corps à se défendre contre un microbe." },
      ],
      brief:
        "Une crise sanitaire mondiale met à l'épreuve la capacité des équipes scientifiques à collaborer sans frontières.",
      idea: "Publier les données fondamentales en temps réel permet à des laboratoires du monde entier de concevoir des thérapies en un temps record.",
      result:
        "La démonstration éclatante que la science ouverte sauve des vies et redéfinit les délais de la recherche.",
      image: exhibitImg("04-science-rassemble.svg", "La science qui rassemble"),
      gallery: [
        exhibitImg("04-science-rassemble.svg", "Double hélice ouverte"),
        exhibitImg("06-creer-intelligence.svg", "Modélisation collaborative"),
      ],
    },
    {
      id: "climate-watch",
      slug: "sentinelles-du-climat",
      title: "Sentinelles du climat",
      client: "Observation spatiale & océanique",
      discipline: "Écologie",
      year: "2018 — 2022",
      badge: "Repère historique",
      role: "Archive historique",
      materials: "Satellites ouverts, bouées autonomes",
      size: "Orbitale",
      madeIn: "Agences & observatoires",
      description:
        "Mesurer la santé des océans, des forêts et de l'atmosphère en continu pour éclairer chaque décision publique.",
      simpleDescription:
        "Des satellites dans l'espace et des bouées en mer surveillent la température de la Terre chaque jour pour aider à protéger les forêts et les océans.",
      brief:
        "On ne peut protéger durablement que ce que l'on comprend avec finesse et transparence.",
      idea: "Croiser imagerie orbitale gratuite et relevés de terrain pour rendre visibles les évolutions du vivant.",
      result:
        "Des jumeaux climatiques accessibles aux collectivités, aux agriculteurs et aux écoles.",
      image: exhibitImg("05-observation-climat.svg", "Sentinelles du climat"),
      gallery: [
        exhibitImg("05-observation-climat.svg", "Radar atmosphérique"),
        exhibitImg("10-regenerer-paysages.svg", "Restauration des bassins"),
      ],
    },
    {
      id: "creation",
      slug: "creer-avec-lintelligence",
      title: "Créer avec l'intelligence",
      client: "Laboratoires & créateurs",
      discipline: "Intelligence artificielle",
      year: "2021 — 2025",
      badge: "Repère historique",
      role: "Tournant 2026",
      materials: "Modèles ouverts, outils d'assistance",
      size: "Universelle",
      madeIn: "Studios & universités",
      description:
        "De nouveaux outils, de nouvelles questions : amplifier l'imagination humaine tout en gardant le discernement.",
      simpleDescription:
        "Des assistants informatiques aident à traduire, dessiner et chercher des idées, tout en laissant toujours les humains décider.",
      brief:
        "L'intelligence artificielle entre dans le quotidien des équipes, des chercheurs et des étudiants.",
      idea: "Faire de l'IA un compagnon d'exploration frugal et vérifiable plutôt qu'une boîte noire opaque.",
      result:
        "Le seuil même d'où part notre voyage vers 2046 : choisir ce que ces outils doivent servir.",
      image: exhibitImg("06-creer-intelligence.svg", "Créer avec l'intelligence"),
      gallery: [
        exhibitImg("06-creer-intelligence.svg", "Réseaux d'idées"),
        exhibitImg("11-education-universelle.svg", "Transmission augmentée"),
      ],
    },
    {
      id: "energy",
      slug: "lenergie-en-commun",
      title: "L'énergie en commun",
      client: "Coopératives de quartier 2046",
      discipline: "Énergie",
      year: "2026 — 2030",
      badge: "Projection 2046",
      role: "Vision rapportée",
      materials: "Micro-réseaux solaires, stockage thermique",
      size: "Locale & fédérée",
      madeIn: "Quartiers pilotes",
      description:
        "Un quartier qui produit, stocke et partage son énergie propre, pilotée au plus près des habitants.",
      simpleDescription:
        "En 2046, les toits solaires d'un quartier sont reliés entre eux pour partager l'électricité propre entre voisins, même les jours sans soleil.",
      glossary: [
        { term: "Micro-réseau", explanation: "Un petit réseau électrique de quartier capable de produire et partager sa propre énergie." },
      ],
      brief:
        "En 2046, l'énergie n'est plus seulement un flux lointain : chaque toiture et chaque îlot devient producteur solidaire.",
      idea: "Des micro-réseaux intelligents équilibrent en temps réel surplus solaires, mobilité douce et besoins essentiels.",
      result:
        "Des factures divisées, une résilience face aux pannes et des communautés qui reprennent la main sur leurs ressources.",
      image: exhibitImg("07-energie-commun.svg", "L'énergie en commun"),
      gallery: [
        exhibitImg("07-energie-commun.svg", "Micro-réseau solaire"),
        exhibitImg("08-ville-vivante.svg", "Îlot urbain autonome"),
      ],
    },
    {
      id: "cities",
      slug: "la-ville-vivante",
      title: "La ville vivante",
      client: "Urbanistes & habitants",
      discipline: "Urbanisme",
      year: "2031 — 2035",
      badge: "Projection 2046",
      role: "Vision rapportée",
      materials: "Sols perméables, canopées rafraîchissantes",
      size: "Métropolitaine",
      madeIn: "Cités résilientes",
      description:
        "Faire de la place au vivant : les rues deviennent des corridors de fraîcheur et des jardins partagés.",
      simpleDescription:
        "Le bitume brûlant est remplacé par des arbres, de l'ombre, de l'eau et des jardins où les enfants et les grands-parents peuvent se promener au frais.",
      brief:
        "Face aux étés extrêmes des années 2030, le bitume minéral cède la place à des sols qui respirent.",
      idea: "Chaque quartier réouvre ses rivières enfouies, végétalise les façades et conçoit des îlots accessibles à tous les âges.",
      result:
        "Des villes plus calmes de 5 °C en plein été, où l'espace public redevient un lieu de rencontre.",
      image: exhibitImg("08-ville-vivante.svg", "La ville vivante"),
      gallery: [
        exhibitImg("08-ville-vivante.svg", "Tours végétales"),
        exhibitImg("09-architecture-frugale.svg", "Architecture bioclimatique"),
      ],
    },
    {
      id: "bioclimatic",
      slug: "habitats-bioclimatiques",
      title: "Habitats bioclimatiques",
      client: "Concours Lépine & bâtisseurs",
      discipline: "Architecture",
      year: "2033 — 2037",
      badge: "Projection 2046",
      role: "Vision rapportée",
      materials: "Terre crue imprimée, bois local, verre solaire",
      size: "Modulaire",
      madeIn: "Ateliers régionaux",
      description:
        "Des bâtiments sobres inspirés du biomimétisme qui captent la lumière d'hiver et s'ombragent d'eux-mêmes l'été.",
      simpleDescription:
        "Des maisons construites en terre et en bois qui gardent la chaleur en hiver et restent fraîches en été presque sans chauffage ni climatisation.",
      glossary: [
        { term: "Biomimétisme", explanation: "S'inspirer des solutions intelligentes de la nature pour concevoir nos objets et nos maisons." },
      ],
      brief:
        "Construire sans épuiser les carrières ni climatiser à outrance devient la norme architecturale des années 2035.",
      idea: "Allier matériaux biosourcés locaux, géométries solaires passives et capteurs basse consommation.",
      result:
        "Des logements sains, réparables et lumineux qui inspirent jusqu'aux coupoles de ce musée.",
      image: exhibitImg("09-architecture-frugale.svg", "Habitats bioclimatiques"),
      gallery: [
        exhibitImg("09-architecture-frugale.svg", "Coupole bioclimatique"),
        exhibitImg("museum-pavilion.svg", "Pavillon du musée"),
      ],
    },
    {
      id: "regeneration",
      slug: "regenerer-les-paysages",
      title: "Régénérer les paysages",
      client: "Chercheurs & agriculteurs",
      discipline: "Régénération",
      year: "2036 — 2040",
      badge: "Projection 2046",
      role: "Vision rapportée",
      materials: "Agroécologie, capteurs bioacoustiques",
      size: "Bassins versants",
      madeIn: "Territoires ruraux",
      description:
        "Réparer les liens entre les écosystèmes : les technologies servent à écouter le vivant, puis à le protéger.",
      simpleDescription:
        "Des capteurs écoutent le chant des oiseaux et le bourdonnement des abeilles pour aider les agriculteurs à redonner vie aux champs et aux rivières.",
      brief:
        "Des sols fatigués et des rivières appauvries retrouvent leur fertilité grâce à l'alliance du terrain et du numérique sobre.",
      idea: "Des capteurs acoustiques suivent le retour des pollinisateurs et guident la réimplantation de haies et de zones humides.",
      result:
        "Des campagnes plus riches en biodiversité, capables de retenir l'eau et de nourrir durablement.",
      image: exhibitImg("10-regenerer-paysages.svg", "Régénérer les paysages"),
      gallery: [
        exhibitImg("10-regenerer-paysages.svg", "Ondes de régénération"),
        exhibitImg("05-observation-climat.svg", "Suivi des écosystèmes"),
      ],
    },
    {
      id: "education",
      slug: "savoirs-sans-frontieres",
      title: "Savoirs sans frontières",
      client: "Écoles & Nuitudiants",
      discipline: "Accessibilité",
      year: "2040 — 2044",
      badge: "Projection 2046",
      role: "Vision rapportée",
      materials: "Interfaces adaptatives, traduction instantanée",
      size: "Universelle",
      madeIn: "Campus ouverts",
      description:
        "Une éducation accessible nativement dans chaque langue et adaptée à chaque handicap sensoriel ou cognitif.",
      simpleDescription:
        "En 2046, chaque école et chaque musée fonctionne dans votre langue, lit les textes à voix haute, affiche des sous-titres et s'adapte à chacun.",
      brief:
        "En 2046, personne n'est tenu à l'écart d'un outil ou d'un savoir par une barrière de langue, de vue ou de matériel.",
      idea: "Chaque cours et chaque musée s'adapte automatiquement au clavier, à la voix, au contraste et au rythme de chacun.",
      result:
        "Une génération entière qui apprend, crée et participe à armes égales.",
      image: exhibitImg("11-education-universelle.svg", "Savoirs sans frontières"),
      gallery: [
        exhibitImg("11-education-universelle.svg", "Prisme d'accessibilité"),
        exhibitImg("01-savoir-partage.svg", "Racines du savoir ouvert"),
      ],
    },
    {
      id: "horizon",
      slug: "un-avenir-a-partager",
      title: "Un avenir à partager",
      client: "L'Humanité · 2046",
      discipline: "Horizon 2046",
      year: "2041 — 2046",
      badge: "Projection 2046",
      role: "Salle finale",
      materials: "Savoirs ouverts, sobriété heureuse",
      size: "Collective",
      madeIn: "Demain, à partir d'aujourd'hui",
      description:
        "Le progrès ne se mesure plus à l'accumulation d'objets, mais à ce qu'il rend possible pour le plus grand nombre.",
      simpleDescription:
        "La plus belle réussite de 2046 est simple : s'entraider pour que chacun vive bien et prenne soin de notre planète commune.",
      brief:
        "Malgré des épreuves parfois terribles entre 2026 et 2046, l'Humanité a trouvé comment vivre et se développer intelligemment.",
      idea: "Relier la fougue des Nuitudiants de 2026 aux découvertes de 2046 : tout ce que nous avons vu commence par nos choix d'aujourd'hui.",
      result:
        "À vous d'imaginer, de coder et de bâtir la suite avant que la nuit ne s'achève.",
      image: exhibitImg("12-avenir-partager.svg", "Un avenir à partager"),
      gallery: [
        exhibitImg("12-avenir-partager.svg", "Horizon 2046"),
        exhibitImg("journal-01.svg", "Souvenirs du futur"),
      ],
    },
  ],
  journal: [
    {
      id: "souvenirs-du-futur",
      slug: "souvenirs-du-futur",
      title: "Avant que les souvenirs ne s'effacent",
      date: "3 décembre 2026 · 20h00",
      excerpt:
        "Pourquoi nous avons vingt heures pour graver ce que nous avons vu en 2046.",
      body: "En saisissant quelques mots au hasard dans une IA obscure, le temps s'est replié : nous étions en 2046. Les villes respiraient, les réseaux énergétiques coopéraient et la science restait ouverte.\n\nDe retour en 2026 à quelques minutes du coup d'envoi de la 20e édition, ces images s'effacent déjà. Ce musée 3D est notre capsule de mémoire pour ne rien perdre et donner envie de construire la suite.",
      image: exhibitImg("journal-01.svg", "Souvenirs du futur"),
    },
    {
      id: "sobriete-lumineuse",
      slug: "sobriete-lumineuse",
      title: "L'architecture de la sobriété lumineuse",
      date: "Projection 2036",
      excerpt:
        "Comment les pavillons de 2046 utilisent la lumière naturelle, l'ombre et la matière.",
      body: "Ce qui frappe d'abord en 2046, ce n'est pas la démesure : c'est le calme. Les bâtiments cherchent la lumière zénithale, réemploient la pierre et refroidissent leurs cours grâce au végétal.\n\nLes trois halls de ce musée reprennent cette géométrie courbe où chaque couloir guide le regard vers l'essentiel.",
      image: exhibitImg("journal-02.svg", "Sobriété lumineuse"),
    },
    {
      id: "le-prompt-de-2046",
      slug: "le-prompt-de-2046",
      title: "Le prompt qui a ouvert 2046",
      date: "Nuit de l'Info · 20e édition",
      excerpt:
        "Note technique sur la traversée temporelle et l'art du hasard heureux.",
      body: "Les grandes découvertes viennent parfois d'inventeurs un peu fous, du concours Lépine ou d'un hasard heureux. Notre visite en 2046 a montré que l'intelligence artificielle la plus utile est celle qui éclaire la décision humaine sans jamais la remplacer.\n\nChaque salle du musée garde une trace de cet équilibre entre audace technique et utilité sociale.",
      image: exhibitImg("journal-03.svg", "Le prompt de 2046"),
    },
    {
      id: "vingt-ans-didees",
      slug: "vingt-ans-didees",
      title: "2006 — 2026 — 2046 : vingt ans d'élans",
      date: "Édition spéciale",
      excerpt:
        "Vingt ans de nuits blanches, de défis climatiques et de camaraderie étudiante.",
      body: "Depuis 2006, des milliers de Nuitudiants se retrouvent pour imaginer des réponses numériques à des enjeux bien réels : accessibilité, climat, santé, éducation.\n\nRegarder vingt ans en arrière donne l'élan pour imaginer vingt ans devant nous.",
      image: exhibitImg("journal-04.svg", "Vingt ans d'idées"),
    },
  ],
  about: {
    heading: "À propos du musée",
    statement:
      "Un musée ouvert à toutes et tous pour relier les inventions de 2006–2025 aux futurs désirables de 2046.",
    image: exhibitImg("museum-pavilion.svg", "Pavillon du Musée des Possibles"),
    paragraphs: [
      "Né pour la 20e édition de la Nuit de l'Info (du jeudi 3 décembre 16h39 au vendredi 4 décembre 8h01), ce musée rassemble des repères historiques réels jusqu'en 2025 et des projections imaginées de 2026 à 2046.",
      "Conçu en WebGL2 pur sans dépendance lourde, il privilégie la fluidité, la navigation au clavier, au pointeur ou au tactile, et un repli automatique en grille accessible lorsque l'accélération 3D est désactivée.",
    ],
    facts: [
      { label: "Événement", value: "La Nuit de l'Info 2026 (20e édition)" },
      { label: "Fenêtre temporelle", value: "2006 — 2046 (4 époques de 10 ans)" },
      { label: "Architecture", value: "4 salles thématiques reliées par portes" },
      { label: "Accessibilité", value: "Clavier, audio, sous-titres & repli 2D" },
    ],
    approachHeading: "Comment explorer le musée",
    approach: [
      {
        title: "Traverser les portes",
        text: "Approchez d'une porte pour l'ouvrir, cliquez dessus en 3D ou utilisez la barre des époques en bas.",
      },
      {
        title: "Observer librement",
        text: "Cliquer-glisser pour tourner le regard, ou cliquer au sol pour rejoindre un endroit précis.",
      },
      {
        title: "Ouvrir une œuvre",
        text: "Cliquer sur un cadre lumineux ou sur la carte en bas à gauche pour lire son récit.",
      },
      {
        title: "Utiliser le plan",
        text: "Le plan en haut à droite situe votre époque et permet de sauter d'une salle à l'autre.",
      },
    ],
  },
  services: {
    heading: "Parcours par époque",
    intro:
      "Quatre salles séparées par des portes temporelles, une pour chaque décennie de 2006 à 2046.",
    items: [
      {
        title: "Salle I · 2006 — 2016 · Origines du Web",
        price: "Œuvres 01 à 03",
        description:
          "Architecture claire et grille Web 2.0 : savoir partagé, logiciel libre et cartographie citoyenne.",
      },
      {
        title: "Salle II · 2016 — 2026 · Science & IA",
        price: "Œuvres 04 à 06",
        description:
          "Design bleu cobalt et néon cyan : science ouverte, satellites climatiques et création avec l'IA.",
      },
      {
        title: "Salle III · 2026 — 2036 · Transition Bio",
        price: "Œuvres 07 à 09",
        description:
          "Pierre sauge et lumière végétale : micro-réseaux citoyens, villes rafraîchies et habitats bioclimatiques.",
      },
      {
        title: "Salle IV · 2036 — 2046 · Horizon Lumineux",
        price: "Œuvres 10 à 12",
        description:
          "Nacre iridescente et aurore dorée : régénération des paysages, savoirs universels et futur partagé.",
      },
    ],
    ctaLabel: "Proposer une réussite",
  },
  contact: {
    heading: "Contribuer au musée",
    intro:
      "Une invention méconnue, un lauréat du concours Lépine ou une idée de 2046 à exposer ? Laissez une trace avant la fin de la nuit.",
    nameLabel: "Nom ou équipe",
    namePlaceholder: "Votre nom / nom d'équipe",
    emailLabel: "Contact",
    emailPlaceholder: "equipe@nuitdelinfo.org",
    projectLabel: "Réussite ou projection à exposer",
    projectPlaceholder:
      "Décrivez l'invention, la période (2006–2046) et pourquoi elle inspire l'avenir...",
    submitLabel: "Déposer dans l'archive",
    sendingLabel: "Archivage en cours...",
    sentLabel: "Souvenir enregistré",
    errorLabel: "Réessayer",
    details: [
      { label: "Édition", value: "La Nuit de l'Info 2026 — 20e édition" },
      { label: "Horaires", value: "Jeudi 3 déc. 16h39 → Vendredi 4 déc. 8h01" },
      { label: "Portail", value: "nuitdelinfo.com" },
    ],
    social: [
      { label: "Nuit de l'Info", href: "https://www.nuitdelinfo.com" },
      { label: "Documentation", href: "/docs" },
    ],
  },
};

const framerImg = (
  id: string,
  width = 1600,
  height = 1200,
  alt = "",
): MuseumImage => ({
  src: `https://framerusercontent.com/images/${id}.jpg?width=${width}&height=${height}`,
  srcSet:
    width === 1200 && height === 1600
      ? `https://framerusercontent.com/images/${id}.jpg?scale-down-to=1024&width=1200&height=1600 768w, https://framerusercontent.com/images/${id}.jpg?width=1200&height=1600 1200w`
      : `https://framerusercontent.com/images/${id}.jpg?scale-down-to=512&width=${width}&height=${height} 512w, https://framerusercontent.com/images/${id}.jpg?scale-down-to=1024&width=${width}&height=${height} 1024w, https://framerusercontent.com/images/${id}.jpg?width=${width}&height=${height} ${width}w`,
  alt,
});

/** Optional classic warm-sunlit Maren Holt preset for reuse on any page. */
export const sunlitMuseumConfig: Museum3DConfig = {
  ...defaultMuseumConfig,
  theme: "sunlit",
  eyebrow: undefined,
  brand: "Maren Holt",
  heading: "Maren Holt, object designer",
  intro: "Twelve objects in three sunlit halls. Walk in and open any of them.",
  enterLabel: "Enter the museum",
  rooms: ["", "", ""],
  closing: "",
  colors: {
    wall: "#E3D5C1",
    floor: "#CDBCA2",
    stone: "#E0D2BC",
    frame: "#3A2A1C",
    accent: "#C8913F",
    paper: "#F6F0E6",
    ink: "#1F1810",
    primary: "#1F1810",
    primaryInk: "#F6F0E6",
    border: "rgba(31, 24, 16, 0.14)",
  },
  labels: {
    home: "Museum",
    collection: "Collection",
    about: "About",
    services: "Services",
    journal: "Journal",
    contact: "Contact",
    menu: "Menu",
    sheetClose: "Close",
    plan: "Floor plan",
    viewWork: "View project",
    visitWork: "Open case study",
    previous: "Previous",
    next: "Next",
    brief: "The brief",
    idea: "The idea",
    result: "The result",
    client: "Client",
    discipline: "Discipline",
    year: "Year",
    role: "Role",
    materials: "Materials",
    size: "Size",
    madeIn: "Made in",
    collectionHeading: "Collection",
    collectionIntro:
      "Twelve pieces, newest first. Choose one and go straight to its wall.",
    journalHeading: "Journal",
    journalIntro: "Short notes from the studio on form, light and making things.",
    journalBack: "Back to Journal",
  },
  projects: [
    {
      id: "oda-teapot",
      slug: "oda-teapot",
      title: "Oda teapot",
      client: "Oda Ceramics",
      discipline: "Tableware",
      year: "2026",
      role: "Lead designer",
      materials: "Cast iron, matte enamel",
      size: "Ø 18 × 14 cm",
      madeIn: "Porto, Portugal",
      description:
        "A cast-iron form softened until it sits like a stone. One handle, one lid, nothing to explain.",
      brief:
        "Oda wanted a teapot for daily use that would still look calm on an open shelf.",
      idea: "The body follows a river stone, so the weight settles low and the pot pours with one easy tilt.",
      result:
        "A single form in two sizes, cast by a family foundry and finished by hand.",
      image: framerImg("KCIe3Y6iWhV4P9iYC1KTjmJoLwE", 1600, 1200, "Oda teapot"),
    },
  ],
};

export function mergeMuseumConfig(
  overrides?: Museum3DConfigOverrides,
): Museum3DConfig {
  if (!overrides) return defaultMuseumConfig;
  return {
    ...defaultMuseumConfig,
    ...overrides,
    colors: {
      ...defaultMuseumConfig.colors,
      ...overrides.colors,
    },
    labels: {
      ...defaultMuseumConfig.labels,
      ...overrides.labels,
    },
    about: {
      ...defaultMuseumConfig.about,
      ...overrides.about,
    },
    services: {
      ...defaultMuseumConfig.services,
      ...overrides.services,
    },
    contact: {
      ...defaultMuseumConfig.contact,
      ...overrides.contact,
    },
    projects: overrides.projects ?? defaultMuseumConfig.projects,
    journal: overrides.journal ?? defaultMuseumConfig.journal,
    extraLinks: overrides.extraLinks ?? defaultMuseumConfig.extraLinks,
    rooms: overrides.rooms ?? defaultMuseumConfig.rooms,
  };
}
