// The About page's testimonial bento (src/components/Testimonials.astro),
// with different partners from Home's. Quotes are word for word from the
// WordPress testimonial posts (exports/Testimonials.csv; their URLs redirect
// to the About page) and from Trustpilot; "[...]" marks a cut.
// Slots: see Testimonials.astro. A tile without an avatar shows initials.

import type { Tile } from '../components/Testimonials.astro';
import mossLogo from '../assets/home/testimonials/moss-logo.svg';
import jmTitleCover from '../content/case-studies/jm-title-trinkler-law-website/cover.jpg';
import modlSketches from '../assets/services/modl-logo-sketches.webp';

export const aboutTestimonials: Tile[] = [
  {
    kind: 'quote',
    area: 'a',
    style: 'photo',
    quote: 'Our websites look better than ever, and the turnaround time exceeded our expectations.',
    name: 'Jordan P. Goldman, Esq.',
    role: 'Real Estate Attorney, JM Title Services',
    background: jmTitleCover,
    display: true,
  },
  {
    kind: 'quote',
    area: 'b',
    style: 'edge',
    quote:
      "Working with Josh and Tyler is always a pleasure and what a treat to have them both under one roof! Founding Creative helped us launch our company's rebrand/website/misc marketing materials for the last 5 years now. Not only are they always on time with their work, it's above and beyond what we had asked for. The creative process is always collaborative and insightful. We can't say enough about this team and what they bring to the table time and time again!!!",
    name: 'Jon Ciotti',
    role: 'Co-Founder, The Nomadic Circle',
    stars: true,
  },
  {
    kind: 'quote',
    area: 'c',
    style: 'holo',
    quote: 'Working with Founding is a joy!',
    name: 'Paige Isovitsch',
    role: 'Creative Services Specialist, Moss & Associates',
    display: true,
  },
  { kind: 'logo', area: 'd', src: mossLogo, alt: 'Moss & Associates' },
  {
    kind: 'quote',
    area: 'e',
    style: 'edge',
    quote:
      'Founding Creative has been an invaluable resource for my business since its inception. They expertly guided us through establishing our brand identity, developing a professional website, and creating effective marketing collateral. Their team has consistently delivered high-quality results and remains a trusted partner for all our creative needs. I highly recommend their services to any business seeking a dedicated and skilled creative partner.',
    name: 'John Keen',
    role: 'Partner, SVP of Business Development, Metanoia',
    stars: true,
  },
  {
    kind: 'quote',
    area: 'f',
    style: 'photo',
    quote:
      'Whether you are wrangling philosophical brand-thoughts or fine tuning the last millimeter of your logo, Founding Creative is an amazing partner to have on your team.',
    name: 'Barak Zitron',
    role: 'MODL Outdoor',
    background: modlSketches,
    display: true,
  },
  {
    kind: 'quote',
    area: 'g',
    style: 'holo',
    quote:
      'Founding Creative was incredibly responsive to our ideas, quick to iterate, and helped elevate our event this year. [...] We would absolutely work with Founding Creative again in the future.',
    name: 'Patrick Scheri',
    role: 'MIT Sloan Sports Analytics Conference',
  },
];
