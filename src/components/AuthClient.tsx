"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Mail, RefreshCw, Sparkles } from "lucide-react";

type Mode = "signin" | "signup" | "forgot";

interface AuthClientProps {
  supabaseConfigured: boolean;
}

export function AuthClient({ supabaseConfigured }: AuthClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const rawRedirect = searchParams.get("redirectTo");
  const postAuthTarget =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";

  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(urlError === "callback_failed" ? "Email link is invalid or expired. Please try again." : null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setPendingVerifyEmail(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to send reset email.");
        } else {
          setNotice(`Password reset email sent to ${email}. Check your inbox (and spam folder).`);
        }
        return;
      }

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email,
          password,
          fullName: mode === "signup" ? fullName : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Authentication failed. Please try again.");
        return;
      }

      if (data.needsEmailVerification) {
        setPendingVerifyEmail(email);
        setNotice(`Account created! We sent a confirmation email to ${email}. Click the link to activate your account, then sign in.`);
        return;
      }

      router.push(postAuthTarget);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to launch demo session.");
        return;
      }
      router.push(postAuthTarget);
      router.refresh();
    } catch {
      setError("Failed to start demo session.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!pendingVerifyEmail) return;
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingVerifyEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotice(`Verification email resent to ${pendingVerifyEmail}.`);
      } else {
        setError(data.error || "Could not resend verification email.");
      }
    } catch {
      setError("Network error while resending verification.");
    } finally {
      setResending(false);
    }
  }

  const headings: Record<Mode, string> = {
    signin: "Welcome back.",
    signup: "Claim your career edge.",
    forgot: "Reset your password.",
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-7 sm:p-9">
        {/* Mode Tabs */}
        {mode !== "forgot" && (
          <div className="mb-6 flex rounded-full border border-[#22222C] bg-[#060608] p-1">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === "signin" ? "bg-[#FF2E88] text-white" : "text-[#9898A6] hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === "signup" ? "bg-[#FF2E88] text-white" : "text-[#9898A6] hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <h1 className="font-display text-2xl font-extrabold text-white">{headings[mode]}</h1>
        <p className="mt-1.5 text-xs text-[#9898A6]">
          {supabaseConfigured
            ? mode === "forgot"
              ? "Enter your email to receive a secure reset link."
              : "Authenticated with Supabase Cloud."
            : "Running in labelled Local / Demo Mode (no Supabase keys configured)."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#FF2E88]"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#6F6F7D]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full rounded-xl border border-[#262632] bg-[#060608] py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors focus:border-[#FF2E88]"
              />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-[#D2D2DC]">Password</label>
                {mode === "signin" && supabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[11px] text-[#FF5CA8] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={supabaseConfigured ? 6 : 4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={supabaseConfigured ? "Minimum 6 characters" : "Minimum 4 characters"}
                  className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 pr-11 text-sm text-white outline-none transition-colors focus:border-[#FF2E88]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-3.5 text-[#6F6F7D] hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF2E88] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] hover:shadow-[0_0_24px_rgba(255,46,136,0.4)] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {mode === "signin" && "Sign In"}
                {mode === "signup" && "Start Your Journey"}
                {mode === "forgot" && "Send Reset Link"}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Resend verification */}
        {pendingVerifyEmail && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#262632] bg-[#060608] px-3.5 py-2.5">
            <span className="text-xs text-[#9898A6]">Didn&apos;t receive the email?</span>
            <button
              type="button"
              disabled={resending}
              onClick={handleResendVerification}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5CA8] hover:text-white disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
              Resend
            </button>
          </div>
        )}

        {/* Back link when in forgot mode */}
        {mode === "forgot" && (
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className="mt-5 w-full text-center text-xs text-[#9898A6] hover:text-white"
          >
            ← Back to Sign In
          </button>
        )}

        {/* Demo mode button */}
        {!supabaseConfigured && mode !== "forgot" && (
          <div className="mt-6 border-t border-[#1E1E26] pt-6">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoLogin}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#32222C] bg-[#140E13] px-5 py-3 text-xs font-semibold text-[#F3A8C8] transition-colors hover:border-[#FF2E88] hover:text-white disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-[#FF2E88]" />
              Try Instant Demo Student Account
            </button>
            <p className="mt-2.5 text-center text-[11px] text-[#7D7D8C]">
              Pre-loaded with sample profile, resume score &amp; saved matches.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
