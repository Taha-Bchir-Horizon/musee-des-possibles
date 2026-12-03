import type { ReactNode } from "react";

export type MuseumThemeMode = "futuristic" | "sunlit";

export interface MuseumImage {
  src: string;
  srcSet?: string;
  alt?: string;
}

export interface MuseumWork {
  id: string;
  slug: string;
  title: string;
  client: string;
  discipline: string;
  year: string;
  badge?: string;
  description: string;
  role?: string;
  materials?: string;
  size?: string;
  madeIn?: string;
  brief?: string;
  idea?: string;
  result?: string;
  image: string | MuseumImage;
  gallery?: Array<string | MuseumImage>;
  link?: {
    href: string;
    label?: string;
    external?: boolean;
  };
}

export interface MuseumJournalPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string;
  image?: string | MuseumImage;
}

export interface MuseumFact {
  label: string;
  value: string;
}

export interface MuseumApproachStep {
  title: string;
  text: string;
}

export interface MuseumAboutConfig {
  heading: string;
  statement: string;
  image?: string | MuseumImage;
  paragraphs: string[];
  facts: MuseumFact[];
  approachHeading: string;
  approach: MuseumApproachStep[];
}

export interface MuseumServiceItem {
  title: string;
  price: string;
  description: string;
}

export interface MuseumServicesConfig {
  heading: string;
  intro: string;
  items: MuseumServiceItem[];
  ctaLabel: string;
}

export interface MuseumSocialLink {
  label: string;
  href: string;
}

export interface MuseumContactConfig {
  heading: string;
  intro: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  projectLabel: string;
  projectPlaceholder: string;
  submitLabel: string;
  sendingLabel: string;
  sentLabel: string;
  errorLabel: string;
  details: MuseumFact[];
  social: MuseumSocialLink[];
}

export interface MuseumThemeColors {
  wall: string;
  floor: string;
  stone: string;
  frame: string;
  accent: string;
  paper: string;
  ink: string;
  primary?: string;
  primaryInk?: string;
  border?: string;
}

export interface MuseumLabels {
  home: string;
  collection: string;
  about: string;
  services: string;
  journal: string;
  contact: string;
  menu: string;
  sheetClose: string;
  plan: string;
  viewWork: string;
  visitWork: string;
  previous: string;
  next: string;
  brief: string;
  idea: string;
  result: string;
  client: string;
  discipline: string;
  year: string;
  role: string;
  materials: string;
  size: string;
  madeIn: string;
  collectionHeading: string;
  collectionIntro: string;
  journalHeading: string;
  journalIntro: string;
  journalBack: string;
}

export interface MuseumExtraNavLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Museum3DConfig {
  theme: MuseumThemeMode;
  eyebrow?: string;
  brand: string;
  heading: string;
  intro: string;
  enterLabel: string;
  rooms: [string, string, string];
  closing: string;
  walkSpeed: number;
  colors: MuseumThemeColors;
  labels: MuseumLabels;
  projects: MuseumWork[];
  journal: MuseumJournalPost[];
  about: MuseumAboutConfig;
  services: MuseumServicesConfig;
  contact: MuseumContactConfig;
  extraLinks: MuseumExtraNavLink[];
}

export interface Museum3DConfigOverrides {
  theme?: MuseumThemeMode;
  eyebrow?: string;
  brand?: string;
  heading?: string;
  intro?: string;
  enterLabel?: string;
  rooms?: [string, string, string];
  closing?: string;
  walkSpeed?: number;
  colors?: Partial<MuseumThemeColors>;
  labels?: Partial<MuseumLabels>;
  projects?: MuseumWork[];
  journal?: MuseumJournalPost[];
  about?: Partial<MuseumAboutConfig>;
  services?: Partial<MuseumServicesConfig>;
  contact?: Partial<MuseumContactConfig>;
  extraLinks?: MuseumExtraNavLink[];
}

export type MuseumDrawerSection =
  | "menu"
  | "collection"
  | "about"
  | "services"
  | "journal"
  | "contact"
  | null;

export interface MuseumContactSubmission {
  name: string;
  email: string;
  project: string;
}

export interface Museum3DProps {
  config?: Museum3DConfigOverrides;
  className?: string;
  onWorkOpen?: (work: MuseumWork, index: number) => void;
  onActiveWorkChange?: (work: MuseumWork | null, index: number) => void;
  onContactSubmit?: (
    data: MuseumContactSubmission,
  ) => void | Promise<void>;
  renderAboutPanel?: (about: MuseumAboutConfig) => ReactNode;
  renderServicesPanel?: (
    services: MuseumServicesConfig,
    openContact: () => void,
  ) => ReactNode;
  renderContactPanel?: (contact: MuseumContactConfig) => ReactNode;
  renderWorkFooter?: (work: MuseumWork, index: number) => ReactNode;
}

export interface MuseumPlanWork {
  x: number;
  z: number;
  nx: number;
  nz: number;
  w: number;
  s: number;
}

export interface MuseumPlanData {
  walls: Array<Array<[number, number]>>;
  solids: Array<[number, number, number, number]>;
  circles: Array<[number, number, number]>;
  plinths: Array<[number, number, number]>;
  route: Array<[number, number]>;
  works: MuseumPlanWork[];
}

export interface MuseumStageController {
  nudge: (delta: number, unclamped?: boolean, maxOffset?: number) => void;
  fling: (velocity: number) => void;
  hold: () => void;
  pointer: (nx: number, ny: number) => void;
  look: (dyaw: number, dpitch: number) => void;
  jump: (s: number) => void;
  goTo: (index: number) => void;
  jumpWork: (index: number) => void;
  goToStart: () => void;
  goToEnd: () => void;
  stepWork: (dir: -1 | 1) => number;
  walkTo: (nx: number, ny: number) => boolean;
  pick: (nx: number, ny: number) => number;
  focus: (index: number) => Promise<void>;
  setInset: (ratio: number) => void;
  release: () => Promise<void>;
  plan: () => MuseumPlanData;
  position: () => number;
  max: number;
  destroy: () => void;
}
