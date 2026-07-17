import Hero from "@/components/main/hero";
import ExclusiveCollectibles from "@/components/main/collectibles/exclusive-collectibles";
import MysteryBoxSection from "@/components/main/surprises/mystery-box";
import NewFeaturedSection from "@/components/main/featured/new";
import TrendingSection from "@/components/main/featured/trending";
import CategoriesGrid from "@/components/main/categories/categories-grid";
import Footer from "@/components/main/footer";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-start w-full overflow-x-hidden">
      <Hero />
      <ExclusiveCollectibles />
      <MysteryBoxSection />
      <NewFeaturedSection />
      <TrendingSection />
      <CategoriesGrid />
      <Footer />
    </main>
  );
}
