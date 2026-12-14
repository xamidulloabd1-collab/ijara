import Fuse from 'fuse.js';
import type { Property } from './property-schema';

export function normalizeUzbek(s: string): string {
  return s.toLowerCase()
    .replace(/[‘’ʻʼ`']/g, "'")
    .replace(/o'/g, 'oʻ')
    .replace(/g'/g, 'gʻ');
}

export function buildSearchIndex(properties: Property[]) {
  return new Fuse(properties, {
    keys: [
      { name: 'title', weight: 2 },
      { name: 'description', weight: 1 },
      { name: 'city', weight: 2 },
      { name: 'region', weight: 1 },
      { name: 'category', weight: 1 },
      { name: 'amenities', weight: 1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    getFn: (obj, path) => {
      const v = Fuse.config.getFn(obj, path);
      return typeof v === 'string' ? normalizeUzbek(v) : v;
    },
  });
}

export function search(query: string, index: Fuse<Property>): Property[] {
  if (!query.trim()) return [];
  return index.search(normalizeUzbek(query)).map(r => r.item);
}
