# Checks migration 20261219000700_launch.sql: card only, and pickup / drop-off photos.
# Runs after rls_test.py, on the same database, with its own users.
import uuid
from rls_test_helpers import q

C, D, A, O = [str(uuid.uuid4()) for _ in range(4)]
for u, ph in [(C, '+27830000001'), (D, '+27830000002'), (A, '+27830000003'), (O, '+27830000004')]:
    q(f"insert into auth.users (id, phone) values ('{u}', '{ph}')", label='create auth user')
q(f"update profiles set is_admin = true where id = '{A}'", label='make admin')
q("update drivers set online = false", label='(everyone from the first test goes offline)')
q(f"insert into drivers (id, vehicle_type, plate) values ('{D}','bakkie','NP 777-777')", as_user=D, label='driver registers bakkie')
q("select accept_driver_terms() is not null", as_user=D, label='driver accepts terms', expect='t')
q(f"select status from admin_set_driver_status('{D}','approved')", as_user=A, label='admin approves driver')
q("select online from set_online(true)", as_user=D, label='driver online')
q("select update_location(-29.85, 31.02, 0)", as_user=D, label='driver at pickup area')

# --- 1. Card only ---
q("select cash_enabled from settings", label='cash is off by default', expect='f')
bk = ("insert into bookings (customer_id, vehicle_type, pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,"
      "distance_km,duration_min,price_cents,driver_payout_cents,payment_method,payment_status) values "
      "('{c}','bakkie','A',-29.85,31.02,'B',-29.80,31.05,10,20,35000,28000,'{m}','{ps}') returning id")
q(bk.format(c=C, m='cash', ps='unpaid'), expect_error=True, label='cash booking refused while card only')
q("update settings set cash_enabled = true", label='(admin switches cash on)')
CASH = q(bk.format(c=C, m='cash', ps='unpaid'), label='cash booking allowed when switched on')
q(f"update bookings set status='cancelled', cancelled_by='system' where id='{CASH}'", label='(cancel it)')
q("update settings set cash_enabled = false", label='(cash back off)')
q("select no_peak_vehicles::text from settings", label='bakkies pay no busy-time extra at launch', expect='{bakkie}')
q("select (no_peak_until at time zone 'Africa/Johannesburg')::date::text from settings", label='...until 1 March 2027 (SA time)', expect='2027-03-01')

# --- 3. Photos ---
B = q(bk.format(c=C, m='card', ps='paid'), label='paid card booking')
q(f"select status from accept_booking('{B}')", as_user=D, label='driver accepts', expect='accepted')
q(f"select status from set_job_photo('{B}','pickup','{D}/{B}-pickup.jpg')", as_user=D, expect_error=True, label='no pickup photo before arriving')
q(f"select status from advance_booking('{B}','arrived')", as_user=D, label='driver arrives', expect='arrived')
q(f"select status from set_job_photo('{B}','pickup','{O}/{B}-pickup.jpg')", as_user=D, expect_error=True, label="photo must be in the driver's own folder")
q(f"select status from set_job_photo('{B}','pickup','{D}/{B}-pickup.jpg')", as_user=O, expect_error=True, label='another user cannot set the photo')
q(f"select status from set_job_photo('{B}','selfie','{D}/{B}-selfie.jpg')", as_user=D, expect_error=True, label='only pickup or dropoff')
q(f"select status from advance_booking('{B}','loading')", as_user=D, label='loading', expect='loading')
q(f"select status from advance_booking('{B}','in_transit')", as_user=D, expect_error=True, label='cannot drive off without a pickup photo')
q(f"insert into storage.objects (bucket_id, name) values ('job-photos', '{D}/{B}-pickup.jpg')", as_user=D, label='driver uploads pickup photo')
q(f"insert into storage.objects (bucket_id, name) values ('job-photos', '{O}/{B}-pickup.jpg')", as_user=D, expect_error=True, label="cannot upload into someone else's folder")
q(f"select pickup_photo_path is not null from set_job_photo('{B}','pickup','{D}/{B}-pickup.jpg')", as_user=D, label='driver records pickup photo', expect='t')
q(f"select status from set_job_photo('{B}','dropoff','{D}/{B}-dropoff.jpg')", as_user=D, expect_error=True, label='no drop-off photo before driving')
q(f"select status from advance_booking('{B}','in_transit')", as_user=D, label='on the road', expect='in_transit')
q(f"select status from set_job_photo('{B}','pickup','{D}/{B}-pickup.jpg')", as_user=D, expect_error=True, label='pickup photo is locked once driving')
q(f"select status from advance_booking('{B}','delivered')", as_user=D, expect_error=True, label='cannot complete without a drop-off photo')
q(f"insert into storage.objects (bucket_id, name) values ('job-photos', '{D}/{B}-dropoff.jpg')", as_user=D, label='driver uploads drop-off photo')
q(f"select dropoff_photo_path is not null from set_job_photo('{B}','dropoff','{D}/{B}-dropoff.jpg')", as_user=D, label='driver records drop-off photo', expect='t')
q(f"select status from advance_booking('{B}','delivered')", as_user=D, label='delivered', expect='delivered')
q("select count(*) from storage.objects where bucket_id='job-photos'", as_user=C, label="customer sees their job's 2 photos", expect=2)
q("select count(*) from storage.objects where bucket_id='job-photos'", as_user=O, label='another user sees none', expect=0)
q("select count(*) from storage.objects where bucket_id='job-photos'", as_user=A, label='admin sees them', expect=2)
q("select count(*) from storage.objects where bucket_id='job-photos'", as_user=D, label='driver sees own', expect=2)
