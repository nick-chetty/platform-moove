// Address search, place lookup and "current location" naming. Keeps the Google key on the server.
import { checkPoint, HttpError, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { autocomplete, placeDetails, reverseGeocode } from '../_shared/maps.ts';

serve(async (req) => {
  await requireUser(req);
  const b = await readJson<any>(req);
  const session = String(b.session ?? '').slice(0, 64) || crypto.randomUUID();

  if (b.action === 'autocomplete') {
    const near = b.near ? checkPoint(b.near, 'location') : undefined;
    return json({ results: await autocomplete(String(b.input ?? '').slice(0, 120), session, near) });
  }
  if (b.action === 'details') {
    if (typeof b.id !== 'string' || !b.id) throw new HttpError(400, 'Choose a place');
    return json({ place: await placeDetails(b.id, session) });
  }
  if (b.action === 'reverse') {
    return json({ place: await reverseGeocode(checkPoint(b, 'location')) });
  }
  throw new HttpError(400, 'Unknown action');
});
