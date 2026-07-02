/** Verified Unsplash image IDs (HTTP 200) used across seed data. */
const BASE = 'https://images.unsplash.com/photo-';

export function img(id: string): string {
  return `${BASE}${id}?auto=format&fit=crop&w=800&q=80`;
}

/** Reliable fallback when a remote image fails to load. */
export function picsumFallback(seed: string): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/800`;
}

export const SAMPLE_IMAGES = {
  avatars: {
    alex: img('1494790108377-be9c29b29330'),
    priya: img('1438761681033-6461ffad8d80'),
    james: img('1507003211169-0a1dd7228f2d'),
    maya: img('1544005313-94ddf0286df2'),
    sarah: img('1573496359142-b8d87734a5a2'),
  },
  societies: {
    rugby: img('1431324155629-1a6deb1dec8d'),
    drama: img('1470229722913-7c0e2dbbafd3'),
    photo: img('1452587925148-ce544e77e70d'),
    charity: img('1529156069898-49953e39b3ac'),
  },
  sports: [
    img('1431324155629-1a6deb1dec8d'),
    img('1518611012118-696072aa579a'),
    img('1571019613454-1cb2f99b2d8b'),
    img('1552664730-d307ca884978'),
  ],
  arts: [
    img('1470229722913-7c0e2dbbafd3'),
    img('1493225457124-a3eb161ffa5f'),
    img('1514525253161-7a46d19cd819'),
    img('1591115765373-5207764f72e7'),
  ],
  charity: [
    img('1529156069898-49953e39b3ac'),
    img('1522202176988-66273c2fd55f'),
    img('1542838132-92c53300491e'),
    img('1488459716781-31db52582fe9'),
  ],
  equipment: [
    img('1452587925148-ce544e77e70d'),
    img('1516035069371-29a1b244cc32'),
    img('1502920917128-1aa500764cbd'),
    img('1486312338219-ce68d2c6f44d'),
  ],
  events: [
    img('1517248135467-4c7edcad34c4'),
    img('1591115765373-5207764f72e7'),
    img('1492684223066-81342ee5ff30'),
    img('1600880292203-757bb62b4baf'),
  ],
  campus: [
    img('1514525253161-7a46d19cd819'),
    img('1523240795612-9a054b0db644'),
    img('1486312338219-ce68d2c6f44d'),
    img('1522071820081-009f0129c71c'),
  ],
  travel: [
    img('1544716278-ca5e3f4abd8c'),
    img('1600880292203-757bb62b4baf'),
    img('1492684223066-81342ee5ff30'),
    img('1522071820081-009f0129c71c'),
  ],
  societiesCat: [
    img('1523240795612-9a054b0db644'),
    img('1573496359142-b8d87734a5a2'),
    img('1522071820081-009f0129c71c'),
    img('1611162616475-46b635cb6868'),
  ],
  emergency: [
    img('1529156069898-49953e39b3ac'),
    img('1522202176988-66273c2fd55f'),
    img('1578662996442-48f60103fc96'),
    img('1542838132-92c53300491e'),
  ],
} as const;

type ImagePoolKey =
  | 'sports'
  | 'arts'
  | 'charity'
  | 'equipment'
  | 'events'
  | 'campus'
  | 'travel'
  | 'societiesCat'
  | 'emergency';

const CATEGORY_MAP: Record<string, ImagePoolKey> = {
  Sports: 'sports',
  Arts: 'arts',
  Charity: 'charity',
  Equipment: 'equipment',
  Events: 'events',
  'Campus life': 'campus',
  Travel: 'travel',
  Societies: 'societiesCat',
  'Emergency support': 'emergency',
};

export function imagesForCategory(category: string): string[] {
  const key: ImagePoolKey = CATEGORY_MAP[category] ?? 'campus';
  return [...SAMPLE_IMAGES[key]];
}

export const DEFAULT_CAMPAIGN_IMAGE = SAMPLE_IMAGES.campus[0];
