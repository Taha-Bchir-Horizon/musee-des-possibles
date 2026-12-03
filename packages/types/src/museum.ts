export type MuseumIconKey =
  | "globe"
  | "lightbulb"
  | "community"
  | "intelligence"
  | "sun"
  | "water"
  | "leaf"
  | "sparkles";

export interface MuseumExhibit {
  id: string;
  years: string;
  title: string;
  subtitle: string;
  description: string;
  isProjection: boolean;
  iconKey: MuseumIconKey;
  accent: string;
  sortOrder: number;
}

export function isMuseumExhibit(value: unknown): value is MuseumExhibit {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "years" in value &&
    typeof value.years === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "subtitle" in value &&
    typeof value.subtitle === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "isProjection" in value &&
    typeof value.isProjection === "boolean" &&
    "iconKey" in value &&
    typeof value.iconKey === "string" &&
    [
      "globe",
      "lightbulb",
      "community",
      "intelligence",
      "sun",
      "water",
      "leaf",
      "sparkles",
    ].includes(value.iconKey) &&
    "accent" in value &&
    typeof value.accent === "string" &&
    /^#[0-9a-fA-F]{6}$/.test(value.accent) &&
    "sortOrder" in value &&
    typeof value.sortOrder === "number" &&
    Number.isInteger(value.sortOrder)
  );
}

export const museumExhibits = [
  {
    id: "knowledge",
    years: "2006 — 2010",
    title: "Le savoir partagé",
    subtitle: "Quand le monde entier tient dans une poche",
    description:
      "Le web participatif et les premiers smartphones rendent la connaissance et la création accessibles partout. Une nouvelle place publique apparaît : chacun peut apprendre, raconter et contribuer.",
    isProjection: false,
    iconKey: "globe",
    accent: "#a7e5d2",
    sortOrder: 1,
  },
  {
    id: "planet",
    years: "2011 — 2015",
    title: "Une planète en réseau",
    subtitle: "Voir le monde autrement, ensemble",
    description:
      "Des communautés partagent leurs observations, leurs cartes et leurs idées. La collaboration en ligne aide à mieux comprendre les enjeux communs et à imaginer des réponses collectives.",
    isProjection: false,
    iconKey: "lightbulb",
    accent: "#f5ca83",
    sortOrder: 2,
  },
  {
    id: "care",
    years: "2016 — 2020",
    title: "La science qui rassemble",
    subtitle: "Des découvertes mises au service de toutes et tous",
    description:
      "La recherche ouverte, les outils de santé connectés et les vaccins à ARN messager illustrent la force d'une science qui avance grâce au partage des connaissances et à la coopération internationale.",
    isProjection: false,
    iconKey: "community",
    accent: "#e5a6bf",
    sortOrder: 3,
  },
  {
    id: "creation",
    years: "2021 — 2025",
    title: "Créer avec l'intelligence",
    subtitle: "De nouveaux outils, de nouvelles questions",
    description:
      "Les outils d'intelligence artificielle deviennent accessibles au grand public. Ils ouvrent de nouvelles possibilités de création et de recherche, tout en rappelant l'importance du discernement et du regard humain.",
    isProjection: false,
    iconKey: "intelligence",
    accent: "#b2b8ff",
    sortOrder: 4,
  },
  {
    id: "energy",
    years: "2026 — 2030",
    title: "L'énergie en commun",
    subtitle: "Un quartier qui produit et partage",
    description:
      "Projection imaginée : les quartiers relient leurs toits solaires, leurs batteries et leurs besoins dans des réseaux locaux. L'énergie devient une ressource partagée, pilotée au plus près des habitants.",
    isProjection: true,
    iconKey: "sun",
    accent: "#ffd56d",
    sortOrder: 5,
  },
  {
    id: "cities",
    years: "2031 — 2035",
    title: "La ville vivante",
    subtitle: "Faire de la place au vivant",
    description:
      "Projection imaginée : les rues deviennent des corridors de fraîcheur. Des sols perméables, des jardins partagés et des bâtiments sobres aident les villes à mieux traverser les fortes chaleurs.",
    isProjection: true,
    iconKey: "water",
    accent: "#93d9df",
    sortOrder: 6,
  },
  {
    id: "regeneration",
    years: "2036 — 2040",
    title: "Régénérer les paysages",
    subtitle: "Réparer les liens entre les écosystèmes",
    description:
      "Projection imaginée : des collectifs de recherche, des agriculteurs et des habitants restaurent les sols et les milieux naturels. Les technologies servent à observer le vivant, puis à mieux le protéger.",
    isProjection: true,
    iconKey: "leaf",
    accent: "#a9d887",
    sortOrder: 7,
  },
  {
    id: "horizon",
    years: "2041 — 2046",
    title: "Un avenir à partager",
    subtitle: "Le progrès se mesure à ce qu'il rend possible pour tous",
    description:
      "Projection imaginée : les grandes réussites ne sont plus seulement des objets ou des records. Ce sont des savoirs ouverts, des communautés résilientes et des innovations conçues pour durer et bénéficier au plus grand nombre.",
    isProjection: true,
    iconKey: "sparkles",
    accent: "#f4b895",
    sortOrder: 8,
  },
] as const satisfies readonly MuseumExhibit[];
