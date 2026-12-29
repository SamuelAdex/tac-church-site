import About from "@/components/ui/About";
import Banner from "@/components/ui/Banner";
import Bishop from "@/components/ui/Bishop";
import BuildingProject from "@/components/ui/BuildingProject";
import Events from "@/components/ui/Events";
import FeaturedEvent from "@/components/ui/FeaturedEvent";
import Footer from "@/components/ui/Footer";
import Header from "@/components/ui/Header";
import Hero from "@/components/ui/Hero";
import Intro from "@/components/ui/Intro";
import PrayerAndGive from "@/components/ui/PrayerAndGive";
import Testimonial from "@/components/ui/Testimonial";
import Training from "@/components/ui/Training";
import Visit from "@/components/ui/Visit";
import Watch from "@/components/ui/Watch";
import Welcome from "@/components/ui/Welcome";

// Re-render hourly so the featured event flips from "Coming up" to "Recently held" on its own.
export const revalidate = 3600;

// Sections alternate dark / light so every scroll lands on a new scene.
export default function Home() {
  return (
    <>
      <Intro />
      <Header />
      <main>
        <Hero />
        <Banner />
        <Welcome />
        <Visit />
        <BuildingProject />
        <FeaturedEvent />
        <About />
        <Watch />
        <Bishop />
        <Training />
        <Events />
        <Testimonial />
        <PrayerAndGive />
      </main>
      <Footer />
    </>
  );
}
