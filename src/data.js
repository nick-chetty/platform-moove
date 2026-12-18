// What people can say they're moving. Must match ITEM_UNITS in supabase/functions/_shared/pricing.ts.
// units = rough space taken in a vehicle; bulk = loose material that needs an open bed or tipper.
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

export function loadSummary(cart) {
  let units = 0, count = 0, bulk = false, furniture = false;
  for (const item of ITEMS) {
    const q = cart[item.id] || 0;
    if (!q) continue;
    units += item.units * q;
    count += q;
    if (item.bulk) bulk = true;
    else furniture = true;
  }
  return { units, count, bulk, furniture };
}

export function vehicleFits(v, load) {
  if (load.units > Number(v.capacity)) return false;
  if (load.bulk && !v.bulk) return false;
  if (load.furniture && !v.furniture) return false;
  return true;
}

export function recommendVehicle(load, vehicles) {
  return vehicles.find((v) => vehicleFits(v, load)) || vehicles[vehicles.length - 1];
}

export function describeItems(items) {
  return ITEMS.filter((i) => items && items[i.id])
    .map((i) => (items[i.id] > 1 ? `${items[i.id]}× ${i.name}` : i.name))
    .join(', ');
}

export const STATUS_LABEL = {
  awaiting_payment: 'Awaiting payment',
  requested: 'Finding driver',
  accepted: 'Driver on the way',
  arrived: 'Driver arrived',
  loading: 'Loading',
  in_transit: 'On the road',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  expired: 'No driver found',
};
