import type { SystemStatus } from "@/types";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("http")
  );
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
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
