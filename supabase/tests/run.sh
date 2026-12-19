#!/usr/bin/env bash
# Runs the Moove migration against a throwaway local Postgres (with a tiny mock of
# Supabase's auth/storage schemas) and checks every security rule.
# Needs: a running Postgres reachable as `psql -h /tmp -U postgres`.
set -euo pipefail
cd "$(dirname "$0")/.."
psql -h /tmp -U postgres -q -c "drop schema if exists public cascade; drop schema if exists auth cascade; drop schema if exists storage cascade; drop publication if exists supabase_realtime; drop role if exists anon; drop role if exists authenticated; drop role if exists service_role; create schema public; grant all on schema public to public;" >/dev/null 2>&1
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f tests/supabase_mock.sql >/dev/null 2>&1
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000000_moove_init.sql 2>&1 | grep -v wal_level || true
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000200_tow_trucks.sql
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000300_dispatch.sql 2>&1 | grep -v NOTICE || true
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000400_waiting_fee.sql
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000500_trust.sql
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000600_issues.sql
python3 tests/rls_test.py | tee /tmp/rls.out
psql -h /tmp -U postgres -v ON_ERROR_STOP=1 -q -f migrations/20261219000700_launch.sql
(cd tests && python3 launch_test.py) | tee -a /tmp/rls.out
! grep -q '^FAIL' /tmp/rls.out && echo "ALL PASSED"
