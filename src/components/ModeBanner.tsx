"use client";

import { useState, useEffect } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Settings2 } from "lucide-react";
import type { SystemStatus } from "@/types";

export function ModeBanner() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((data: SystemStatus) => setStatus(data))
      .catch(() => null);
  }, []);

  if (!status || status.mode === "live") {
    return null;
  }

  return (
    <div className="mb-6 rounded-2xl border border-[#2B1F29] bg-[#100C10] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF2E88]/15 text-[#FF5CA8]">
            <Settings2 className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                Labelled Demo / Local Mode Active
              </span>
              <span className="rounded-full border border-[#2B2B36] px-2 py-0.5 text-[11px] text-[#9898A6]">
                Gemini: {status.geminiConfigured ? "Live" : "Demo Fallback"} · Supabase:{" "}
                {status.supabaseConfigured ? "Live" : "Local Persistence"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#9898A6]">
              Everything works right now with local persistence. Add API credentials in{" "}
              <code className="text-[#F3A8C8]">.env.local</code> for live Gemini &amp; Supabase Cloud.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2E2E3B] bg-[#16161E] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#FF2E88]"
        >
          Configure Keys
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="mt-4 grid gap-4 border-t border-[#241B23] pt-4 text-xs md:grid-cols-2">
          <div className="rounded-xl border border-[#22222C] bg-[#0B0B0F] p-3.5">
            <div className="mb-2 flex items-center gap-2 font-semibold text-white">
              {status.geminiConfigured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#FF2E88]" />
              )}
              1. Google Gemini API (Free Tier Available)
            </div>
            <p className="text-[#9898A6]">
              Create a free key at Google AI Studio and add it to{" "}
              <code className="text-white">.env.local</code>:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-[#060608] p-2.5 font-mono-tech text-[11px] text-[#F3A8C8]">
              GEMINI_API_KEY=your_google_gemini_api_key
            </pre>
          </div>

          <div className="rounded-xl border border-[#22222C] bg-[#0B0B0F] p-3.5">
            <div className="mb-2 flex items-center gap-2 font-semibold text-white">
              {status.supabaseConfigured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#FF2E88]" />
              )}
              2. Supabase Auth, PostgreSQL &amp; Storage
            </div>
            <p className="text-[#9898A6]">
              Run <code className="text-white">supabase/schema.sql</code> in Supabase SQL Editor and set:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-[#060608] p-2.5 font-mono-tech text-[11px] text-[#F3A8C8]">
              {`NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_key`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

