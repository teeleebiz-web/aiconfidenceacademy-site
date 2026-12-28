#!/usr/bin/env bash
set -euo pipefail
[[ "${PGHOST:-}" == localhost || "${PGHOST:-}" == 127.0.0.1 ]] || { echo 'Local fixture database required'; exit 1; }
createdb aca_bookstore_fixture
export PGDATABASE=aca_bookstore_fixture
psql -X -v ON_ERROR_STOP=1 -f bookstore/database-fixture.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261225090000_aca_book_listening_progress.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261225091000_aca_book_draft_file_registration.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261225092000_aca_book_delivery_recovery.sql
for test in progress draft-file delivery database-role; do
  { echo 'begin;'; cat "bookstore/$test.acceptance.sql"; echo 'rollback;'; } | psql -X -v ON_ERROR_STOP=1
done
echo 'Bookstore transactional acceptance passed (disposable database, no real payments or file objects).'

