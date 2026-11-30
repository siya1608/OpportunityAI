import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthClient } from "@/components/AuthClient";
import { Footer } from "@/components/Footer";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import { getAuthenticatedProfile } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AuthPage() {
  const existing = await getAuthenticatedProfile();
  if (existing) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={null} />
      <main className="flex flex-1 flex-col justify-center px-4 py-14 sm:px-6 lg:px-8 bg-editorial-grid">
        <div className="mx-auto w-full max-w-2xl">
          <ModeBanner />
        </div>
        <Suspense fallback={null}>
          <AuthClient supabaseConfigured={isSupabaseConfigured()} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

