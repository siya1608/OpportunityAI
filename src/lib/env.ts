import type { SystemStatus } from "@/types";

export function normalizeSupabaseUrl(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/, "");
}

export function getSupabaseUrl(): string {
  return normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function getSupabasePublicKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    ""
  );
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabasePublicKey();
  return Boolean(url && key && url.startsWith("http"));
}

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";
  return raw.trim().replace(/\/+$/, "");
}

export function getSystemStatus(): SystemStatus {
  const geminiConfigured = isGeminiConfigured();
  const supabaseConfigured = isSupabaseConfigured();

  let mode: SystemStatus["mode"] = "demo";
  if (geminiConfigured && supabaseConfigured) {
    mode = "live";
  } else if (geminiConfigured || supabaseConfigured) {
    mode = "hybrid";
  }

  return { geminiConfigured, supabaseConfigured, mode };
}
