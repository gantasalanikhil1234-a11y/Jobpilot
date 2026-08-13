import type { ReactElement } from "react";
import { BottomCta } from "@/components/homepage/BottomCta";
import { DashboardPreview } from "@/components/homepage/DashboardPreview";
import { Features } from "@/components/homepage/Features";
import { Hero } from "@/components/homepage/Hero";
import { Testimonial } from "@/components/homepage/Testimonial";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { createInsForgeServerClient } from "@/lib/insforge-server";
import { redirect } from "next/navigation";

export default async function Home(): Promise<ReactElement> {
  const { data } = await createInsForgeServerClient().then((client) =>
    client.auth.getCurrentUser(),
  );

  if (data.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-full bg-surface text-text-primary">
      <Navbar />
      <main>
        <Hero />
        <DashboardPreview />
        <Features />
        <Testimonial />
        <BottomCta />
      </main>
      <Footer />
    </div>
  );
}
