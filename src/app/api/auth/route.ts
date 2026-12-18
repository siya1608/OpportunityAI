import { NextResponse } from "next/server";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  clearDemoSessionCookie,
  demoSignIn,
  demoSignUp,
  setDemoSessionCookie,
} from "@/lib/demo-store";
import { getAuthenticatedProfile } from "@/lib/data-service";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  return NextResponse.json({ user: profile });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "signin" | "signup" | "demo" | "signout";
      email?: string;
      password?: string;
      fullName?: string;
    };

    if (body.action === "signout") {
      if (isSupabaseConfigured()) {
        const supabase = await createSupabaseServerClient();
        await supabase?.auth.signOut();
      }
      await clearDemoSessionCookie();
      return NextResponse.json({ ok: true });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: "Supabase client error" }, { status: 500 });
      }

      if (body.action === "demo") {
        return NextResponse.json(
          {
            error:
              "Supabase Auth is enabled. Please register or sign in with your email and password.",
          },
          { status: 400 }
        );
      }

      const email = (body.email || "").trim();
      const password = body.password || "";
      if (!email || password.length < 6) {
        return NextResponse.json(
          { error: "Valid email and password (min 6 chars) are required." },
          { status: 400 }
        );
      }

      if (body.action === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: body.fullName || email.split("@")[0] },
            emailRedirectTo: `${getSiteUrl()}/auth/callback`,
          },
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        const profile = await getAuthenticatedProfile();
        return NextResponse.json({
          user: profile,
          needsEmailVerification: !data.session,
        });
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }
      const profile = await getAuthenticatedProfile();
      return NextResponse.json({ user: profile });
    }

    // Labelled Demo Mode Authentication (when Supabase env vars are not configured)
    if (body.action === "demo") {
      await setDemoSessionCookie("demo-student-001");
      const profile = await getAuthenticatedProfile();
      return NextResponse.json({ user: profile, isDemo: true });
    }

    const email = (body.email || "").trim();
    const password = body.password || "";
    if (!email || password.length < 4) {
      return NextResponse.json(
        { error: "Enter a valid email and password (at least 4 characters)." },
        { status: 400 }
      );
    }

    if (body.action === "signup") {
      const result = demoSignUp(email, password, body.fullName || "");
      if (result.error || !result.user) {
        return NextResponse.json({ error: result.error || "Sign up failed" }, { status: 400 });
      }
      await setDemoSessionCookie(result.user.id);
      return NextResponse.json({ user: result.user, isDemo: true });
    }

    const result = demoSignIn(email, password);
    if (result.error || !result.user) {
      return NextResponse.json({ error: result.error || "Invalid credentials" }, { status: 401 });
    }
    await setDemoSessionCookie(result.user.id);
    return NextResponse.json({ user: result.user, isDemo: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

