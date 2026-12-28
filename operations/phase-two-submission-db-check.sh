#!/usr/bin/env bash
set -euo pipefail
# Fixture only: never use a production DSN.
[[ "${PGHOST:-}" == localhost || "${PGHOST:-}" == 127.0.0.1 ]] || { echo 'Local fixture database required'; exit 1; }
createdb aca_submission_fixture
export PGDATABASE=aca_submission_fixture
psql -X -v ON_ERROR_STOP=1 -f operations/phase-two-submission-fixture.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261228090000_aca_phase_two_final_submission.sql
psql -X -v ON_ERROR_STOP=1 -f operations/phase-two-submission-acceptance.sql
