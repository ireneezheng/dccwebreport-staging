// Staging ONLY: live submissions use the isolated DCC testing project.
// The Turnstile site key is public; its secret stays in Supabase Edge Function secrets.
window.DCC_REQUESTS_CONFIG = {
  mode: "live",
  zoomMode: "live",
  serviceMode: "live",
  releasePending: false,
  approvedProjectUrl: "https://srhtwwuqxqbcsmmoxnfz.supabase.co",
  turnstileSiteKey: "0x4AAAAAAHHV2LO0QuMNrV8g"
};

