// Default configuration for A & J's Kitchen Phone PWA.
// You can either hardcode your Supabase project values here before hosting,
// OR enter them directly inside the app's Settings drawer on your phone.
export const DEFAULT_CONFIG = {
  supabaseUrl: "https://iygzxwvlvdnhpqjjgxjf.supabase.co", // e.g. "https://your-project-id.supabase.co"
  supabaseAnonKey: "sb_publishable_UnZN42HAOBMvHLpeGQpiYw_uXOGd9Fx", // e.g. "eyJhbGciOi..."
};

const STORAGE_KEY = "aj_kitchen_config_v1";

export function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      supabaseUrl: (saved.supabaseUrl || DEFAULT_CONFIG.supabaseUrl || "").replace(/\/+$/, ""),
      supabaseAnonKey: saved.supabaseAnonKey || DEFAULT_CONFIG.supabaseAnonKey || "",
      passcode: saved.passcode || "",
    };
  } catch {
    return { ...DEFAULT_CONFIG, passcode: "" };
  }
}

export function saveConfig(cfg) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      supabaseUrl: (cfg.supabaseUrl || "").trim().replace(/\/+$/, ""),
      supabaseAnonKey: (cfg.supabaseAnonKey || "").trim(),
      passcode: (cfg.passcode || "").trim(),
    })
  );
}

export function isCloudConfigured(cfg = loadConfig()) {
  return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
}
