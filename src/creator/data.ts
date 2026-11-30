// Same shapes and rules as the website: frontend/src/lib/bio.ts, bioSocials.ts and mediaKit.ts
import { api, SITE_URL } from '../api';

export type LinkType = 'link' | 'social' | 'youtube' | 'product';

export type BioLink = {
  id: number;
  type: LinkType;
  title: string;
  url: string;
  thumbnail?: string | null;
  platform?: string | null;
  price?: string | null;
  is_active?: boolean;
};

export type Profile = {
  name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  cover_url?: string | null;
};

export type Look = { font: string | null; bg: string | null; button: string | null; avatar: string | null };

export type KitStat = { platform: string; followers: string; avg_views: string | null; url?: string | null; engagement?: string | null };
export type KitRate = { title: string; price: string; details?: string | null; popular?: boolean };
export type KitContent = { title: string; url: string; views: string | null };
export type KitCollab = { brand: string; note: string | null; url: string | null };
export type Audience = {
  female: number | null;
  male: number | null;
  cities: string | null;
  ages: { label: string; percent: number }[] | null;
};

export type MediaKit = {
  enabled: boolean;
  about: string | null;
  category: string | null;
  location: string | null;
  languages: string | null;
  stats: KitStat[];
  rates: KitRate[];
  collabs: KitCollab[];
  content?: KitContent[] | null;
  audience?: Audience | null;
  style?: string | null;
  font?: string | null;
  accent?: string | null;
  reply_note?: string | null;
};

export type BioPage = {
  id: number;
  username: string;
  status: 'draft' | 'published';
  profile: Profile;
  theme: string;
  links: BioLink[];
  enquiries?: boolean;
  button_style?: string;
  product_view?: 'grid' | 'list';
  look?: Look | null;
  media_kit?: MediaKit | null;
  watermark_removed?: boolean;
  blocked_reason?: string | null;
};

export type BioConfig = {
  premium_themes: string[];
  max_links: number;
  ai_enabled: boolean;
  /** Pages this creator may have; null means no limit. Missing from an older server. */
  page_limit?: number | null;
};
export type Enquiry = { id: number; name: string; contact: string; message: string; read_at: string | null; created_at: string };
export type Stats = {
  views: number;
  clicks: number;
  ctr: number;
  links: { id: number; title: string; clicks: number; ctr: number }[];
  channels: Record<string, number>;
};
export type KitStats = {
  week: { views: number; visitors: number };
  month: { views: number; visitors: number };
  total: number;
  last_viewed_at: string | null;
};
export type HandleCheck = { available: boolean; message: string; suggestions: string[] };

export const NO_LOOK: Look = { font: null, bg: null, button: null, avatar: null };

// Rules used when the server does not send its own
export const DEFAULT_CONFIG: BioConfig = {
  premium_themes: ['sunset', 'forest', 'rose', 'plum', 'neon', 'lavender'],
  max_links: 50,
  ai_enabled: true,
};

export type Theme = { id: string; label: string; page: string; text: string; muted: string; card: string; border: string };

// Gradient themes of the website are shown here with their first colour
export const THEMES: Theme[] = [
  { id: 'default', label: 'Clean', page: '#f8fafc', text: '#0f172a', muted: '#475569', card: '#ffffff', border: '#cbd5e1' },
  { id: 'midnight', label: 'Midnight', page: '#0b1120', text: '#f8fafc', muted: '#cbd5e1', card: '#1e293b', border: '#334155' },
  { id: 'sunset', label: 'Sunset', page: '#fed7aa', text: '#431407', muted: '#7c2d12', card: '#fff7ed', border: '#fdba74' },
  { id: 'forest', label: 'Forest', page: '#052e16', text: '#f0fdf4', muted: '#bbf7d0', card: '#166534', border: '#22c55e' },
  { id: 'rose', label: 'Rose', page: '#fff1f2', text: '#4c0519', muted: '#9f1239', card: '#ffffff', border: '#fda4af' },
  { id: 'ocean', label: 'Ocean', page: '#e0f2fe', text: '#082f49', muted: '#075985', card: '#ffffff', border: '#7dd3fc' },
  { id: 'peach', label: 'Peach', page: '#fdf4f1', text: '#431021', muted: '#7b1e4e', card: '#ffffff', border: '#ffb199' },
  { id: 'mono', label: 'Mono', page: '#ffffff', text: '#000000', muted: '#404040', card: '#ffffff', border: '#000000' },
  { id: 'plum', label: 'Plum', page: '#4a0f2e', text: '#fff5f2', muted: '#ffcbbb', card: '#7b1e4e', border: '#ffb199' },
  { id: 'neon', label: 'Neon', page: '#09090b', text: '#ecfccb', muted: '#bef264', card: '#18181b', border: '#a3e635' },
  { id: 'lavender', label: 'Lavender', page: '#ede9fe', text: '#2e1065', muted: '#5b21b6', card: '#ffffff', border: '#c4b5fd' },
];

