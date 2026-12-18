# NORTHFRAME DESIGNS — Digital Portfolio Exhibition

An immersive, art-directed portfolio experience built for **NORTHFRAME DESIGNS** showcasing three concept website projects: **AEGEAN**, **FORNO**, and **CRUMB**.

## Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- GSAP + ScrollTrigger
- Lucide Icons

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Configuring Live Project URLs & Contact Email

Copy `.env.example` to `.env` (or configure environment variables in your host) to connect deployed external URLs:

```env
VITE_AEGEAN_URL=https://your-aegean-deployment.example
VITE_FORNO_URL=https://your-forno-deployment.example
VITE_CRUMB_URL=https://your-crumb-deployment.example
VITE_CONTACT_EMAIL=hello@your-domain.example
```

When external URLs are not configured, clicking **Explore Live Preview** opens the built-in interactive Desktop/Mobile screenshot inspector so no link ever points to a fake destination.
