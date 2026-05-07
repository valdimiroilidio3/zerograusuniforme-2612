// Global site settings — loaded once at app boot from /api/settings
// Falls back to defaults if API unavailable

import { settingsApi, type SiteSettings } from "./api";

const DEFAULTS: SiteSettings = {
  site_name:               "Zero Graus",
  site_tagline:            "Uniformes & Equipamentos",
  site_accent:             "#1D4ED8",
  site_accent_light:       "#EFF6FF",
  site_primary:            "#0A0A0A",
  site_background:         "#F7F7F7",
  whatsapp:                "258848304000", // +258 848 304 000
  email_contact:           "info@zerograus.co.mz",
  address:                 "Maputo, Moçambique",
  currency:                "MT",
  delivery_fee:            "150",
  free_delivery_threshold: "2000",
  hero_title:              "Uniformes de Qualidade",
  hero_subtitle:           "Para escolas e empresas em Moçambique",
};

let _settings: SiteSettings = { ...DEFAULTS };
let _loaded = false;

export function getSettings(): SiteSettings {
  return _settings;
}

export function getSetting(key: string): string {
  return _settings[key] ?? DEFAULTS[key] ?? "";
}

/** Returns wa.me URL with optional message */
export function waUrl(msg?: string): string {
  const num = (_settings.whatsapp || DEFAULTS.whatsapp).replace(/\D/g, "");
  return msg
    ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/${num}`;
}

export function applySettingsToDOM(s: SiteSettings) {
  const root = document.documentElement;
  if (s.site_accent)       root.style.setProperty("--accent", s.site_accent);
  if (s.site_accent_light) root.style.setProperty("--accent-light", s.site_accent_light);
  if (s.site_primary)      root.style.setProperty("--primary", s.site_primary);
  if (s.site_background)   root.style.setProperty("--background", s.site_background);
}

export async function loadSettings(): Promise<SiteSettings> {
  if (_loaded) return _settings;
  try {
    const remote = await settingsApi.get();
    _settings = { ...DEFAULTS, ...remote };
    applySettingsToDOM(_settings);
    _loaded = true;
  } catch {
    // use defaults silently
  }
  return _settings;
}
