// Listings come from the QuantWeb CRM (Supabase) so the owner can manage boats themselves.
// The URL and publishable key are public by design (the database only returns Live/Sold listings to them).
// If the CRM isn't configured or can't be reached, the site falls back to the built-in list in boats.ts.
import { boats as localBoats, type Boat, type PhotoRef } from './boats';

export const CRM = {
  url: import.meta.env.PUBLIC_CRM_URL ?? 'https://eahtbcrwiwjbmmqpfuvn.supabase.co',
  key: import.meta.env.PUBLIC_CRM_KEY ?? 'sb_publishable_ueMsDojXj2exexplcCqeGg_oCxAsdX-',
  business: 'd13629a7-8c7e-4c4c-91dd-0434385315fe', // Loughside Boat Sales in the QuantWeb CRM
};

type Kind = 'boat' | 'trailer';
type Row = {
  slug: string; status: 'published' | 'sold'; title: string; price: string | null; price_note: string | null; badge: string | null;
  location: string | null; headline: string | null; body: string | null; viewing: string | null; attrs: Record<string, string>;
  sections: { title: string; items: string[] }[]; photos: { base: string; widths: number[]; w: number; h: number; alt?: string; ext?: string; wm?: boolean }[];
  videos?: { id?: unknown; tall?: unknown }[];
};

// Trailer details the owner fills in on the CRM, shown under the price on a trailer's page.
const TRAILER_FACTS: [string, string][] = [['condition', 'Condition'], ['load', 'Max load'], ['length', 'Suits boats up to'], ['axles', 'Axles']];

const photo = (p: Row['photos'][number]): PhotoRef => {
  const u = (w: number) => `${CRM.url}/storage/v1/object/public/listing-photos/${p.base}-${w}.${p.ext || 'webp'}`;
  return { src: u(p.widths[p.widths.length - 1]), srcset: p.widths.map((w) => `${u(w)} ${w}w`).join(', '), w: p.w, h: p.h, ...(p.wm && { wm: true }) };
};

const toBoat = (l: Row, kind: Kind): Boat => ({
  slug: l.slug,
  title: l.title,
  year: l.attrs?.year || '',
  make: l.attrs?.make || '',
  model: l.attrs?.model || '',
  headline: l.headline || undefined,
  price: l.price || 'Price on request',
  priceNote: l.price_note || undefined,
  status: l.status === 'sold' ? 'Sold' : l.badge || undefined,
  sold: l.status === 'sold',
  location: l.location || undefined,
  summary: l.headline || '',
  sections: (l.sections || []).filter((s) => s.title && s.items?.length),
  body: (l.body || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
  viewing: l.viewing || undefined,
  photos: (l.photos || []).map(photo),
  oldUrl: '',
  // only well-formed YouTube ids ever reach the page (the database checks this too)
  videos: (Array.isArray(l.videos) ? l.videos : [])
    .filter((v) => typeof v?.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(v.id))
    .map((v) => ({ id: v.id as string, tall: v.tall === true })),
  ...(kind === 'trailer' && {
    meta: [l.attrs?.make, l.attrs?.condition].filter(Boolean) as string[],
    facts: TRAILER_FACTS.map(([k, label]) => ({ label, value: l.attrs?.[k] || '' })).filter((f) => f.value),
  }),
});

// Live and sold listings of one kind, in the owner's order; null if the CRM can't be reached.
async function getListings(kind: Kind): Promise<Boat[] | null> {
  if (!CRM.url || !CRM.key) return null;
  try {
    const q = new URLSearchParams({
      select: 'slug,status,title,price,price_note,badge,location,headline,body,viewing,attrs,sections,photos,videos',
      business_id: `eq.${CRM.business}`,
      kind: `eq.${kind}`,
      status: 'in.(published,sold)',
      order: 'status.asc,sort.asc,updated_at.desc',
    });
    const res = await fetch(`${CRM.url}/rest/v1/listings?${q}`, { headers: { apikey: CRM.key }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`CRM ${res.status}`);
    const rows = (await res.json()) as Row[];
    // live ones first, sold ones after (status.asc sorts "published" before "sold")
    return rows.filter((r) => r.photos?.length).map((r) => toBoat(r, kind));
  } catch (e) {
    console.error(`[crm] couldn't load ${kind}s:`, (e as Error).message);
    return null;
  }
}
// Boats fall back to the built-in list in boats.ts; trailers to none (the Trailers page then shows its text only).
export const getBoats = async (): Promise<Boat[]> => (await getListings('boat')) ?? localBoats;
export const getTrailers = async (): Promise<Boat[]> => (await getListings('trailer')) ?? [];

// Website photos the owner has swapped in the CRM ("Website photos"), keyed by slot (home-hero, brokerage-hero,
// blade-1…4). An empty slot, or a CRM that can't be reached, means the page keeps its built-in picture.
export type SitePhotos = Record<string, Exclude<PhotoRef, string>>;
export async function getSitePhotos(): Promise<SitePhotos> {
  if (!CRM.url || !CRM.key) return {};
  try {
    const q = new URLSearchParams({ select: 'slot,photo', business_id: `eq.${CRM.business}` });
    const res = await fetch(`${CRM.url}/rest/v1/site_photos?${q}`, { headers: { apikey: CRM.key }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`CRM ${res.status}`);
    const rows = (await res.json()) as { slot: string; photo: Row['photos'][number] }[];
    return Object.fromEntries(rows.filter((r) => r.photo?.base && r.photo.widths?.length).map((r) => [r.slot, photo(r.photo) as Exclude<PhotoRef, string>]));
  } catch (e) {
    console.error('[crm] using built-in site photos:', (e as Error).message);
    return {};
  }
}
// The smallest uploaded size that is at least `min` px wide (for places that can't use a srcset, e.g. SVG <image>).
export const sizeUrl = (p: Exclude<PhotoRef, string>, min: number) => {
  const all = p.srcset.split(', ').map((x) => { const [u, w] = x.split(' '); return { u, w: parseInt(w) }; });
  return (all.find((x) => x.w >= min) ?? all[all.length - 1]).u;
};

// Short CDN cache (no stale copies) so changes made in the CRM show on the next refresh after ~10s.
export const LISTING_CACHE = 'public, max-age=0, s-maxage=10';
