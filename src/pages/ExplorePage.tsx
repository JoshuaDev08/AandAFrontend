import EditorialHero from "../components/ui/EditorialHero";
import SectionNavigation from "../components/ui/SectionNavigation";
import Experiences from "../sections/Experiences";
import Events from "../sections/Events";
import WeddingFeature from "../sections/WeddingFeature";
import AttractionsSection from "../sections/Explore/AttractionsSection";
import Gallery from "../sections/Gallery";

const exploreSections = [
  { id: "overview", label: "Overview" },
  { id: "experiences", label: "Experiences" },
  { id: "events", label: "Events & Celebrations" },
  { id: "weddings", label: "Weddings" },
  { id: "attractions", label: "Nearby Attractions" },
  { id: "gallery", label: "Photo Gallery" },
];

export default function ExplorePage() {
  return (
    <>
      <div id="overview" aria-label="Explore overview">
        <EditorialHero
          eyebrow="Discover A&A Garden Suites"
          title={
            <>
              Explore beyond
              <br />
              <em className="font-normal italic text-[#E7DDC8]">the garden.</em>
            </>
          }
          description="Discover meaningful experiences, intimate celebrations, and beautiful places to explore around your chosen A&A destination."
          image="/images/explore-hero.webp"
          imageAlt="A&A Garden Suites resort surroundings"
        />
      </div>
      <SectionNavigation items={exploreSections} />
      <Experiences />
      <Events />
      <WeddingFeature />
      <AttractionsSection />
      <Gallery />
    </>
  );
}
