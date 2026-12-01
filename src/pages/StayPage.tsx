import EditorialHero from "../components/ui/EditorialHero";
import Accommodations from "../sections/Accommodations";

export default function StayPage() {
  return (
    <>
      <EditorialHero
        eyebrow="A&A Garden Suites · Places to stay"
        title={
          <>
            Room to rest,
            <br />
            <em className="font-normal italic text-[#E7DDC8]">space to belong.</em>
          </>
        }
        description="Explore our collection of considered stays across every A&A destination. Find a space for a quiet escape, a family gathering, or time away together."
        image="/images/hero_background.jpg"
        imageAlt="A quiet, welcoming A&A Garden Suites retreat"
      />
      <Accommodations fullPage />
    </>
  );
}
