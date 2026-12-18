// Google Maps Platform calls (key stays on the server).
// If GOOGLE_MAPS_SERVER_KEY isn't set yet, falls back to straight-line distance
// and a small list of Durban places so the app still works while you set up.
import { HttpError, optionalEnv } from './http.ts';

export type LatLng = { lat: number; lng: number };
export type Route = { distance_km: number; duration_min: number; polyline: string | null };

export function haversineKm(a: LatLng, b: LatLng): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

const key = () => optionalEnv('GOOGLE_MAPS_SERVER_KEY');

export async function route(from: LatLng, to: LatLng): Promise<Route> {
  const k = key();
  if (!k) {
    const km = haversineKm(from, to) * 1.3;
    return { distance_km: round1(km), duration_min: Math.max(5, Math.round(km * 1.6)), polyline: null };
  }
  const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': k,
      'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline',
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
      regionCode: 'za',
    }),
  });
  const body = await res.json();
  const r0 = body?.routes?.[0];
  if (!res.ok || !r0) {
    console.error('Routes API', body);
    throw new HttpError(422, "We couldn't find a road route between those places");
  }
  const seconds = parseInt(String(r0.duration ?? '0').replace('s', ''), 10) || 0;
  return {
    distance_km: round1((r0.distanceMeters ?? 0) / 1000),
    duration_min: Math.max(1, Math.round(seconds / 60)),
    polyline: r0.polyline?.encodedPolyline ?? null,
  };
}

export type Suggestion = { id: string; name: string; area: string };
export type Place = { id: string; name: string; area: string; lat: number; lng: number };

const FALLBACK: Place[] = [
  { id: 'fb-gateway', name: 'Gateway Theatre of Shopping', area: 'Umhlanga', lat: -29.727, lng: 31.0673 },
  { id: 'fb-pavilion', name: 'The Pavilion', area: 'Westville', lat: -29.8496, lng: 30.931 },
  { id: 'fb-musgrave', name: 'Musgrave Centre', area: 'Berea', lat: -29.8478, lng: 31.0041 },
  { id: 'fb-florida', name: 'Florida Road', area: 'Morningside', lat: -29.832, lng: 31.02 },
  { id: 'fb-broadway', name: 'Broadway', area: 'Durban North', lat: -29.79, lng: 31.03 },
  { id: 'fb-ballito', name: 'Ballito Junction', area: 'Ballito', lat: -29.539, lng: 31.214 },
  { id: 'fb-pinetown', name: 'Pinetown Central', area: 'Pinetown', lat: -29.817, lng: 30.858 },
  { id: 'fb-glenwood', name: 'Bulwer Road', area: 'Glenwood', lat: -29.87, lng: 30.99 },
  { id: 'fb-hillcrest', name: 'Hillcrest Corner', area: 'Hillcrest', lat: -29.78, lng: 30.76 },
  { id: 'fb-toti', name: 'Galleria Mall', area: 'Amanzimtoti', lat: -30.05, lng: 30.88 },
  { id: 'fb-chatsworth', name: 'Chatsworth Centre', area: 'Chatsworth', lat: -29.912, lng: 30.885 },
  { id: 'fb-phoenix', name: 'Phoenix Plaza', area: 'Phoenix', lat: -29.703, lng: 31.003 },
];

export async function autocomplete(input: string, session: string, near?: LatLng): Promise<Suggestion[]> {
  const k = key();
  const q = input.trim().toLowerCase();
  if (!k) {
    return FALLBACK.filter((p) => !q || `${p.name} ${p.area}`.toLowerCase().includes(q)).map(({ id, name, area }) => ({ id, name, area }));
  }
  if (!q) return [];
  const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': k },
    body: JSON.stringify({
      input,
      sessionToken: session,
      includedRegionCodes: ['za'],
      ...(near
        ? { locationBias: { circle: { center: { latitude: near.lat, longitude: near.lng }, radius: 50000 } } }
        : {}),
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    console.error('Places autocomplete', body);
    throw new HttpError(502, 'Address search is unavailable right now');
  }
  return (body.suggestions ?? [])
    .map((s: any) => s.placePrediction)
    .filter(Boolean)
    .map((p: any) => ({
      id: p.placeId,
      name: p.structuredFormat?.mainText?.text ?? p.text?.text ?? '',
      area: p.structuredFormat?.secondaryText?.text ?? '',
    }));
}

export async function placeDetails(id: string, session: string): Promise<Place> {
  if (id.startsWith('fb-')) {
    const p = FALLBACK.find((x) => x.id === id);
    if (!p) throw new HttpError(404, 'Place not found');
    return p;
  }
  const k = key();
  if (!k) throw new HttpError(400, 'Address search is not set up yet');
  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?sessionToken=${encodeURIComponent(session)}`,
    { headers: { 'X-Goog-Api-Key': k, 'X-Goog-FieldMask': 'id,displayName,formattedAddress,location' } },
  );
  const p = await res.json();
  if (!res.ok || !p.location) {
    console.error('Place details', p);
    throw new HttpError(502, "Couldn't load that address");
  }
  return {
    id: p.id,
    name: p.displayName?.text ?? p.formattedAddress,
    area: p.formattedAddress ?? '',
    lat: p.location.latitude,
    lng: p.location.longitude,
  };
}

export async function reverseGeocode(at: LatLng): Promise<Place> {
  const k = key();
  const fallback = { id: 'current', name: 'Current location', area: `${at.lat.toFixed(4)}, ${at.lng.toFixed(4)}`, ...at };
  if (!k) return fallback;
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${at.lat},${at.lng}&region=za&key=${k}`,
  );
  const body = await res.json();
  const r = body?.results?.[0];
  if (!r) return fallback;
  const short = r.formatted_address.split(',');
  return { id: r.place_id, name: short[0], area: short.slice(1, 3).join(',').trim(), ...at };
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
