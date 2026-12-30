import type { ReactNode } from 'react';
import toptalBadge from './toptal-badge.html?raw';

// Everyone on the Team page. A person with a bio also gets a profile at /team/<slug>.
// A new profile address must also be added to function/index.js and public/sitemap.xml.
export const team: { slug: string; name: string; role: string; bio?: ReactNode; badge?: string }[] = [
  {
    slug: 'abhijith-v-k',
    name: 'Abhijith V K',
    role: 'Chief Technology Officer',
    bio: <>
      <p>Abhijith founded Pilatewave AI and leads its architecture, as a full-stack and AI engineer working mainly in Python and Go, with React and Vue on the front end.</p>
      <p>Earlier work includes an incident-resolution agent for Syngenta, a federated machine learning library at Devron, and work on the bot-builder platform at Gnani.ai.</p>
      <p>Member of the Toptal network since November 2022.</p>
    </>,
    badge: toptalBadge, // Toptal's own code, unchanged. Its styles apply only while the profile is open.
  },
  { slug: 'anila-g', name: 'Anila G', role: 'Project Manager' },
];
