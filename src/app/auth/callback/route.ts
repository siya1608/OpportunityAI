// OAuth / magic-link callback handler for Supabase Auth
// Supabase redirects here after email confirmation, password reset links, etc.
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const type = searchParams.get("type"); // 'recovery' | 'signup' | etc.
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        if (type === "recovery") {
          // Send user to change their password
          return NextResponse.redirect(`${origin}/auth/update-password`);
        }
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Something went wrong – redirect back to auth with an error flag
  return NextResponse.redirect(`${origin}/auth?error=callback_failed`);
}

