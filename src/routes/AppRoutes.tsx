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
import AdminLoginPage from "../pages/admin/AdminLoginPage";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminBookingsPage from "../pages/admin/AdminBookingsPage";
import AdminStaffPage from "../pages/admin/AdminStaffPage";
import AdminLayout from "../features/admin/layouts/AdminLayout";
import RequireAdmin from "../features/admin/auth/RequireAdmin";
import RequirePermission from "../features/admin/auth/RequirePermission";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route element={<RequirePermission permission="bookings.view" />}>
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
          </Route>
          <Route element={<RequirePermission permission="users.manage" />}>
            <Route path="/admin/staff" element={<AdminStaffPage />} />
          </Route>
        </Route>
      </Route>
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
