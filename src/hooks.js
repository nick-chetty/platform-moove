import { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { placeFromBooking } from './lib/api';
import { useApp } from './state';

/** Recent places the customer used, newest first (drop-offs then pickups, no duplicates). */
export function useRecentPlaces(limit = 4) {
  const { userId } = useApp();
  const [places, setPlaces] = useState([]);
  useEffect(() => {
    if (!userId) return;
    supabase
      .from('bookings')
      .select('id, pickup_address, pickup_lat, pickup_lng, dropoff_address, dropoff_lat, dropoff_lng')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false })
      .limit(15)
      .then(({ data }) => {
        const seen = new Set();
        const out = [];
        for (const b of data ?? []) {
          for (const which of ['dropoff', 'pickup']) {
            const p = placeFromBooking(b, which);
            const k = p.name.toLowerCase();
            if (!seen.has(k)) {
              seen.add(k);
              out.push(p);
            }
          }
        }
        setPlaces(out.slice(0, limit));
      });
  }, [userId, limit]);
  return places;
}

/** Re-run `load` every `ms` while mounted (backup for realtime). */
export function usePolling(load, ms, enabled = true) {
  const stable = useCallback(load, [load]);
  useEffect(() => {
    if (!enabled) return undefined;
    const t = setInterval(stable, ms);
    return () => clearInterval(t);
  }, [stable, ms, enabled]);
}
