import type { ImageMetadata } from 'astro';
import titus from '../assets/team/titus.webp';
import tyler from '../assets/team/tyler.webp';
import stacey from '../assets/team/stacey.webp';
import sasha from '../assets/team/sasha.webp';
import jamie from '../assets/team/jamie.webp';
import blake from '../assets/team/blake.webp';

// The Founding Creative team, in one place for the About page, the homepage,
// the footer, and the SiteLaunch pages. LinkedIn profiles come from the photo
// links on the live About page (its corner tabs all point to one profile by
// mistake).

export interface Person {
  name: string;
  /** First name, for small avatars. */
  short: string;
  role: string;
  photo: ImageMetadata;
  linkedin: string;
  /** Bio paragraph for the About page lightbox, drawn only from the person's
   * LinkedIn profile. Shown when set. */
  bio?: string;
  /** A more personal note under the bio. Shown when set. */
  personal?: string;
}

export const people = {
  titus: {
    name: 'Josh Titus',
    short: 'Titus',
    role: 'Brand & Marketing Design',
    photo: titus,
    linkedin: 'https://www.linkedin.com/in/tituscreative/',
    bio: 'Josh co-founded Founding Creative in 2024 and leads brand and marketing design. Before that, he ran his own studio, Titus Creative, for nearly 16 years. He was Senior Art Director & Designer at Leafly, a contract Senior Art Director for Jack Morton Worldwide, and a fractional creative partner to teams like Moss, Turntide Technologies and Super Hi-Fi. He is also Chief Strategy Officer at Vector Ops Firm, which delivers creative to federal teams. Josh studied graphic design at The Art Institutes, where he earned honors for Best Digital Portfolio.',
  },
  tyler: {
    name: 'Tyler Lukey',
    short: 'Tyler',
    role: 'Systems & Product Design',
    photo: tyler,
    linkedin: 'https://www.linkedin.com/in/tylerlukey/',
    bio: 'Tyler is a partner at Founding Creative, leading systems and product design. Before that, Tyler was the first in-house marketing designer at climate-tech company Turntide Technologies, then its Creative Lead. That followed ten years at MIG (Multi Image Group), going from Visual Designer to Senior Interactive and Visual Designer and building interactive experiences and event branding for Fortune 500 companies. Earlier work includes branding dozens of musicians at Slip N Slide Records. Tyler is also Chief Technology Officer at Vector Ops Firm, and studied graphic design at The Art Institutes.',
  },
  stacey: {
    name: 'Stacey Cuzzacrea',
    short: 'Stacey',
    role: 'Creative Production Coordinator',
    photo: stacey,
    linkedin: 'https://www.linkedin.com/in/stacey-cuzzacrea-1ab16421b/',
    bio: "Stacey joined Founding Creative in 2024 to coordinate creative projects, from scheduling and client communication to video editing. She came from the jewelry world, where she managed production of custom pieces at Abby Sparks Jewelry, then designed and sold custom jewelry at Sarah O. Jewelry. Her background also includes oil and gas administration at Antero Resources and more than a decade in cosmetology, with a focus on men's grooming and barbering. Her motto: always thinking, always improving.",
  },
  sasha: {
    name: 'Sasha Beck',
    short: 'Sasha',
    role: 'Senior Designer',
    photo: sasha,
    linkedin: 'https://www.linkedin.com/in/sashambeck/',
    bio: "Sasha is an award-winning graphic designer and art director. She spent nine years with the Miami HEAT, growing from freelance layout designer to Senior Graphic Designer, with work spanning campaigns, large-format signage, clothing concepts and social content. As a Senior Designer at Leafly, she led design for the Breaking News team and expanded the company's brand standards. She returned to the Miami HEAT as Art Director in 2023. Sasha holds a Bachelor of Science in graphic design from the Art Institute of Fort Lauderdale.",
  },
  jamie: {
    name: 'Jamie Caceres',
    short: 'Jamie',
    role: 'Marketing Director',
    photo: jamie,
    linkedin: 'https://www.linkedin.com/in/jamie-caceres-lukey/',
    bio: 'Jamie leads marketing and coordinates creative production at Founding Creative. Before joining in 2025, she managed seven B2B social media profiles across Expedia Group brands, including Vrbo. She also ran community marketing and marketing projects at Lazydays, and spent more than four years at YouFit Gyms, working her way up from Marketing Coordinator to Digital Marketing Manager. Earlier stops include teaching English in Nagoya, Japan, and working as a surf instructor and Promotions Coordinator at Ron Jon Surf Shop. She has a degree in advertising from the University of Florida.',
  },
  blake: {
    name: 'Blake Hickey',
    short: 'Blake',
    role: 'Account Executive',
    photo: blake,
    linkedin: 'https://www.linkedin.com/in/blakehickey/',
    bio: 'Blake has 20 years of experience in lead generation, paid search, marketing automation and video, and has directed more than $5 million in ad spend. He is Marketing Director at Microtech IT & Cybersecurity Services and the founder of Hickey Media, his marketing, video and design consultancy. Before that, he built and led the marketing team at Premium Digital Control & Automation, and spent six years at BC Surf and Sport, where he produced more than 100 product and tutorial videos. Blake studied graphic design at the Art Institute of Fort Lauderdale.',
  },
} satisfies Record<string, Person>;

export type PersonKey = keyof typeof people;

/** The team in a given order (each page follows its live order). */
export const team = (order: PersonKey[] = ['titus', 'tyler', 'stacey', 'sasha', 'jamie', 'blake']): Person[] =>
  order.map((key) => people[key]);
