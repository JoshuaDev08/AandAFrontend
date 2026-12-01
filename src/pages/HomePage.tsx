import Hero from "../sections/Hero";
import BookingBar from "../sections/BookingBar";
import FeaturedLocations from "../sections/FeaturedLocations";
import Introduction from "../sections/Introduction";
import Accommodations from "../sections/Accommodations";
import Collections from "../sections/Collections";
import Amenities from "../sections/Amenities";
import Reviews from "../sections/Review";
import FinalCTA from "../sections/FinalCTA";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BookingBar />
      <FeaturedLocations />
      <Introduction />
      <Accommodations />
      <Collections />
      <Amenities />
      <Reviews />
      <FinalCTA />
      {/* Next sections will be added here. */}
    </>
  );
}
