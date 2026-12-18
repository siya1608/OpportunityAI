"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Compass,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import type { StudentProfile } from "@/types";

interface NavbarProps {
  initialUser?: StudentProfile | null;
}

const AI_TOOLS = [
  {
    label: "AI Resume Analyzer",
    desc: "ATS score & PDF critique",
    href: "/tools/resume",
    icon: FileSearch,
  },
  {
    label: "Smart Internship Matcher",
    desc: "Skill-ranked opportunities",
    href: "/explore",
    icon: Compass,
  },
  {
    label: "Skill Gap & Roadmap",
    desc: "30 / 60 / 90-day plans",
    href: "/tools/roadmap",
    icon: Map,
  },
  {
    label: "AI Career Assistant",
    desc: "Personal Gemini mentor",
    href: "/tools/assistant",
    icon: MessageSquare,
  },
];

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StudentProfile | null | undefined>(initialUser);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (initialUser !== undefined) {
      setUser(initialUser);
      return;
    }
    fetch("/api/auth")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, [initialUser, pathname]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signout" }),
      });
      setUser(null);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#1E1E26] bg-[#060608]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${
              pathname === "/" ? "text-[#FF2E88]" : "text-[#9898A6] hover:text-white"
            }`}
          >
            Home
          </Link>

          <Link
            href="/explore"
            className={`text-sm font-medium transition-colors ${
              pathname === "/explore" ? "text-[#FF2E88]" : "text-[#9898A6] hover:text-white"
            }`}
          >
            Explore
          </Link>

          {/* AI Tools Dropdown */}
          <div
            ref={toolsRef}
            className="relative"
            onMouseEnter={() => setToolsOpen(true)}
            onMouseLeave={() => setToolsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setToolsOpen((o) => !o)}
              className={`inline-flex items-center gap-1 text-sm font-medium transition-colors ${
                pathname.startsWith("/tools") || pathname === "/dashboard"
                  ? "text-[#FF2E88]"
                  : "text-[#9898A6] hover:text-white"
              }`}
            >
              AI Tools
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  toolsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {toolsOpen && (
              <div className="absolute left-0 top-full pt-2 w-72">
                <div className="rounded-2xl border border-[#24242F] bg-[#0E0E13] p-2 shadow-2xl">
                  {AI_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        onClick={() => setToolsOpen(false)}
                        className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#181822]"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2A2A36] bg-[#14141B] text-[#FF2E88]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">{tool.label}</div>
                          <div className="text-xs text-[#9898A6]">{tool.desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-[#9898A6] transition-colors hover:text-white"
          >
            About
          </Link>
        </nav>

        {/* Desktop CTA / User Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  pathname === "/dashboard"
                    ? "border-[#FF2E88] bg-[#FF2E88]/15 text-[#FF5CA8]"
                    : "border-[#262632] bg-[#0E0E13] text-white hover:border-[#FF2E88]"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#FF2E88]" />
                Dashboard
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-[#262632] bg-[#0E0E13] px-3.5 py-2 text-xs font-medium text-[#D2D2DC] transition-colors hover:border-white/30 hover:text-white"
                title="Edit Profile"
              >
                <User className="h-3.5 w-3.5 text-[#FF2E88]" />
                <span className="max-w-[110px] truncate">{user.fullName || "Profile"}</span>
              </Link>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#262632] text-[#9898A6] transition-colors hover:border-[#FF2E88] hover:text-white disabled:opacity-50"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center justify-center rounded-full bg-[#FF2E88] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:bg-[#FF5CA8] hover:shadow-[0_0_24px_rgba(255,46,136,0.45)]"
            >
              Get Started
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#24242F] bg-[#0E0E13] text-white md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#1E1E26] bg-[#09090D] px-4 py-5 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-white hover:bg-[#14141C]"
            >
              Home
            </Link>
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-white hover:bg-[#14141C]"
            >
              Explore Internships
            </Link>
            <div className="border-t border-[#1E1E26] pt-2">
              <div className="px-3 pb-1 text-[11px] font-mono-tech uppercase tracking-widest text-[#9898A6]">
                AI Tools
              </div>
              {AI_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-[#D5D5DF] hover:bg-[#14141C]"
                >
                  {tool.label}
                </Link>
              ))}
            </div>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-[#9898A6] hover:bg-[#14141C] hover:text-white"
            >
              About
            </Link>

            <div className="mt-2 border-t border-[#1E1E26] pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[#FF2E88] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Open Dashboard
                  </Link>
                  <div className="flex gap-2">
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full border border-[#2A2A36] px-4 py-2 text-center text-xs font-semibold text-white"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex-1 rounded-full border border-[#2A2A36] px-4 py-2 text-center text-xs font-semibold text-[#9898A6] disabled:opacity-50"
                    >
                      {signingOut ? "Signing Out..." : "Sign Out"}
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-full bg-[#FF2E88] px-5 py-3 text-center text-xs font-bold uppercase tracking-widest text-white"
                >
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

