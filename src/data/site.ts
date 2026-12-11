export type Lang =
  | 'fr'
  | 'ar'
  | 'en'
  | 'es'
  | 'pt'
  | 'it'
  | 'de'
  | 'uk'
  | 'ru'
  | 'tr'
  | 'nl'
  | 'ro'
  | 'pl'
  | 'bg';

export const LANGUAGES: Record<Lang, { label: string; nativeName: string; dir: 'ltr' | 'rtl' }> = {
  fr: { label: 'Français', nativeName: 'Français', dir: 'ltr' },
  ar: { label: 'Arabe', nativeName: 'العربية', dir: 'rtl' },
  en: { label: 'Anglais', nativeName: 'English', dir: 'ltr' },
  es: { label: 'Espagnol', nativeName: 'Español', dir: 'ltr' },
  pt: { label: 'Portugais', nativeName: 'Português', dir: 'ltr' },
  it: { label: 'Italien', nativeName: 'Italiano', dir: 'ltr' },
  de: { label: 'Allemand', nativeName: 'Deutsch', dir: 'ltr' },
  uk: { label: 'Ukrainien', nativeName: 'Українська', dir: 'ltr' },
  ru: { label: 'Russe', nativeName: 'Русский', dir: 'ltr' },
  tr: { label: 'Turc', nativeName: 'Türkçe', dir: 'ltr' },
  nl: { label: 'Néerlandais', nativeName: 'Nederlands', dir: 'ltr' },
  ro: { label: 'Roumain', nativeName: 'Română', dir: 'ltr' },
  pl: { label: 'Polonais', nativeName: 'Polski', dir: 'ltr' },
  bg: { label: 'Bulgare', nativeName: 'Български', dir: 'ltr' },
};

export const SITE_CONFIG = {
  associationName: "Association des Parents d'Élèves — Groupe scolaire Pierre et Marie Curie",
  shortTitle: "Parents Curie",
  schoolName: "Groupe scolaire Pierre et Marie Curie",
  city: "La Celle-Saint-Cloud",
  domain: "ecolecurie.fr",
  contactEmail: "pierremariecurielcsc@gmail.com",

  // Liens vers votre pétition (une URL par version linguistique)
  petitionUrls: {
    fr: "https://www.openpetition.eu/fr",
    ar: "https://www.openpetition.eu/fr",
    en: "https://www.openpetition.eu/fr",
    es: "https://www.openpetition.eu/fr",
    pt: "https://www.openpetition.eu/fr",
    it: "https://www.openpetition.eu/fr",
    de: "https://www.openpetition.eu/fr",
    uk: "https://www.openpetition.eu/fr",
    ru: "https://www.openpetition.eu/fr",
    tr: "https://www.openpetition.eu/fr",
    nl: "https://www.openpetition.eu/fr",
    ro: "https://www.openpetition.eu/fr",
    pl: "https://www.openpetition.eu/fr",
    bg: "https://www.openpetition.eu/fr",
  } as Record<Lang, string>,

  // Vue publique directe des événements à venir (mode Planning / Agenda, sans compte Google requis)
  googleCalendarUrl: "https://calendar.google.com/calendar/embed?src=dd4d8b6729d7e6e049c21a2e6f0a567a444d2d1f3c7df9164d25fc5dab47376a%40group.calendar.google.com&ctz=Europe%2FParis&mode=AGENDA",

  // Lien d'abonnement direct pour ajouter l'agenda à son propre calendrier Google
  googleCalendarSubscribeUrl: "https://calendar.google.com/calendar/u/0?cid=ZGQ0ZDhiNjcyOWQ3ZTZlMDQ5YzIxYTJlNmYwYTU2N2E0NDRkMmQxZjNjN2RmOTE2NGQyNWZjNWRhYjQ3Mzc2YUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t",

  // Lien vers le dossier Google Drive public (laissez "" pour masquer la carte Drive tant qu'il n'est pas utilisé)
  googleDriveUrl: "",

  // Lien vers le formulaire d'alerte / contact (Framaforms, Brevo ou Google Forms)
  alertFormUrl: "https://framaforms.org/",

  // Lien vers la page de préinscription scolaire de la mairie
  cityRegistrationUrl: "https://www.lacellesaintcloud.fr/",

  // Mesure d'audience européenne sans cookie (optionnel) : laissez "" pour zéro script tiers
  goatcounterCode: "ecolecurie",
};

// Helper pour gérer automatiquement la racine OVH ("/") et le sous-dossier GitHub Pages ("/mon-repo/")
export function withBase(pathname: string): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const cleanBase = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${cleanBase}${cleanPath}` || '/';
}

export const IS_PREVIEW = process.env.PREVIEW_MODE === 'true';
export const SHOW_DRAFTS = process.env.SHOW_DRAFTS === 'true';
