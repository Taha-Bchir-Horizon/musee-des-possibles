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
    "2006 — 2016 · Révolution Mobile & Tactile",
    "2016 — 2026 · Cloud, Science & IA",
    "2026 — 2036 · Transition Énergie & Villes",
    "2036 — 2046 · Robotique, Santé & Espace",
  ],
  epochs: [
    {
      id: "2006-2016",
      range: "2006 — 2016",
      title: "Révolution Mobile & Tactile",
      subtitle: "Claviers physiques, essor des smartphones & Internet de poche",
      accent: "#F5A623",
      surface: "#DDD6C8",
    },
    {
      id: "2016-2026",
      range: "2016 — 2026",
      title: "Cloud, Science Ouverte & IA",
      subtitle: "Transformers, ARN messager, James-Webb & IA générative",
      accent: "#38BDF8",
      surface: "#4C6994",
    },
    {
      id: "2026-2036",
      range: "2026 — 2036",
      title: "Transition Énergie & Villes",
      subtitle: "Solaire massif, villes-éponges & industrie décarbonée",
      accent: "#4ADE80",
      surface: "#5C8374",
    },
    {
      id: "2036-2046",
      range: "2036 — 2046",
      title: "Robotique & Horizon Spatial",
      subtitle: "Robotique agricole, médecine CRISPR & bases lunaires",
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
      slug: "le-basculement-tactile",
      title: "Le basculement tactile",
      client: "iPhone (2007), App Store & Android (2008)",
      discipline: "Informatique mobile",
      year: "2006 — 2008",
      badge: "Repère historique",
      role: "Rupture fondatrice",
      materials: "Écran multipoint, écosystèmes d'applications",
      size: "Industrie mondiale",
      madeIn: "Cupertino & consortium Android",
      description:
        "Avant 2007, les claviers physiques régnaient (Nokia, Motorola, BlackBerry) : le tactile multipoint et les magasins d'applications transforment le téléphone en ordinateur de poche.",
      simpleDescription:
        "En 2007 et 2008, les téléphones à touches sont remplacés par des écrans tactiles avec des applications : le téléphone devient un mini-ordinateur.",
      glossary: [
        { term: "Écran multipoint", explanation: "Un écran qui reconnaît plusieurs doigts à la fois pour zoomer ou faire défiler sans clavier." },
      ],
      brief:
        "Au début des années 2000, les téléphones servent d'abord à téléphoner et envoyer des SMS sur des touches mécaniques.",
      idea: "L'iPhone lancé en juin 2007, suivi de l'App Store et du premier appareil Android en 2008, ouvre l'ère des plateformes applicatives mobiles.",
      result:
        "Des millions de développeurs peuvent créer des outils quotidiens directement accessibles au creux de la main.",
      image: exhibitImg("01-savoir-partage.jpg", "Le basculement tactile 2006–2008"),
      gallery: [
        exhibitImg("01-savoir-partage.jpg", "L'interface tactile multipoint"),
        exhibitImg("02-communs-numeriques.jpg", "Écosystèmes applicatifs"),
      ],
    },
    {
      id: "commons",
      slug: "le-point-de-bascule-grand-public",
      title: "Le point de bascule grand public",
      client: "iPhone 4 & série Samsung Galaxy S",
      discipline: "Adoption de masse",
      year: "2010 — 2013",
      badge: "Repère historique",
      role: "Tournant commercial",
      materials: "Réseaux 3G/4G, capteurs haute définition",
      size: "~50 % d'équipement",
      madeIn: "Amérique du Nord, Europe, Asie",
      description:
        "Portés par l'iPhone 4 et les Galaxy S, les smartphones dépassent les téléphones classiques et atteignent près de 50 % d'adoption vers 2013.",
      simpleDescription:
        "Entre 2010 et 2013, presque une personne sur deux en Europe, en Amérique du Nord et en Asie utilise désormais un smartphone plutôt qu'un vieux téléphone à clapet.",
      glossary: [
        { term: "Feature phone", explanation: "Un téléphone classique centré sur les appels et SMS, avant l'arrivée des applications modernes." },
      ],
      brief:
        "En quelques années seulement, les écrans haute densité et la 3G/4G font basculer le grand public.",
      idea: "Les gammes emblématiques comme l'iPhone 4 et la série Samsung Galaxy S rendent la photo, la messagerie instantanée et la navigation web fluides partout.",
      result:
        "Vers 2013, les ventes mondiales de smartphones dépassent définitivement celles des téléphones traditionnels.",
      image: exhibitImg("02-communs-numeriques.jpg", "Point de bascule grand public 2010–2013"),
      gallery: [
        exhibitImg("02-communs-numeriques.jpg", "Croissance des smartphones"),
        exhibitImg("03-planete-reseau.jpg", "Connectivité mondiale"),
      ],
    },
    {
      id: "planet",
      slug: "lubiquite-mondiale-2016",
      title: "L'ubiquité mondiale",
      client: "Android accessible & web mobile",
      discipline: "Société connectée",
      year: "2014 — 2016",
      badge: "Repère historique",
      role: "Transformation globale",
      materials: "Appareils abordables, GPS, capteurs intégrés",
      size: "Planétaire",
      madeIn: "Afrique, Amériques, Asie & Europe",
      description:
        "Les appareils Android abordables accélèrent l'équipement dans les pays émergents : en 2016, le smartphone absorbe baladeur MP3, appareil photo et GPS et dépasse l'ordinateur de bureau.",
      simpleDescription:
        "En 2016, des téléphones accessibles à tous remplacent l'appareil photo, le lecteur MP3 et le GPS, et deviennent la première porte d'entrée vers Internet dans le monde entier.",
      glossary: [
        { term: "Convergence numérique", explanation: "Le fait qu'un seul appareil rassemble musique, appareil photo, carte GPS et Internet." },
      ],
      brief:
        "Longtemps réservé aux appareils haut de gamme, l'accès mobile devait devenir économiquement accessible sur tous les continents.",
      idea: "L'essor de smartphones Android à bas coût déclenche une adoption majoritaire en Afrique et dans de nombreux pays en développement entre 2013 et 2016.",
      result:
        "En 2016, le trafic web mobile dépasse pour la première fois celui des ordinateurs de bureau à l'échelle mondiale.",
      image: exhibitImg("03-planete-reseau.jpg", "Ubiquité mondiale 2014–2016"),
      gallery: [
        exhibitImg("03-planete-reseau.jpg", "Convergence mobile globale"),
        exhibitImg("04-science-rassemble.jpg", "Vers le cloud et l'IA"),
      ],
    },
    {
      id: "care",
      slug: "cloud-mondial-et-transformers",
      title: "Cloud mondial & Transformers",
      client: "AlphaGo (2016) & Google Research (2017)",
      discipline: "Calcul & Intelligence",
      year: "2016 — 2019",
      badge: "Repère historique",
      role: "Socle moderne",
      materials: "Conteneurs cloud, architecture Transformer",
      size: "Internationale",
      madeIn: "Centres de données & laboratoires",
      description:
        "D'AlphaGo (2016) à l'article fondateur « Attention Is All You Need » (2017), l'architecture Transformer et le cloud réinventent le traitement du langage et des images.",
      simpleDescription:
        "Entre 2016 et 2019, des programmes informatiques battent des champions au jeu de Go et apprennent à comprendre nos phrases grâce à de grands centres de calcul.",
      glossary: [
        { term: "Transformer", explanation: "Une méthode d'intelligence artificielle inventée en 2017 qui relie tous les mots d'un texte entre eux pour mieux en saisir le sens." },
      ],
      brief:
        "Après la révolution mobile de 2016, les données planétaires explosent et exigent des architectures capables d'apprendre en parallèle.",
      idea: "L'architecture Transformer publiée en 2017 remplace les calculs séquentiels lents par l'attention parallèle à grande échelle sur le cloud.",
      result:
        "Ce modèle unique devient le moteur universel de la traduction, de la bio-informatique et des futurs assistants numériques.",
      image: exhibitImg("04-science-rassemble.jpg", "Cloud et architecture Transformer"),
      gallery: [
        exhibitImg("04-science-rassemble.jpg", "Réseaux d'attention"),
        exhibitImg("06-creer-intelligence.jpg", "Calcul parallèle"),
      ],
    },
    {
      id: "climate-watch",
      slug: "arn-messager-alphafold-et-james-webb",
      title: "ARN messager, AlphaFold & James-Webb",
      client: "Science ouverte & agences spatiales",
      discipline: "Science & Espace",
      year: "2020 — 2022",
      badge: "Repère historique",
      role: "Triple percée",
      materials: "Séquençage ouvert, IA structurale, optique infrarouge",
      size: "Biologique & cosmique",
      madeIn: "Laboratoires & point L2",
      description:
        "Vaccins à ARN messager en moins d'un an (2020), prédiction de 200 millions de protéines par AlphaFold et premières images du télescope James-Webb (2022).",
      simpleDescription:
        "De 2020 à 2022, la science progresse à pas de géant : des vaccins créés en un temps record, les formes des protéines cartographiées et des photos des plus anciennes galaxies.",
      glossary: [
        { term: "ARN messager", explanation: "Un message biologique temporaire qui apprend au système immunitaire à se défendre." },
      ],
      brief:
        "Face à une pandémie mondiale puis aux mystères du vivant et du cosmos, le partage immédiat des données devient vital.",
      idea: "Allier séquences génétiques publiques, IA scientifique (AlphaFold) et miroirs hexagonaux dorés envoyés à 1,5 million de kilomètres.",
      result:
        "La preuve éclatante que coopération ouverte et calcul avancé débloquent la médecine comme l'astrophysique.",
      image: exhibitImg("05-observation-climat.jpg", "ARN messager, AlphaFold et James-Webb"),
      gallery: [
        exhibitImg("05-observation-climat.jpg", "Miroir du James-Webb"),
        exhibitImg("04-science-rassemble.jpg", "Repliement des protéines"),
      ],
    },
    {
      id: "creation",
      slug: "ia-generative-et-accessibilite-2026",
      title: "IA générative & Web inclusif",
      client: "Modèles ouverts & European Accessibility Act",
      discipline: "IA & Accessibilité",
      year: "2023 — 2026",
      badge: "Présent 2026",
      role: "Tournant actuel",
      materials: "Assistants multimodaux, WCAG AAA, audio-guides",
      size: "Universelle",
      madeIn: "Campus, studios & Nuit de l'Info",
      description:
        "Les assistants multimodaux et modèles ouverts entrent dans le quotidien tandis que les lois d'accessibilité (EAA 2025) imposent un numérique pensé pour chaque handicap.",
      simpleDescription:
        "En 2023–2026, l'intelligence artificielle aide à traduire, expliquer simplement et coder, pendant que les sites deviennent obligatoirement faciles à lire et écouter pour tous.",
      glossary: [
        { term: "Modèle ouvert", explanation: "Une intelligence artificielle dont les paramètres sont partagés publiquement pour que chacun puisse l'étudier et l'adapter." },
      ],
      brief:
        "En 2026, la technologie n'est plus jugée uniquement à sa puissance, mais à qui elle inclut ou exclut.",
      idea: "Combiner IA frugale, synthèse vocale, contraste élevé et mode bas débit pour faire de chaque service un bien commun — jusqu'à ce musée.",
      result:
        "Le tremplin exact depuis lequel la génération de la 20e Nuit de l'Info imagine les vingt prochaines années.",
      image: exhibitImg("06-creer-intelligence.jpg", "IA générative et accessibilité 2026"),
      gallery: [
        exhibitImg("06-creer-intelligence.jpg", "Co-création humaine"),
        exhibitImg("11-education-universelle.jpg", "Accessibilité universelle"),
      ],
    },
    {
      id: "energy",
      slug: "solaire-sodium-ion-et-micro-reseaux",
      title: "Solaire massif, sodium-ion & réseaux",
      client: "Coopératives énergétiques & réseaux intelligents",
      discipline: "Énergie propre",
      year: "2026 — 2029",
      badge: "Projection 2046",
      role: "Basculer le mix",
      materials: "Photovoltaïque pérovskite, batteries sodium-ion",
      size: "Locale & fédérée",
      madeIn: "Toitures & quartiers pilotes",
      description:
        "Le photovoltaïque et le stockage stationnaire sodium-ion (sans lithium rare) deviennent la source d'électricité la moins chère, pilotée par des micro-réseaux de quartier.",
      simpleDescription:
        "D'ici 2029, les panneaux solaires et de nouvelles batteries fabriquées à partir de sel (sodium) stockent l'électricité propre pour tout un quartier.",
      glossary: [
        { term: "Batterie sodium-ion", explanation: "Une batterie utilisant du sodium abondant (issu du sel) plutôt que des métaux rares, idéale pour stocker l'énergie des bâtiments." },
      ],
      brief:
        "Produire de l'électricité verte le midi ne suffit pas : il faut la stocker proprement sans épuiser les mines rares.",
      idea: "Déployer des batteries stationnaires au sodium-ion dans chaque îlot et relier les immeubles en micro-réseaux solidaires.",
      result:
        "Une énergie locale résiliente aux pannes, abordable et largement décarbonée avant 2030.",
      image: exhibitImg("07-energie-commun.jpg", "Solaire et micro-réseaux sodium-ion"),
      gallery: [
        exhibitImg("07-energie-commun.jpg", "Micro-réseau coopératif"),
        exhibitImg("08-ville-vivante.jpg", "Îlot autonome"),
      ],
    },
    {
      id: "cities",
      slug: "jumeaux-climatiques-et-villes-eponges",
      title: "Jumeaux climatiques & villes-éponges",
      client: "Villes résilientes & hydrologues",
      discipline: "Urbanisme climatique",
      year: "2030 — 2033",
      badge: "Projection 2046",
      role: "Adapter les cités",
      materials: "Sols perméables, rivières réouvertes, jumeaux 3D",
      size: "Métropolitaine",
      madeIn: "Cités-éponges",
      description:
        "Des jumeaux numériques climatiques guident le retrait du bitume : les rues deviennent des éponges végétales qui absorbent les crues et rafraîchissent les quartiers de 5 °C.",
      simpleDescription:
        "Des simulations informatiques aident les mairies à remplacer le goudron par des arbres et de la terre qui boit la pluie et garde les rues fraîches l'été.",
      brief:
        "Face aux canicules et pluies extrêmes des années 2030, les villes imperméables doivent se transformer vite et au bon endroit.",
      idea: "Modéliser chaque rue en jumeau climatique pour rouvrir les rivières enterrées et planter des corridors d'ombre.",
      result:
        "Des quartiers respirables à pied pour les enfants et les aînés, protégés des inondations comme des vagues de chaleur.",
      image: exhibitImg("08-ville-vivante.jpg", "Villes-éponges et jumeaux climatiques"),
      gallery: [
        exhibitImg("08-ville-vivante.jpg", "Canopées urbaines"),
        exhibitImg("09-architecture-frugale.jpg", "Architecture rafraîchissante"),
      ],
    },
    {
      id: "bioclimatic",
      slug: "acier-vert-materiaux-biosources-et-fusion",
      title: "Acier vert, bois-terre & fusion pilote",
      client: "Bâtisseurs & physiciens de l'énergie",
      discipline: "Industrie bas-carbone",
      year: "2034 — 2036",
      badge: "Projection 2046",
      role: "Décarbonation lourde",
      materials: "Hydrogène vert, terre crue imprimée, plasma confiné",
      size: "Continentale",
      madeIn: "Aciéries propres & réacteurs pilotes",
      description:
        "L'acier produit sans charbon par hydrogène vert, la construction robotisée en terre-bois et les premiers pilotes de fusion magnétique transforment l'industrie lourde.",
      simpleDescription:
        "En 2035, on fabrique de l'acier sans charbon, on construit des maisons en bois et en terre, et des laboratoires testent l'énergie des étoiles sur Terre.",
      glossary: [
        { term: "Fusion nucléaire", explanation: "L'énergie qui fait briller le Soleil, produite en unissant des atomes légers sans déchets durables ni CO₂." },
      ],
      brief:
        "Le ciment, l'acier et la chaleur industrielle figuraient parmi les dernières sources d'émissions difficiles à éliminer.",
      idea: "Combiner réduction directe par hydrogène propre, matériaux biosourcés locaux et percées magnétiques de confinement du plasma.",
      result:
        "Des bâtiments sains, réparables et sobres, épaulés par une industrie propre à grande échelle.",
      image: exhibitImg("09-architecture-frugale.jpg", "Construction biosourcée et fusion pilote"),
      gallery: [
        exhibitImg("09-architecture-frugale.jpg", "Coupole bioclimatique"),
        exhibitImg("09-architecture-frugale.jpg", "Pavillon bioclimatique"),
      ],
    },
    {
      id: "regeneration",
      slug: "robotique-agricole-et-vivant",
      title: "Robotique frugale & régénération",
      client: "Agri-robotique & écologues",
      discipline: "Robotique & Vivant",
      year: "2036 — 2039",
      badge: "Projection 2046",
      role: "Alliés mécaniques",
      materials: "Robots solaires légers, capteurs bioacoustiques",
      size: "Bassins versants",
      madeIn: "Fermes & réserves naturelles",
      description:
        "Des robots légers alimentés au solaire désherbent au millimètre sans pesticides pendant que la bioacoustique suit le retour des insectes et des oiseaux.",
      simpleDescription:
        "De petits robots solaires enlèvent les mauvaises herbes sans produits chimiques et écoutent les abeilles et les oiseaux pour aider la nature à revenir.",
      brief:
        "Les tracteurs lourds tassent les sols vivants et la chimie agricole épuise les nappes et les pollinisateurs.",
      idea: "Confier les tâches répétitives ou pénibles à des essaims de robots autonomes légers guidés par vision et écoute du vivant.",
      result:
        "Des campagnes riches en biodiversité qui produisent sainement tout en soulageant le travail humain.",
      image: exhibitImg("10-regenerer-paysages.jpg", "Robotique frugale et régénération"),
      gallery: [
        exhibitImg("10-regenerer-paysages.jpg", "Écoute bioacoustique"),
        exhibitImg("05-observation-climat.jpg", "Surveillance écologique"),
      ],
    },
    {
      id: "education",
      slug: "crispr-cible-et-interfaces-universelles",
      title: "Médecine CRISPR & interfaces sans barrières",
      client: "Centres génomiques & écoles ouvertes",
      discipline: "Santé & Accessibilité",
      year: "2040 — 2043",
      badge: "Projection 2046",
      role: "Progrès humain",
      materials: "Édition génique précise, traduction vocale & LSF instantanée",
      size: "Universelle",
      madeIn: "Hôpitaux publics & campus",
      description:
        "Les thérapies géniques CRISPR ciblées guérissent des maladies héréditaires graves tandis que les interfaces adaptatives traduisent voix, texte simplifié et langue des signes en direct.",
      simpleDescription:
        "La médecine répare des maladies génétiques dès l'enfance, et chaque école ou musée traduit instantanément dans toutes les langues, en audio et en langue des signes.",
      glossary: [
        { term: "CRISPR", explanation: "Un outil biologique de très haute précision qui permet de corriger une petite erreur dans l'ADN responsable d'une maladie." },
      ],
      brief:
        "La médecine et l'éducation restaient trop souvent inégales selon l'origine géographique, la langue maternelle ou le handicap.",
      idea: "Rendre les thérapies génomiques abordables dans les systèmes de santé publics et intégrer l'accessibilité native dans chaque outil culturel.",
      result:
        "Une société où chacun peut être soigné tôt, apprendre sans barrière et participer pleinement.",
      image: exhibitImg("11-education-universelle.jpg", "CRISPR et accessibilité universelle"),
      gallery: [
        exhibitImg("11-education-universelle.jpg", "Interface universelle"),
        exhibitImg("01-savoir-partage.jpg", "Savoir ouvert"),
      ],
    },
    {
      id: "horizon",
      slug: "observatoires-lunaires-et-horizon-2046",
      title: "Observatoires lunaires & sobriété 2046",
      client: "Coopération spatiale & Terre 2046",
      discipline: "Espace & Horizon 2046",
      year: "2044 — 2046",
      badge: "Final 2046",
      role: "Horizon collectif",
      materials: "Cycles fermés eau/oxygène, télescopes lunaires",
      size: "Cislunaire & planétaire",
      madeIn: "Pôle sud lunaire & Terre",
      description:
        "Des bases scientifiques internationales au pôle sud lunaire maîtrisent le recyclage total de l'eau et de l'énergie — une sobriété circulaire directement réinvestie sur Terre.",
      simpleDescription:
        "En 2046, des scientifiques coopèrent sur la Lune pour observer l'Univers et inventent comment ne rien gaspiller — des idées précieuses pour protéger la Terre.",
      brief:
        "De l'iPhone de 2007 à 2046, quarante ans montrent que la technologie brille lorsqu'elle sert la coopération plutôt que la fuite en avant.",
      idea: "Faire des avant-postes lunaires des laboratoires de recyclage à 100 % dont chaque innovation profite d'abord aux habitants de la Terre.",
      result:
        "À vous d'écrire la suite dès cette Nuit de l'Info 2026 : chaque avenir désirable commence par un premier prototype.",
      image: exhibitImg("12-avenir-partager.jpg", "Observatoires lunaires et horizon 2046"),
      gallery: [
        exhibitImg("12-avenir-partager.jpg", "Horizon lunaire 2046"),
        exhibitImg("12-avenir-partager.jpg", "Souvenirs de 2046"),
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
      image: exhibitImg("12-avenir-partager.jpg", "Souvenirs du futur"),
    },
    {
      id: "sobriete-lumineuse",
      slug: "sobriete-lumineuse",
      title: "L'architecture de la sobriété lumineuse",
      date: "Projection 2036",
      excerpt:
        "Comment les pavillons de 2046 utilisent la lumière naturelle, l'ombre et la matière.",
      body: "Ce qui frappe d'abord en 2046, ce n'est pas la démesure : c'est le calme. Les bâtiments cherchent la lumière zénithale, réemploient la pierre et refroidissent leurs cours grâce au végétal.\n\nLes trois halls de ce musée reprennent cette géométrie courbe où chaque couloir guide le regard vers l'essentiel.",
      image: exhibitImg("08-ville-vivante.jpg", "Sobriété lumineuse"),
    },
    {
      id: "le-prompt-de-2046",
      slug: "le-prompt-de-2046",
      title: "Le prompt qui a ouvert 2046",
      date: "Nuit de l'Info · 20e édition",
      excerpt:
        "Note technique sur la traversée temporelle et l'art du hasard heureux.",
      body: "Les grandes découvertes viennent parfois d'inventeurs un peu fous, du concours Lépine ou d'un hasard heureux. Notre visite en 2046 a montré que l'intelligence artificielle la plus utile est celle qui éclaire la décision humaine sans jamais la remplacer.\n\nChaque salle du musée garde une trace de cet équilibre entre audace technique et utilité sociale.",
      image: exhibitImg("06-creer-intelligence.jpg", "Le prompt de 2046"),
    },
    {
      id: "vingt-ans-didees",
      slug: "vingt-ans-didees",
      title: "2006 — 2026 — 2046 : vingt ans d'élans",
      date: "Édition spéciale",
      excerpt:
        "Vingt ans de nuits blanches, de défis climatiques et de camaraderie étudiante.",
      body: "Depuis 2006, des milliers de Nuitudiants se retrouvent pour imaginer des réponses numériques à des enjeux bien réels : accessibilité, climat, santé, éducation.\n\nRegarder vingt ans en arrière donne l'élan pour imaginer vingt ans devant nous.",
      image: exhibitImg("01-savoir-partage.jpg", "Vingt ans d'idées"),
    },
  ],
  about: {
    heading: "À propos du musée",
    statement:
      "Un musée ouvert à toutes et tous pour relier les inventions de 2006–2025 aux futurs désirables de 2046.",
    image: exhibitImg("09-architecture-frugale.jpg", "Pavillon du Musée des Possibles"),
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
        title: "Salle I · 2006 — 2016 · Révolution Mobile",
        price: "Œuvres 01 à 03",
        description:
          "Des claviers physiques (Nokia, BlackBerry) à l'iPhone 2007, au point de bascule de 2013 (~50 %) et à l'ubiquité Android en 2016.",
      },
      {
        title: "Salle II · 2016 — 2026 · Cloud, Science & IA",
        price: "Œuvres 04 à 06",
        description:
          "Architecture Transformer (2017), vaccins à ARN messager & AlphaFold, télescope James-Webb et essor de l'IA accessible en 2026.",
      },
      {
        title: "Salle III · 2026 — 2036 · Transition Énergie & Villes",
        price: "Œuvres 07 à 09",
        description:
          "Photovoltaïque & batteries sodium-ion, villes-éponges rafraîchies par jumeaux climatiques, acier vert et pilotes de fusion.",
      },
      {
        title: "Salle IV · 2036 — 2046 · Robotique, Santé & Espace",
        price: "Œuvres 10 à 12",
        description:
          "Robotique agricole sans pesticides, thérapies géniques CRISPR & interfaces sans barrières, et bases scientifiques lunaires.",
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
