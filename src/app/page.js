import About from "@/components/ui/About";
import Bishop from "@/components/ui/Bishop";
import Events from "@/components/ui/Events";
import FeaturedEvent from "@/components/ui/FeaturedEvent";
import Footer from "@/components/ui/Footer";
import Header from "@/components/ui/Header";
import Hero from "@/components/ui/Hero";
import PrayerAndGive from "@/components/ui/PrayerAndGive";
import Testimonial from "@/components/ui/Testimonial";
import Training from "@/components/ui/Training";
import Visit from "@/components/ui/Visit";
import Watch from "@/components/ui/Watch";

// Re-render hourly so the featured event flips from "Coming up" to "Recently held" on its own.
export const revalidate = 3600;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Visit />
        <FeaturedEvent />
        <About />
        <Bishop />
        <Watch />
        <Events />
        <Training />
        <Testimonial />
        <PrayerAndGive />
      </main>
      <Footer />
    </>
  );
}
