export interface ChapterNavItem {
  id: string;
  code: string;
  label: string;
  subtitle: string;
}

export const STUDIO = {
  name: 'NORTHFRAME DESIGNS',
  shortName: 'NORTHFRAME',
  descriptorTop: 'INDEPENDENT DIGITAL STUDIO',
  descriptorBottom: 'DESIGN · DEVELOPMENT · EXPERIENCE',
  instagramUrl: 'https://www.instagram.com/northframe.designs/',
  instagramHandle: '@northframe.designs',
  // Optional: set VITE_CONTACT_EMAIL in .env to enable direct mailto launch alongside Instagram DM
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || '',
} as const;

export const CHAPTERS: ChapterNavItem[] = [
  { id: 'entrance', code: '00', label: 'ENTRANCE', subtitle: 'Opening Sequence' },
  { id: 'project-aegean', code: '01', label: 'AEGEAN', subtitle: 'Restaurant Website' },
  { id: 'project-forno', code: '02', label: 'FORNO', subtitle: 'Pizzeria Website' },
  { id: 'project-crumb', code: '03', label: 'CRUMB', subtitle: 'Interactive Brand Experience' },
  { id: 'studio', code: '04', label: 'STUDIO', subtitle: 'Point of View' },
  { id: 'finale', code: '05', label: 'FINALE', subtitle: 'Start a Project' },
];
