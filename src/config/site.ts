/**
 * Central site configuration — update your real contact links here before publishing.
 * Placeholder values are clearly marked so no fake company details are claimed.
 */
export const siteConfig = {
  brandName: 'ProjectJuniors',
  tagline: 'Ideas. Projects. Built.',
  statusText: 'Open for Project Collaborations',
  description:
    'A creative engineering and digital development studio built by young innovators — turning ideas into working Arduino prototypes, embedded systems, IoT devices, and custom websites.',
  contact: {
    email: 'hello@projectjuniors.example',
    whatsappNumber: '+91 00000 00000',
    whatsappHref:
      'https://wa.me/910000000000?text=Hi%20ProjectJuniors%2C%20I%20would%20like%20to%20discuss%20a%20project.',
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
    { label: 'Our Process', to: '/process' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
};
