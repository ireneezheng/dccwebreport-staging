# DCC Workspace — staging preview

Synthetic test data only. The staging preview is isolated from production. A single employee request type dropdown exposes Letter, Zoom, and five DCC service categories (NCR, Internal Memo, MOM, MOC and MOU). The Letter Number form opens directly with no Return a number tab; previously shared private DCC return links remain supported. Public Letter, Zoom, and Services requests are enabled against the same staging Supabase project. The original production repository and site are unchanged.

Source: [dccwebreport services commit 6bf8307](https://github.com/ireneezheng/dccwebreport/commit/6bf8307286fefa53877b805ebcf7e90087c05f67). The copy retains the staging-only public configuration, the existing staging Turnstile site key, and test environment banners. Never replace the staging config with production values. No secrets or database records are included. The three excluded categories remain in internal MDL and exports. New public submissions are restricted by the updated source gateway; deploy the updated dcc-service-request Edge Function to apply its new allowlist.

## QA

The staging smoke workflow verifies that GitHub Pages serves the expected revision, that the public application is wired to the staging-only project, and that the deployed Services gateway accepts an approved origin but rejects malformed payloads and an unapproved origin. These probes cannot create requests or MDL records. The source repository's disposable-database and mocked-browser QA cover the full request lifecycle, including atomic MDL completion. A real successful employee submission requires a live Turnstile challenge and a real staging admin session; the smoke workflow does not bypass either.

## Deployment

Pages deploys from this isolated repository's main branch; this is not the main branch of dccwebreport. All real workspace data must stay out of this preview.
