// The About page's testimonial bento (src/components/Testimonials.astro),
// with different partners from Home's. Quotes are word for word from the
// WordPress testimonial posts (exports/Testimonials.csv; their URLs redirect
// to the About page) and from Trustpilot; "[...]" marks a cut.
// Slots: see Testimonials.astro. Headshots are from each person's LinkedIn
// profile (December 2026); a tile without an avatar shows initials.

import type { Tile } from '../components/Testimonials.astro';
import mossLogo from '../assets/home/testimonials/moss-logo.svg';
import jmTitleCover from '../content/case-studies/jm-title-trinkler-law-website/cover.jpg';
import modlSketches from '../assets/services/modl-logo-sketches.webp';
import jordan from '../assets/about/testimonials/jordan-goldman.jpg';
import jon from '../assets/about/testimonials/jon-ciotti.jpg';
import paige from '../assets/about/testimonials/paige-isovitsch.jpg';
import jonKneen from '../assets/about/testimonials/jon-kneen.jpg';
import barak from '../assets/about/testimonials/barak-zitron.jpg';
import patrick from '../assets/about/testimonials/patrick-scheri.jpg';

export const aboutTestimonials: Tile[] = [
  {
    kind: 'quote',
    area: 'a',
    style: 'photo',
    quote: 'Our websites look better than ever, and the turnaround time exceeded our expectations.',
    name: 'Jordan P. Goldman, Esq.',
    role: 'Real Estate Attorney, JM Title Services',
    avatar: jordan,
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
    avatar: jon,
    stars: true,
  },
  {
    kind: 'quote',
    area: 'c',
    style: 'holo',
    quote: 'Working with Founding is a joy!',
    name: 'Paige Isovitsch',
    role: 'Creative Services Specialist, Moss & Associates',
    avatar: paige,
    display: true,
  },
  { kind: 'logo', area: 'd', src: mossLogo, alt: 'Moss & Associates' },
  {
    kind: 'quote',
    area: 'e',
    style: 'edge',
    quote:
      'Founding Creative has been an invaluable resource for my business since its inception. They expertly guided us through establishing our brand identity, developing a professional website, and creating effective marketing collateral. Their team has consistently delivered high-quality results and remains a trusted partner for all our creative needs. I highly recommend their services to any business seeking a dedicated and skilled creative partner.',
    // "John Keen" on Trustpilot and WordPress; Jon Kneen on LinkedIn, same title.
    name: 'Jon Kneen',
    role: 'Partner, SVP of Business Development, Metanoia',
    avatar: jonKneen,
    stars: true,
  },
  {
    kind: 'quote',
    area: 'f',
    style: 'photo',
    quote:
      'Whether you are wrangling philosophical brand-thoughts or fine tuning the last millimeter of your logo, Founding Creative is an amazing partner to have on your team.',
    name: 'Barak Zitron',
    role: 'CEO & Head of Design, MODL Outdoors',
    avatar: barak,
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
    role: 'Co-Lead, MIT Sloan Sports Analytics Conference',
    avatar: patrick,
  },
];
