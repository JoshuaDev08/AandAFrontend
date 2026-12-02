import { Routes, Route } from "react-router";

import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import ExplorePage from "../pages/ExplorePage";
import AvailabilityPage from "../pages/AvailabilityPage";
import LocationsPage from "../pages/LocationsPage";
import LocationDetailPage from "../pages/LocationDetailPage";
import StayPage from "../pages/StayPage";
import RoomDetailPage from "../pages/RoomDetailPage";
import OurStoryPage from "../pages/OurStoryPage";
import ContactPage from "../pages/ContactPage";
import BookingPage from "../pages/BookingPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/locations" element={<LocationsPage />} />
        <Route path="/locations/:locationId/rooms/:roomId" element={<RoomDetailPage />} />
        <Route path="/locations/:locationId" element={<LocationDetailPage />} />
        <Route path="/accommodations" element={<StayPage />} />
        <Route path="/about-us" element={<OurStoryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/availability" element={<AvailabilityPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
