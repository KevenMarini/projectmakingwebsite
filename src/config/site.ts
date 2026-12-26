/**
 * Central site configuration — update your real contact links here before publishing.
 * Placeholder values are clearly marked so no fake company details are claimed.
 */
const customAdminPath = (import.meta.env.VITE_ADMIN_PATH as string | undefined)?.trim();

export const siteConfig = {
  brandName: 'ProjectJr',
  tagline: 'Ideas. Projects. Built.',
  statusText: 'Open for Project Collaborations',
  // Obscured admin portal route (never linked in public footer/navbar).
  // Override anytime by setting VITE_ADMIN_PATH in your build environment.
  adminPath: customAdminPath && customAdminPath.startsWith('/') ? customAdminPath : '/ops-pj-ctrl-9x7k2m',
  description:
    'A bunch of jobless engineering students turning free time into working projects — from school and college builds to Arduino circuits, ESP32 setups, websites, and other ideas if feasible.',
  contact: {
    email: 'hello@projectjr.example',
    whatsappNumber: '+91 00000 00000',
    whatsappHref:
      'https://wa.me/910000000000?text=Hi%20ProjectJr%2C%20I%20would%20like%20to%20discuss%20a%20project.',
    linkedinUrl: 'https://www.linkedin.com/',
    instagramUrl: 'https://www.instagram.com/',
    locationLabel: 'Independent Workshop · Remote & Physical Dispatch',
    placeholderNotice:
      'Replace placeholder contact details in src/config/site.ts with your active business email, WhatsApp number, and social profiles before launch.',
  },
  navLinks: [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
    { label: 'Projects', to: '/projects' },
    { label: 'Project Status', to: '/project-status' },
    { label: 'Our Process', to: '/process' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
};
