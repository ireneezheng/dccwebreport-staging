# DCC Workspace — staging preview

This repository is a static test-only deployment copy of the frontend from `ireneezheng/dccwebreport` branch `request` (commit `8eb95f55c4b44004f79111b0ef018c7644965b82`). Development remains in the original repository; this is not a second source of truth.

The Supabase browser configuration targets the isolated staging project. Public Letter Number Request targets the staging service; do not enter real records. No secret keys or database data are included. The original production site is unchanged. Configure GitHub Pages to deploy from this repository's `main` branch, root directory.

## Staging MDL integration
Run `supabase/letter-requests-mdl.sql` from the source `request` branch in the existing staging database before issuing letters. The frontend disables live issuance if the migration is missing. Previously issued test letters can be registered explicitly.

## Zoom Meeting Request preview
Synthetic data only. Local browser UI preview; no Supabase, Zoom, Outlook or WhatsApp connection. Workflow tests are in the source request branch.