export const BUTTON_STYLES = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'pill', label: 'Pill' },
  { id: 'square', label: 'Square' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'outline', label: 'Outline' },
];
export const BIO_FONTS = [
  { id: 'default', label: 'Default' },
  { id: 'bold', label: 'Bold' },
  { id: 'clean', label: 'Clean' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
];
export const AVATAR_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
];
export const SWATCHES = ['#ffffff', '#fdf4f1', '#ffb199', '#7b1e4e', '#1d4ed8', '#0f6b4f', '#d9f26a', '#14161f'];

export const KIT_ACCENT = '#7b1e4e';
export const KIT_ACCENTS = ['#7b1e4e', '#c2410c', '#0f6b4f', '#1d4ed8', '#6d28d9', '#14161f', '#ffb199', '#d9f26a'];
export const KIT_STYLES = [
  { id: 'editorial', label: 'Magazine', hint: 'Warm paper, serif headings' },
  { id: 'bold', label: 'Bold', hint: 'Dark, big type, hard shadows' },
  { id: 'minimal', label: 'Minimal', hint: 'White space and thin lines' },
  { id: 'soft', label: 'Soft', hint: 'Tinted background, round cards' },
];
export const KIT_FONTS = [
  { id: 'auto', label: 'Theme font' },
  { id: 'modern', label: 'Modern' },
  { id: 'serif', label: 'Serif' },
  { id: 'clean', label: 'Clean' },
  { id: 'rounded', label: 'Rounded' },
];
export const AGE_GROUPS = ['13-17', '18-24', '25-34', '35-44', '45+'];

const profile = (base: string) => (value: string) => `${base}${encodeURIComponent(value.replace(/^@/, ''))}`;

// Keep the ids in step with BioLink::PLATFORMS in the API
export const SOCIALS: { id: string; label: string; hint: string; url: (value: string) => string }[] = [
  { id: 'instagram', label: 'Instagram', hint: 'username or profile link', url: profile('https://instagram.com/') },
  { id: 'youtube', label: 'YouTube', hint: '@channel or channel link', url: profile('https://youtube.com/@') },
  { id: 'facebook', label: 'Facebook', hint: 'username or page link', url: profile('https://facebook.com/') },
  { id: 'x', label: 'X (Twitter)', hint: 'username or profile link', url: profile('https://x.com/') },
  { id: 'linkedin', label: 'LinkedIn', hint: 'username or profile link', url: profile('https://linkedin.com/in/') },
  { id: 'whatsapp', label: 'WhatsApp', hint: 'number with country code, e.g. 919876543210', url: (v) => `https://wa.me/${v.replace(/\D/g, '')}` },
  { id: 'telegram', label: 'Telegram', hint: 'username or link', url: profile('https://t.me/') },
  { id: 'snapchat', label: 'Snapchat', hint: 'username', url: profile('https://snapchat.com/add/') },
  { id: 'threads', label: 'Threads', hint: 'username or link', url: profile('https://threads.net/@') },
  { id: 'pinterest', label: 'Pinterest', hint: 'username or link', url: profile('https://pinterest.com/') },
  { id: 'github', label: 'GitHub', hint: 'username or link', url: profile('https://github.com/') },
  { id: 'discord', label: 'Discord', hint: 'invite link', url: profile('https://discord.gg/') },
  { id: 'email', label: 'Email', hint: 'you@example.com', url: (v) => `mailto:${v}` },
  { id: 'phone', label: 'Phone', hint: 'phone number', url: (v) => `tel:${v.replace(/\s/g, '')}` },
  { id: 'website', label: 'Website', hint: 'https://yoursite.com', url: (v) => `https://${v}` },
];

