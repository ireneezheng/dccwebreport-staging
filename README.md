# DCC Workspace — staging preview

Synthetic test data only. The staging preview is isolated from production. A single employee request type dropdown exposes Letter, Zoom, and eight DCC service categories. Public Letter, Zoom, and Services requests are enabled against the same staging Supabase project. The original production repository and site are unchanged.

Source: [dccwebreport services commit 68494e1](https://github.com/ireneezheng/dccwebreport/commit/68494e1e50dbcc75e04ead0d7bd221dc6da2bf1b). The copy retains the staging-only public configuration, the existing staging Turnstile site key, and test environment banners. Never replace the staging config with production values. No secrets or database records are included.

## QA

The staging smoke workflow verifies that GitHub Pages serves the expected revision, that the public application is wired to the staging-only project, and that the deployed Services gateway accepts an approved origin but rejects malformed payloads and an unapproved origin. These probes cannot create requests or MDL records. The source repository's disposable-database and mocked-browser QA cover the full request lifecycle, including atomic MDL completion. A real successful employee submission requires a live Turnstile challenge and a real staging admin session; the smoke workflow does not bypass either.

## Deployment

Pages deploys from this isolated repository's main branch; this is not the main branch of dccwebreport. All real workspace data must stay out of this preview.
