import type { ImageMetadata } from 'astro';

// The About hero's photo collage. To add or swap a photo, put a file with the
// name below in src/assets/about/ (WebP, max 2400px on the long edge) and
// update its alt text to describe what it actually shows. A tile with no file
// renders as a plain placeholder, so the page builds either way.
const files = import.meta.glob<ImageMetadata>('../assets/about/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
});

function photo(name: string): ImageMetadata | undefined {
  const match = Object.keys(files).find(
    (path) =>
      path
        .split('/')
        .pop()!
        .replace(/\.\w+$/, '') === name,
  );
  return match ? files[match] : undefined;
}

export interface CollagePhoto {
  /** File name in src/assets/about/, without the extension. */
  name: string;
  src?: ImageMetadata;
  alt: string;
  /** Grid area name, see PhotoCollage.astro */
  area: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';
}

const tiles: Omit<CollagePhoto, 'src'>[] = [
  { area: 'a', name: 'team-laptops', alt: 'Two teammates laughing at something on a laptop on a living-room sofa' },
  { area: 'b', name: 'team-break', alt: 'Two teammates laughing over coffee by a tall loft window' },
  { area: 'c', name: 'team-conversation', alt: 'Three teammates sharing a laugh over coffee at a worktable' },
  { area: 'd', name: 'team-kitchen', alt: 'The team laughing over breakfast at a long wooden table during an offsite' },
  { area: 'e', name: 'team-outdoors', alt: 'Three teammates talking on a patio under string lights' },
  { area: 'f', name: 'focus-booth', alt: 'A designer sketching on a tablet at a desk by the window' },
  {
    area: 'g',
    name: 'workshop',
    alt: 'A teammate walking two others through sticky notes and wireframes on a whiteboard',
  },
];

export const aboutPhotos: CollagePhoto[] = tiles.map((tile) => ({
  ...tile,
  src: photo(tile.name),
}));
