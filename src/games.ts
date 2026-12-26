export interface Game {
  id: number; title: string; description: string; image: string; url: string;
  worth?: string; ends?: number; store: string;
}

const API = 'https://www.gamerpower.com/api/filter?platform=epic-games-store.steam&type=game';

const isHttps = (v: unknown): v is string => typeof v === 'string' && v.startsWith('https://');

// Treats the API response as untrusted: bad entries are dropped.
export function parseGames(data: unknown): Game[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((d: any): Game[] => {
    const url = d?.open_giveaway_url ?? d?.open_giveaway;
    if (typeof d?.id !== 'number' || typeof d.title !== 'string' || !isHttps(url) || d.status === 'Expired') return [];
    const ends = Date.parse(`${String(d.end_date).replace(' ', 'T')}Z`);
    const platforms = String(d.platforms ?? '');
    return [{
      id: d.id,
      title: d.title.replace(/\s+Giveaway$/i, '').slice(0, 250),
      description: String(d.description ?? '').slice(0, 300),
      image: isHttps(d.image) ? d.image : '',
      url,
      worth: d.worth && d.worth !== 'N/A' ? String(d.worth) : undefined,
      ends: Number.isNaN(ends) ? undefined : Math.floor(ends / 1000),
      store: platforms.includes('Epic') ? 'Epic Games' : platforms.includes('Steam') ? 'Steam' : 'PC',
    }];
  });
}

export async function fetchGames(f: typeof fetch = fetch): Promise<Game[]> {
  const res = await f(API, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`GamerPower returned ${res.status}`);
  // 201 means "no active giveaways".
  return res.status === 201 ? [] : parseGames(await res.json());
}
