import { Footer } from "@/components/Footer";
import { LandingExperience } from "@/components/LandingExperience";
import { Navbar } from "@/components/Navbar";
import { getAuthenticatedProfile } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedProfile();

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={user} />
      <div className="flex-1">
        <LandingExperience isSignedIn={Boolean(user)} />
      </div>
      <Footer />
    </div>
  );
}

