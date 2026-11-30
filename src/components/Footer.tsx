import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="border-t border-[#1C1C24] bg-[#060608] py-14">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 px-4 sm:px-6 md:flex-row lg:px-8">
        <div className="max-w-sm">
          <Logo size="sm" />
          <p className="mt-4 font-display text-sm font-bold tracking-wider text-white">
            YOUR FUTURE. <span className="text-[#FF2E88]">REIMAGINED BY AI.</span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#9898A6]">
            Discover opportunities. Understand your potential. Build the career you deserve.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 text-xs">
          <div>
            <div className="mb-3 font-mono-tech uppercase tracking-widest text-[#9898A6]">
              Platform
            </div>
            <ul className="space-y-2.5 text-[#D2D2DC]">
              <li>
                <Link href="/explore" className="hover:text-[#FF2E88] transition-colors">
                  Explore Internships
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#FF2E88] transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#FF2E88] transition-colors">
                  Career Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono-tech uppercase tracking-widest text-[#9898A6]">
              Core AI Tools
            </div>
            <ul className="space-y-2.5 text-[#D2D2DC]">
              <li>
                <Link href="/tools/resume" className="hover:text-[#FF2E88] transition-colors">
                  AI Resume Analyzer
                </Link>
              </li>
              <li>
                <Link href="/tools/roadmap" className="hover:text-[#FF2E88] transition-colors">
                  Skill Gap &amp; Roadmap
                </Link>
              </li>
              <li>
                <Link href="/tools/assistant" className="hover:text-[#FF2E88] transition-colors">
                  AI Career Assistant
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono-tech uppercase tracking-widest text-[#9898A6]">
              Built For
            </div>
            <p className="leading-relaxed text-[#9898A6]">
              Embarko Student Challenge · Powered by Next.js, Supabase &amp; Google Gemini.
            </p>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-[#15151C] px-4 pt-6 text-[11px] text-[#6E6E7A] sm:px-6 lg:px-8 flex flex-wrap justify-between gap-2">
        <span>© {new Date().getFullYear()} OpportunityAI. All rights reserved.</span>
        <span>Sample internship listings are clearly labelled for career matching demonstration.</span>
      </div>
    </footer>
  );
}

