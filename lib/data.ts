import { connectDB } from './db';
import { Setting, modelMap, PageDoc } from './models';

const clean = <T,>(d: T): T => JSON.parse(JSON.stringify(d));

export const defaultSettings = {
  gymName: 'FitForge Gym', tagline: 'Strength, yoga and coaching under one roof.', phone: '', whatsapp: '', email: '', address: '', city: '',
  mapEmbedUrl: '', mapLink: '', hours: [] as string[], holidays: '', social: {} as any, hero: {} as any, seo: {} as any,
  pixel: { enabled: false, pixelId: '' }, payment: { provider: '', enabled: false }, storageWarnPct: 80,
};
export type Settings = typeof defaultSettings;

export async function getSettings(): Promise<Settings> {
  try {
    await connectDB();
    const s = await Setting.findOne({ key: 'site' }).lean();
    return { ...defaultSettings, ...(s ? clean(s) : {}) } as Settings;
  } catch {
    return defaultSettings;
  }
}

/** Fetch list from a resource; returns [] if DB is unavailable so pages still render. */
export async function list<T = any>(key: string, filter: any = {}, sort?: any, limit = 200): Promise<T[]> {
  try {
    await connectDB();
    const m = modelMap[key];
    return clean(await m.find(filter).sort(sort || { createdAt: -1 }).limit(limit).lean()) as T[];
  } catch {
    return [];
  }
}
export async function one<T = any>(key: string, filter: any): Promise<T | null> {
  try {
    await connectDB();
    const d = await modelMap[key].findOne(filter).lean();
    return d ? (clean(d) as T) : null;
  } catch {
    return null;
  }
}
export const getPage = (slug: string) => one<any>('pages', { slug, published: true });
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
void PageDoc;