export const social = (id: string | null | undefined) => SOCIALS.find((item) => item.id === id);

export function socialUrl(platformId: string, raw: string): string {
  const value = raw.trim();
  if (!value || /^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  if (platformId !== 'email' && /^[\w-]+(\.[\w-]+)+\//.test(value)) return `https://${value}`;
  return social(platformId)?.url(value) ?? value;
}

/** People type "instagram.com/me" or a bare email; add the scheme the API expects. */
export function normalizeUrl(raw: string): string {
  const url = raw.trim();
  if (!url || /^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(url)) return `mailto:${url}`;
  if (/^\+?[0-9][0-9\-()]{6,}$/.test(url)) return `tel:${url}`;
  return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
}

export const youtubeId = (url: string) =>
  url.match(/^https?:\/\/(?:(?:www|m)\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i)?.[1] ??
  null;

/** Black or white, whichever can be read on this #rrggbb colour. */
export function readableOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

/** The theme with the creator's own colours on top; text stays readable. */
export function styledTheme(id: string, look: Look) {
  const base = THEMES.find((theme) => theme.id === id) ?? THEMES[0];
  const theme = { ...base, cardText: base.text };
  if (look.bg) {
    theme.page = look.bg;
    theme.text = theme.muted = readableOn(look.bg);
  }
  if (look.button) {
    theme.card = theme.border = look.button;
    theme.cardText = readableOn(look.button);
  }
  return theme;
}

export const pageUrl = (page: { username: string }) => `${SITE_URL}/@${page.username}`;
export const kitUrl = (page: { username: string }) => `${pageUrl(page)}/media-kit`;

export const creatorApi = {
  pages: () => api<{ data: BioPage[]; config?: BioConfig }>('/bio-pages'),
  create: (body: { username: string; name: string; headline?: string }) => api<{ data: BioPage }>('/bio-pages', { body }),
  checkHandle: (username: string, pageId?: number) =>
    api<HandleCheck>(`/username/check?username=${encodeURIComponent(username)}${pageId ? `&exclude_page_id=${pageId}` : ''}`),
  update: (id: number, body: object) => api<{ data: BioPage }>(`/pages/${id}/bio`, { method: 'PUT', body }),
  remove: (id: number) => api(`/pages/${id}`, { method: 'DELETE' }),
  setStatus: (id: number, status: 'draft' | 'published') => api(`/pages/${id}/status`, { method: 'PUT', body: { status } }),
  setHandle: (id: number, username: string) => api(`/pages/${id}/username`, { method: 'PUT', body: { username } }),
  addLink: (id: number, body: object) => api(`/pages/${id}/links`, { body }),
  updateLink: (id: number, linkId: number, body: object) => api(`/pages/${id}/links/${linkId}`, { method: 'PUT', body }),
  deleteLink: (id: number, linkId: number) => api(`/pages/${id}/links/${linkId}`, { method: 'DELETE' }),
  reorder: (id: number, ids: number[]) => api(`/pages/${id}/links/reorder`, { method: 'PUT', body: { ids } }),
  suggest: (id: number, about: string) =>
    api<{ data: { headline: string; bio: string }; remaining: number }>(`/pages/${id}/bio/suggest`, { body: { about } }),
  stats: (id: number, days: number) => api<{ data: Stats }>(`/pages/${id}/link-stats?days=${days}`),
  kitStats: (id: number) => api<{ data: KitStats }>(`/pages/${id}/media-kit-stats`),
  enquiries: (id: number) => api<{ enabled: boolean; data: Enquiry[] }>(`/pages/${id}/enquiries`),
  readEnquiry: (id: number, enquiryId: number) => api(`/pages/${id}/enquiries/${enquiryId}/read`, { method: 'PUT' }),
  deleteEnquiry: (id: number, enquiryId: number) => api(`/pages/${id}/enquiries/${enquiryId}`, { method: 'DELETE' }),
};
