// Mock data for the prototype. Durban-centred so it feels real when testing.

export const CURRENT_LOCATION = {
  id: 'current',
  name: 'Current location',
  area: 'Durban CBD',
  lat: -29.8587,
  lng: 31.0218,
};

export const PLACES = [
  { id: 'gateway', name: 'Gateway Theatre of Shopping', area: 'Umhlanga', lat: -29.727, lng: 31.0673 },
  { id: 'pavilion', name: 'The Pavilion', area: 'Westville', lat: -29.8496, lng: 30.931 },
  { id: 'musgrave', name: 'Musgrave Centre', area: 'Berea', lat: -29.8478, lng: 31.0041 },
  { id: 'florida', name: 'Florida Road', area: 'Morningside', lat: -29.832, lng: 31.02 },
  { id: 'dbnnorth', name: 'Broadway', area: 'Durban North', lat: -29.79, lng: 31.03 },
  { id: 'ballito', name: 'Ballito Junction', area: 'Ballito', lat: -29.539, lng: 31.214 },
  { id: 'pinetown', name: 'Pinetown Central', area: 'Pinetown', lat: -29.817, lng: 30.858 },
  { id: 'glenwood', name: 'Bulwer Road', area: 'Glenwood', lat: -29.87, lng: 30.99 },
  { id: 'hillcrest', name: 'Hillcrest Corner', area: 'Hillcrest', lat: -29.78, lng: 30.76 },
  { id: 'toti', name: 'Galleria Mall', area: 'Amanzimtoti', lat: -30.05, lng: 30.88 },
  { id: 'chatsworth', name: 'Chatsworth Centre', area: 'Chatsworth', lat: -29.912, lng: 30.885 },
  { id: 'phoenix', name: 'Phoenix Plaza', area: 'Phoenix', lat: -29.703, lng: 31.003 },
];

// units = how much space it takes in a vehicle (rough "load units").
// bulk = loose material that needs a tipper/open bed.
export const ITEMS = [
  { id: 'couch', name: 'Couch', icon: 'sofa', units: 3 },
  { id: 'bed', name: 'Bed & mattress', icon: 'bed-king', units: 3 },
  { id: 'table', name: 'Dining table', icon: 'table-furniture', units: 2 },
  { id: 'chairs', name: 'Chairs', icon: 'chair-rolling', units: 0.5 },
  { id: 'fridge', name: 'Fridge', icon: 'fridge', units: 2 },
  { id: 'washer', name: 'Washing machine', icon: 'washing-machine', units: 1.5 },
  { id: 'wardrobe', name: 'Wardrobe', icon: 'wardrobe', units: 3 },
  { id: 'tv', name: 'TV', icon: 'television', units: 0.5 },
  { id: 'desk', name: 'Desk', icon: 'desk', units: 1.5 },
  { id: 'boxes', name: 'Boxes', icon: 'package-variant-closed', units: 0.5 },
  { id: 'rubble', name: 'Rubble / sand', icon: 'shovel', units: 6, bulk: true },
  { id: 'garden', name: 'Garden waste', icon: 'leaf', units: 4, bulk: true },
];

export const VEHICLES = [
  {
    id: 'bakkie',
    fits: 'Couch, fridge or a few boxes',
    eta: 4,
    name: 'Bakkie',
    blurb: '1-ton, a few big items',
    icon: 'car-pickup',
    capacity: 5,
    base: 250,
    perKm: 12,
    furniture: true,
    bulk: true,
  },
  {
    id: 'van',
    fits: 'Bedroom or student move',
    eta: 6,
    name: 'Panel van',
    blurb: 'Covered, keeps it dry',
    icon: 'van-utility',
    capacity: 9,
    base: 380,
    perKm: 15,
    furniture: true,
    bulk: false,
  },
  {
    id: 'flatbed',
    fits: 'Long items, planks, sheds',
    eta: 11,
    name: 'Flatbed',
    blurb: 'Long and awkward loads',
    icon: 'truck-flatbed',
    capacity: 14,
    base: 620,
    perKm: 19,
    furniture: true,
    bulk: true,
  },
  {
    id: 'furniture',
    fits: 'Full house move',
    eta: 14,
    name: 'Furniture truck',
    blurb: '4-ton, a full house move',
    icon: 'truck',
    capacity: 24,
    base: 780,
    perKm: 22,
    furniture: true,
    bulk: false,
  },
  {
    id: 'tipper',
    fits: 'Rubble, sand, garden refuse',
    eta: 18,
    name: 'Tipper truck',
    blurb: 'Rubble, sand, garden refuse',
    icon: 'dump-truck',
    capacity: 36,
    base: 950,
    perKm: 25,
    furniture: false,
    bulk: true,
  },
];

export const HELPER_PRICE = 150;
export const STAIRS_PRICE = 120;

export const DRIVERS = [
  { name: 'Sipho M.', rating: 4.9, trips: 812, plate: 'ND 482-119' },
  { name: 'Thandeka N.', rating: 4.8, trips: 455, plate: 'NU 77-301' },
  { name: 'Rajesh P.', rating: 4.95, trips: 1290, plate: 'ND 908-552' },
  { name: 'Johan V.', rating: 4.7, trips: 233, plate: 'NP 12-884' },
];

export function distanceKm(a, b) {
  if (!a || !b) return 0;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  // x1.3 to roughly turn straight-line distance into road distance
  return 2 * R * Math.asin(Math.sqrt(h)) * 1.3;
}

export function loadSummary(cart) {
  let units = 0;
  let bulk = false;
  let furniture = false;
  let count = 0;
  for (const item of ITEMS) {
    const q = cart[item.id] || 0;
    if (!q) continue;
    units += item.units * q;
    count += q;
    if (item.bulk) bulk = true;
    else furniture = true;
  }
  return { units, bulk, furniture, count };
}

export function vehicleFits(v, load) {
  if (load.units > v.capacity) return false;
  if (load.bulk && !v.bulk) return false;
  if (load.furniture && !v.furniture) return false;
  return true;
}

export function estimatePrice(v, km, helpers = 0, stairs = false) {
  return v.base + v.perKm * km + helpers * HELPER_PRICE + (stairs ? STAIRS_PRICE : 0);
}

export function recommendVehicle(load) {
  return VEHICLES.find((v) => vehicleFits(v, load)) || VEHICLES[VEHICLES.length - 1];
}

export function describeCart(cart) {
  return ITEMS.filter((i) => cart[i.id])
    .map((i) => (cart[i.id] > 1 ? `${cart[i.id]}× ${i.name}` : i.name))
    .join(', ');
}

export function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
