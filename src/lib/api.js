import { supabase } from './supabase';

export const TERMS_URL = 'https://mooovv.com/terms.html';
export const LIVE = ['awaiting_payment', 'requested', 'accepted', 'arrived', 'loading', 'in_transit'];
export const DRIVER_LIVE = ['accepted', 'arrived', 'loading', 'in_transit'];

/** Call a Supabase Edge Function and turn its { error } into a thrown Error with a readable message. */
export async function fn(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let message = 'Something went wrong. Please try again.';
    try {
      const j = await error.context.json();
      if (j && j.error) message = j.error;
    } catch {
      if (error.message && !/non-2xx/i.test(error.message)) message = error.message;
    }
    throw new Error(message);
  }
  return data;
}

/** Call a database function (RPC). */
export async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(friendly(error.message));
  return data;
}

function friendly(msg = '') {
  if (/JWT|session/i.test(msg)) return 'Your session expired. Please sign in again.';
  return msg.replace(/^.*?ERROR:\s*/i, '');
}

export function placeFromBooking(b, which) {
  const address = b[`${which}_address`] || '';
  const [name, ...rest] = address.split(',');
  return {
    id: `${b.id}-${which}`,
    name: name.trim(),
    area: rest.join(',').trim(),
    lat: b[`${which}_lat`],
    lng: b[`${which}_lng`],
  };
}

/** Supabase stores phones as "27821234567"; dialling needs "+27821234567". */
export function intlPhone(phone) {
  if (!phone) return '';
  return phone.startsWith('+') ? phone : `+${phone}`;
}

export function addressOf(place) {
  return place.area ? `${place.name}, ${place.area}` : place.name;
}

export function newSessionToken() {
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const r = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Decode a Google encoded polyline into [{ lat, lng }]. */
export function decodePolyline(str) {
  if (!str) return [];
  const out = [];
  let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, byte;
      do {
        byte = str.charCodeAt(i++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += delta;
      else lng += delta;
    }
    out.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return out;
}

/** base64 → Uint8Array without extra packages (for photo uploads). */
export function base64ToBytes(b64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) lookup[chars.charCodeAt(i)] = i;
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const len = Math.floor((clean.length * 3) / 4);
  const bytes = new Uint8Array(len);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = lookup[clean.charCodeAt(i)], b = lookup[clean.charCodeAt(i + 1)];
    const c = lookup[clean.charCodeAt(i + 2)], d = lookup[clean.charCodeAt(i + 3)];
    if (p < len) bytes[p++] = (a << 2) | (b >> 4);
    if (p < len) bytes[p++] = ((b & 15) << 4) | (c >> 2);
    if (p < len) bytes[p++] = ((c & 3) << 6) | d;
  }
  return bytes;
}
