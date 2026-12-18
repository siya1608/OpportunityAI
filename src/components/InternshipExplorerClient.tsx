"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  Calendar,
  ExternalLink,
  Info,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { INTERNSHIP_DOMAINS } from "@/lib/internships";
import type { MatchedInternship } from "@/types";

interface InternshipExplorerClientProps {
  initialInternships: MatchedInternship[];
  isSignedIn: boolean;
  userSkills: string[];
  targetRole: string;
  initialListingId?: string;
}

export function InternshipExplorerClient({
  initialInternships,
  isSignedIn,
  userSkills,
  targetRole,
  initialListingId,
}: InternshipExplorerClientProps) {
  const router = useRouter();
  const [internships, setInternships] = useState<MatchedInternship[]>(initialInternships);
  const [domain, setDomain] = useState<string>("All");
  const [compensation, setCompensation] = useState<string>("All");
  const [workMode, setWorkMode] = useState<string>("All");
  const [durationFilter, setDurationFilter] = useState<string>("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [locationQuery, setLocationQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const [modalListing, setModalListing] = useState<MatchedInternship | null>(
    () =>
      (initialListingId
        ? initialInternships.find((i) => i.id === initialListingId) || null
        : null)
  );

  useEffect(() => {
    if (!modalListing) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setModalListing(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalListing]);

  const durations = useMemo(
    () => Array.from(new Set(initialInternships.map((i) => i.duration))),
    [initialInternships]
  );

  const savedCount = useMemo(
    () => internships.filter((item) => item.isSaved).length,
    [internships]
  );

  const filtered = useMemo(() => {
    return internships.filter((item) => {
      if (savedOnly && !item.isSaved) return false;
      if (domain !== "All" && item.domain !== domain) return false;
      if (compensation !== "All" && item.compensation !== compensation) return false;
      if (workMode !== "All" && item.workMode !== workMode) return false;
      if (durationFilter !== "All" && item.duration !== durationFilter) return false;

      if (locationQuery.trim()) {
        const loc = locationQuery.trim().toLowerCase();
        if (!item.location.toLowerCase().includes(loc)) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = [
          item.role,
          item.company,
          item.domain,
          item.summary,
          ...item.requiredSkills,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [internships, savedOnly, domain, compensation, workMode, durationFilter, locationQuery, searchQuery]);

  async function toggleBookmark(id: string) {
    if (!isSignedIn) {
      router.push("/auth?redirectTo=/explore");
      return;
    }
    setBookmarkError(null);
    const previous = internships;
    setInternships((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isSaved: !item.isSaved } : item))
    );
    try {
      const res = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId: id }),
      });
      if (!res.ok) {
        setInternships(previous);
        setBookmarkError("Could not update bookmark. Please try again.");
      }
    } catch {
      setInternships(previous);
      setBookmarkError("Network error while saving internship bookmark.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Transparency Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#2C2029] bg-[#100B0F] p-4 text-xs">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2E88]" />
          <div>
            <span className="font-semibold text-white">
              Transparent Sample Internship Directory:
            </span>{" "}
            <span className="text-[#B6B6C4]">
              To ensure accuracy and never fabricate real companies or unverified links, all
              listings below are clearly labelled sample opportunities ranked dynamically against
              your{" "}
              <strong className="text-white">{targetRole}</strong> profile ({userSkills.length}{" "}
              skills).
            </span>
          </div>
        </div>
        {!isSignedIn && (
          <Link
            href="/auth"
            className="shrink-0 rounded-full bg-[#FF2E88] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white"
          >
            Sign In to Personalize
          </Link>
        )}
      </div>

      {/* Domain Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...INTERNSHIP_DOMAINS].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDomain(d)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              domain === d
                ? "bg-[#FF2E88] text-white"
                : "border border-[#242430] bg-[#0B0B0F] text-[#B6B6C4] hover:border-[#FF2E88]/60 hover:text-white"
            }`}
          >
            {d}
          </button>
        ))}
        {isSignedIn && (
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              savedOnly
                ? "bg-[#FF2E88] text-white"
                : "border border-[#2C2029] bg-[#140E13] text-[#F3A8C8] hover:border-[#FF2E88]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved Only ({savedCount})
          </button>
        )}
      </div>

      {bookmarkError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          {bookmarkError}
        </div>
      )}

      {/* Search & Multi-Filters */}
      <div className="grid gap-3 rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7D7D8C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search role, skill (e.g. RAG, PyTorch, SQL)..."
            className="w-full rounded-xl border border-[#262632] bg-[#060608] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#FF2E88]"
          />
        </div>

        <select
          value={compensation}
          onChange={(e) => setCompensation(e.target.value)}
          className="rounded-xl border border-[#262632] bg-[#060608] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2E88]"
        >
          <option value="All">Paid &amp; Unpaid</option>
          <option value="Paid">Paid Only</option>
          <option value="Unpaid">Unpaid Only</option>
        </select>

        <select
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
          className="rounded-xl border border-[#262632] bg-[#060608] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2E88]"
        >
          <option value="All">Online / Offline / Hybrid</option>
          <option value="Online">Online / Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Offline">Offline / On-site</option>
        </select>

        <div className="flex gap-2">
          <select
            value={durationFilter}
            onChange={(e) => setDurationFilter(e.target.value)}
            className="w-1/2 rounded-xl border border-[#262632] bg-[#060608] px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF2E88]"
          >
            <option value="All">Any Duration</option>
            {durations.map((dur) => (
              <option key={dur} value={dur}>
                {dur}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            placeholder="Location..."
            className="w-1/2 rounded-xl border border-[#262632] bg-[#060608] px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF2E88]"
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#9898A6]">
        <span>
          Showing <strong className="text-white">{filtered.length}</strong> of{" "}
          {internships.length} sample listings sorted by match percentage
        </span>
        {(domain !== "All" ||
          compensation !== "All" ||
          workMode !== "All" ||
          durationFilter !== "All" ||
          savedOnly ||
          locationQuery ||
          searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setDomain("All");
              setCompensation("All");
              setWorkMode("All");
              setDurationFilter("All");
              setSavedOnly(false);
              setLocationQuery("");
              setSearchQuery("");
            }}
            className="text-[#FF5CA8] hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Opportunity Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#262634] bg-[#0B0B0F] p-12 text-center">
          <p className="text-sm text-[#9898A6]">
            No sample internships match those exact filters. Try clearing one filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6 transition-colors hover:border-[#FF2E88]/60"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#2E2029] bg-[#150E14] px-3 py-1 text-[11px] font-mono-tech text-[#FF5CA8]">
                      {item.domain}
                    </span>
                    <span className="rounded-full border border-[#242430] bg-[#121218] px-2.5 py-1 text-[10px] font-mono-tech uppercase text-[#9898A6]">
                      Sample Data
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-[#FF2E88]/15 px-3 py-1 font-display text-sm font-extrabold text-[#FF2E88]">
                      {item.matchPercentage}% Match
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                        item.isSaved
                          ? "border-[#FF2E88] bg-[#FF2E88] text-white"
                          : "border-[#262632] text-[#9898A6] hover:border-[#FF2E88] hover:text-white"
                      }`}
                      title={isSignedIn ? (item.isSaved ? "Remove bookmark" : "Save internship") : "Sign in to bookmark"}
                      aria-label={isSignedIn ? (item.isSaved ? "Remove bookmark" : "Save internship") : "Sign in to bookmark"}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-white">{item.role}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9898A6]">
                  <span className="inline-flex items-center gap-1 text-white/90">
                    <Briefcase className="h-3.5 w-3.5 text-[#FF2E88]" />
                    {item.company}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {item.location} ({item.workMode})
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#A3A3B2]">{item.summary}</p>

                {/* Required Skills */}
                <div className="mt-4">
                  <div className="mb-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-[#7D7D8C]">
                    Required Skills (Pink = Matched)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.requiredSkills.map((skill) => {
                      const matched = item.matchedSkills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            matched
                              ? "border border-[#FF2E88]/40 bg-[#FF2E88]/15 text-[#FF5CA8]"
                              : "border border-[#23232E] bg-[#060608] text-[#9898A6]"
                          }`}
                        >
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Why It Matches */}
                <div className="mt-4 rounded-2xl border border-[#1E1E28] bg-[#060608] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                    <Sparkles className="h-3 w-3" />
                    Why This Matches You
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#C4C4D2]">
                    {item.matchReasons.map((reason, idx) => (
                      <li key={idx}>• {reason}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1A1A23] pt-4 text-xs">
                <div className="space-y-0.5 text-[#9898A6]">
                  <div>
                    <strong className="text-white">{item.stipendLabel}</strong> · {item.duration}
                  </div>
                  <div>Eligibility: {item.eligibility}</div>
                  {item.deadline && (
                    <div className="inline-flex items-center gap-1 text-[11px] text-[#F3A8C8]">
                      <Calendar className="h-3 w-3" />
                      Deadline: {item.deadline}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setModalListing(item)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2E88] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF5CA8]"
                >
                  Apply / Details
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Sample Listing Transparency Modal */}
      {modalListing && (
        <div
          onClick={() => setModalListing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#2C2C38] bg-[#0B0B0F] p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full border border-[#2E2029] bg-[#150E14] px-3 py-1 text-[10px] font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                  Sample Listing Preview
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-white">
                  {modalListing.role}
                </h3>
                <p className="text-xs text-[#9898A6]">{modalListing.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalListing(null)}
                className="rounded-full border border-[#262632] p-2 text-[#9898A6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-[#23232F] bg-[#060608] p-4 text-xs leading-relaxed text-[#C4C4D2]">
              <p>
                <strong className="text-white">Integrity Notice:</strong> OpportunityAI never
                fabricates real company openings or unverified application URLs. This entry is an
                illustrative sample opportunity demonstrating how your profile skills (
                {modalListing.matchPercentage}% fit) match real-world internship criteria.
              </p>
              <p className="mt-3 text-[#9898A6]">
                Missing skills to boost your readiness:{" "}
                <span className="text-[#FF5CA8]">
                  {modalListing.missingSkills.length > 0
                    ? modalListing.missingSkills.join(", ")
                    : "None — you meet all listed skills!"}
                </span>
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Link
                href={`/tools/roadmap?role=${encodeURIComponent(
                  modalListing.domain === "Data Analytics"
                    ? "Data Analyst"
                    : modalListing.domain === "Data Science"
                      ? "Data Scientist"
                      : modalListing.domain === "AI / GenAI"
                        ? "GenAI Engineer"
                        : targetRole
                )}`}
                className="rounded-full border border-[#2A2A36] px-5 py-2.5 text-xs font-semibold text-white hover:border-[#FF2E88]"
              >
                Build Roadmap for Missing Skills
              </Link>
              <button
                type="button"
                onClick={() => setModalListing(null)}
                className="rounded-full bg-[#FF2E88] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

