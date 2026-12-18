export interface ProjectShot {
  id: string;
  label: string;
  caption: string;
  src: string;
  device: 'desktop' | 'mobile';
}

export interface ProjectPaletteSwatch {
  name: string;
  hex: string;
}

export interface ProjectItem {
  id: 'aegean' | 'forno' | 'crumb';
  number: string;
  name: string;
  category: string;
  conceptBadge: string;
  tagline: string;
  shortDescription: string;
  extendedStory: string;
  challenge: string;
  craftHighlights: string[];
  role: string[];
  typography: string;
  palette: ProjectPaletteSwatch[];
  /**
   * Configure external deployed URLs via Vite environment variables:
   *   VITE_AEGEAN_URL, VITE_FORNO_URL, VITE_CRUMB_URL
   * When left empty, "Explore Live Project" opens the built-in interactive
   * desktop/mobile exhibition preview rather than linking to a fake destination.
   */
  liveUrl: string | null;
  liveEnvKey: string;
  desktopShots: ProjectShot[];
  mobileShots: ProjectShot[];
  accentBg: string;
  accentFg: string;
  accentHighlight: string;
}

const cleanUrl = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
};

export const PROJECTS: Record<'aegean' | 'forno' | 'crumb', ProjectItem> = {
  aegean: {
    id: 'aegean',
    number: '01',
    name: 'AEGEAN',
    category: 'Restaurant Website',
    conceptBadge: 'Concept Project · Fictional Brand',
    tagline: 'Where the Mediterranean Comes Alive.',
    shortDescription:
      'A nocturnal Mediterranean dining experience built in deep forest green, charcoal stone, muted sage, and editorial serif typography — rejecting postcard cliches in favor of quiet culinary atmosphere.',
    extendedStory:
      'AEGEAN reimagines how an independent Greek restaurant translates warmth and heritage onto a screen. Designed mobile-first from 375px upward, the site pairs atmospheric full-bleed dish photography with an interactive multi-course menu switcher and a frictionless table reservation flow.',
    challenge:
      'Avoid the bright blue-and-white tourist stereotype while still feeling unmistakably coastal, rooted in Greek craft, and effortless to navigate on a phone while standing outside the restaurant.',
    craftHighlights: [
      'Mobile-first dark surface hierarchy (#252A26 charcoal & #263D32 forest green)',
      'Editorial serif display paired with restrained tracking and generous whitespace',
      'Live category menu navigation across Starters, Sea, Hearth, and Sweets',
      'Validated client-side demo table reservation flow with instant confirmation state',
    ],
    role: ['Art Direction', 'Mobile-First UI', 'Frontend Architecture', 'Motion Design'],
    typography: 'Editorial Serif Display · Modern Humanist Sans',
    palette: [
      { name: 'Charcoal Stone', hex: '#252A26' },
      { name: 'Deep Forest', hex: '#263D32' },
      { name: 'Muted Sage', hex: '#849581' },
      { name: 'Soft Off-White', hex: '#F4F3ED' },
    ],
    liveUrl: cleanUrl(import.meta.env.VITE_AEGEAN_URL as string | undefined),
    liveEnvKey: 'VITE_AEGEAN_URL',
    desktopShots: [
      {
        id: 'aegean-d-hero',
        label: 'Hero',
        caption: 'Full-viewport editorial opening with charred octopus photography and split hierarchy.',
        src: '/screenshots/aegean-desktop-hero.webp',
        device: 'desktop',
      },
      {
        id: 'aegean-d-menu',
        label: 'Menu',
        caption: 'Interactive course tabs with restrained pricing typography and dish notes.',
        src: '/screenshots/aegean-desktop-menu.webp',
        device: 'desktop',
      },
      {
        id: 'aegean-d-story',
        label: 'Story',
        caption: 'Coastal heritage narrative framed against warm dining room photography.',
        src: '/screenshots/aegean-desktop-story.webp',
        device: 'desktop',
      },
      {
        id: 'aegean-d-reserve',
        label: 'Reserve',
        caption: 'Clean reservation form with date, party size, and validated demo booking state.',
        src: '/screenshots/aegean-desktop-reserve.webp',
        device: 'desktop',
      },
    ],
    mobileShots: [
      {
        id: 'aegean-m-hero',
        label: 'Mobile Hero',
        caption: 'Designed at 390px with full-bleed atmospheric framing and thumb-ready primary actions.',
        src: '/screenshots/aegean-mobile-hero.webp',
        device: 'mobile',
      },
      {
        id: 'aegean-m-menu',
        label: 'Mobile Menu',
        caption: 'Single-column editorial menu rhythm with effortless category switching.',
        src: '/screenshots/aegean-mobile-menu.webp',
        device: 'mobile',
      },
    ],
    accentBg: '#1D2B24',
    accentFg: '#F4F3ED',
    accentHighlight: '#849581',
  },

  forno: {
    id: 'forno',
    number: '02',
    name: 'FORNO',
    category: 'Pizzeria Website',
    conceptBadge: 'Concept Project · Fictional Brand',
    tagline: 'A Little Slice of Italy.',
    shortDescription:
      'A tactile Italian pizzeria identity dressed in warm parchment off-white, pomodoro red, and basil green — anchored by an interactive circular pizza menu and a persistent live ordering bag.',
    extendedStory:
      'FORNO brings the kinetic energy of a neighborhood wood-fired oven to the browser. Instead of burying food behind generic e-commerce grids, the experience centers around a tactile circular menu selector, real-time size and quantity controls, and a slide-out demo bag with validated checkout.',
    challenge:
      'Balance bold Italian poster typography and rich food photography with a genuinely usable ordering flow where selecting crusts, adjusting quantities, and reviewing the bag feels immediate.',
    craftHighlights: [
      'Warm parchment, pomodoro red, and basil green editorial broadsheet system',
      'Interactive circular pizza selector linking overhead wood-fired photography to live pricing',
      'Persistent frontend demo bag drawer with size selection, line-item merging, and totals',
      'Validated demo checkout flow with clear fictional concept labeling',
    ],
    role: ['Visual Identity', 'Interactive Menu UX', 'Cart State Engineering', 'Responsive Design'],
    typography: 'Oswald Display · Cormorant Garamond · DM Sans',
    palette: [
      { name: 'Warm Parchment', hex: '#FBF7F0' },
      { name: 'Pomodoro Red', hex: '#C63D2F' },
      { name: 'Basil Green', hex: '#2E5E44' },
      { name: 'Oven Charcoal', hex: '#231F1E' },
    ],
    liveUrl: cleanUrl(import.meta.env.VITE_FORNO_URL as string | undefined),
    liveEnvKey: 'VITE_FORNO_URL',
    desktopShots: [
      {
        id: 'forno-d-hero',
        label: 'Hero',
        caption: 'Sunlit Italian editorial hero with condensed display type and wood-fired margherita.',
        src: '/screenshots/forno-desktop-hero.webp',
        device: 'desktop',
      },
      {
        id: 'forno-d-menu',
        label: 'Circular Menu',
        caption: 'Interactive menu showcasing overhead pies, ingredients, sizing, and direct bag actions.',
        src: '/screenshots/forno-desktop-menu.webp',
        device: 'desktop',
      },
      {
        id: 'forno-d-bag',
        label: 'Order Bag',
        caption: 'Slide-out ordering drawer with live subtotal calculation and demo checkout.',
        src: '/screenshots/forno-desktop-bag.webp',
        device: 'desktop',
      },
      {
        id: 'forno-d-story',
        label: 'Craft & Story',
        caption: '48-hour dough fermentation and wood-fired oven storytelling panels.',
        src: '/screenshots/forno-desktop-story.webp',
        device: 'desktop',
      },
    ],
    mobileShots: [
      {
        id: 'forno-m-hero',
        label: 'Mobile Hero',
        caption: 'Thumb-friendly navigation, bag badge, and punchy typographic hierarchy on mobile.',
        src: '/screenshots/forno-mobile-hero.webp',
        device: 'mobile',
      },
      {
        id: 'forno-m-menu',
        label: 'Mobile Menu',
        caption: 'Streamlined mobile pizza browsing with immediate add-to-bag controls.',
        src: '/screenshots/forno-mobile-menu.webp',
        device: 'mobile',
      },
    ],
    accentBg: '#FBF7F0',
    accentFg: '#231F1E',
    accentHighlight: '#C63D2F',
  },

  crumb: {
    id: 'crumb',
    number: '03',
    name: 'CRUMB',
    category: 'Interactive Brand Experience',
    conceptBadge: 'Concept Project · Fictional Brand',
    tagline: 'Scroll to Bake. Built Frame by Frame.',
    shortDescription:
      'A cinematic cookie brand experience choreographed around scroll-driven storytelling — transforming raw brown-butter dough into a golden, caramel-drizzled cookie as the visitor scrolls.',
    extendedStory:
      'CRUMB turns a product page into a tactile confectionary film. Using precision-composited photographic layers, DPR-aware canvas choreography, and scroll-mapped easing curves, each scroll gesture bakes the dough, drops Belgian chocolate chunks into place, pours warm caramel, and finishes with flaky sea salt.',
    challenge:
      'Create a jaw-dropping scroll-linked assembly sequence that feels physical and indulgent on desktop while remaining fluid, crisp, and lightweight on mobile devices.',
    craftHighlights: [
      'Multi-stage scroll-scrubbed cookie assembly from raw dough to finished bake',
      'Choreographed falling chocolate chunks, caramel drizzle, and flaky sea-salt layers',
      'Confectionary palette of soft blush pink, warm cookie beige, caramel, and deep cocoa',
      'Full flavor lineup and interactive box builder integrated after the narrative climax',
    ],
    role: ['Creative Direction', 'Scroll Choreography', 'Layered Asset Compositing', 'Interactive Dev'],
    typography: 'Playfair Display Serif · DM Sans',
    palette: [
      { name: 'Blush Pink', hex: '#F7DFE3' },
      { name: 'Cookie Beige', hex: '#F5E9DC' },
      { name: 'Warm Caramel', hex: '#C87D3B' },
      { name: 'Deep Cocoa', hex: '#3A1F18' },
    ],
    liveUrl: cleanUrl(import.meta.env.VITE_CRUMB_URL as string | undefined),
    liveEnvKey: 'VITE_CRUMB_URL',
    desktopShots: [
      {
        id: 'crumb-d-hero',
        label: 'Opening Frame',
        caption: 'Blush-and-cocoa entrance framing the signature hero cookie before scroll begins.',
        src: '/screenshots/crumb-desktop-hero.webp',
        device: 'desktop',
      },
      {
        id: 'crumb-d-flavors',
        label: 'Flavor Lineup',
        caption: 'Five signature cookies framed across cream, blush pink, and warm cookie beige.',
        src: '/screenshots/crumb-desktop-flavors.webp',
        device: 'desktop',
      },
      {
        id: 'crumb-d-glaze',
        label: 'Ingredients',
        caption: 'Tactile ingredient storytelling spotlighting butter, chocolate, caramel, and sea salt.',
        src: '/screenshots/crumb-desktop-scroll-glaze.webp',
        device: 'desktop',
      },
      {
        id: 'crumb-d-mid',
        label: 'Brand Story',
        caption: 'Editorial bakery narrative built around small-batch craft and warm typography.',
        src: '/screenshots/crumb-desktop-scroll-mid.webp',
        device: 'desktop',
      },
    ],
    mobileShots: [
      {
        id: 'crumb-m-hero',
        label: 'Mobile Stage',
        caption: 'Vertical scroll choreography framed cleanly for handheld screens.',
        src: '/screenshots/crumb-mobile-hero.webp',
        device: 'mobile',
      },
      {
        id: 'crumb-m-flavors',
        label: 'Mobile Flavors',
        caption: 'Touch-friendly flavor browsing and quick-add interactions.',
        src: '/screenshots/crumb-mobile-flavors.webp',
        device: 'mobile',
      },
    ],
    accentBg: '#F7E5E5',
    accentFg: '#3A1F18',
    accentHighlight: '#C87D3B',
  },
};

export const PROJECT_LIST: ProjectItem[] = [PROJECTS.aegean, PROJECTS.forno, PROJECTS.crumb];
