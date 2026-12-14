import type { Feature, Point } from 'geojson';
import type { Property } from './property-schema';
import { isPubliclyVisible } from './listing-lifecycle';

export type PropertyFeature = Feature<Point, {
  id: string;
  category: Property['category'];
  price: number;
  currency: Property['currency'];
  period: Property['rentalPeriod'];
  status: Property['status'];
}>;

export function toGeoJSON(properties: Property[]): PropertyFeature[] {
  return properties
    .filter(p => isPubliclyVisible(p.status))
    .map(p => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] },
      properties: {
        id: p.id, category: p.category,
        price: p.rentalPrice, currency: p.currency,
        period: p.rentalPeriod, status: p.status,
      },
    }));
}

export function withinBounds(
  lat: number, lng: number,
  bounds: [[number,number],[number,number]],
): boolean {
  const [[swLng, swLat],[neLng, neLat]] = bounds;
  if (swLng <= neLng) return lng >= swLng && lng <= neLng && lat >= swLat && lat <= neLat;
  return (lng >= swLng || lng <= neLng) && lat >= swLat && lat <= neLat;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const SCHEMATIC_UZ = [
  { name: 'Toshkent',   lat: 41.3111, lng: 69.2797 },
  { name: 'Samarqand',  lat: 39.6542, lng: 66.9597 },
  { name: 'Buxoro',     lat: 39.7747, lng: 64.4286 },
  { name: 'Qarshi',     lat: 38.8667, lng: 65.8 },
  { name: 'Farg‘ona',   lat: 40.3864, lng: 71.7864 },
  { name: 'Nukus',      lat: 42.4531, lng: 59.6103 },
];
