import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import { ProfileForm } from "@/components/ProfileForm";
import { getAuthenticatedProfile } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect("/auth");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={profile} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <ModeBanner />

        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-[#9898A6] hover:text-[#FF5CA8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Student Career <span className="text-[#FF2E88]">Profile</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#9898A6]">
            Keep your target role and technical skills up to date for sharper AI guidance.
          </p>
        </div>

        <ProfileForm initialProfile={profile} />
      </main>
      <Footer />
    </div>
  );
}

