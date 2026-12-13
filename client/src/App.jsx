import React, { useCallback, useState, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store/index";

// Critical Components (load immediately)
import SplashScreen from "./Components/SplashScreen/SplashScreen";
import Layout from "./Components/Layout/Layout";
import ProtectedRoute from "./Components/Auth/ProtectedRoute";
import HomePage from "./Pages/HomePage/HomePage"; // Keep home page immediate

import { Toaster } from "react-hot-toast";
import { ChatProvider } from "./features/chat/ChatProvider";
import { NotificationsProvider } from "./features/notifications/NotificationsProvider";
import { StoriesProvider } from "./features/stories/StoriesProvider";
import { ECO_GUIDES_ENABLED, EVENTS_ENABLED, FORUM_ENABLED, GALLERY_ENABLED } from "./config/features";
import RouteEffects from "./Components/Routing/RouteEffects";
import AdminRoute from "./Components/Routing/AdminRoute";

// Lazy Load Pages (load only when needed)
const Auth = lazy(() => import("./Pages/Auth/Auth"));
const AllDestinations = lazy(
  () => import("./Pages/AllDestination/AllDestination"),
);
const DestinationDetail = lazy(
  () => import("./Pages/Destination/DestinationDetail"),
);
const ItineraryBuilder = lazy(() => import("./features/itinerary/pages/ItineraryPage"));
const Events = lazy(() => import("./features/events/pages/EventsPage"));
const EventDetail = lazy(() => import("./features/events/pages/EventDetailPage"));
const ManageEvents = lazy(() => import("./features/events/pages/ManageEventsPage"));
const EcoGuides = lazy(() => import("./features/ecoguides/pages/GuidesPage"));
const EcoGuideDetail = lazy(() => import("./features/ecoguides/pages/GuideDetailPage"));
const ManageEcoGuides = lazy(() => import("./features/ecoguides/pages/ManageGuidesPage"));
const AboutUs = lazy(() => import("./Pages/AboutUs/AboutUs"));
const MapPage = lazy(() => import("./Pages/MapPage/MapPage"));
const Feedback = lazy(() => import("./Pages/Feedback/Feedback"));
const Contact = lazy(() => import("./Pages/Contact/Contact"));
const FAQ = lazy(() => import("./Pages/FAQ/FAQ"));
const SafarFeed = lazy(() => import("./features/safargram/pages/FeedPage"));
const SafarPost = lazy(() => import("./features/safargram/pages/PostPage"));
const SafarTag = lazy(() => import("./features/safargram/pages/TagPage"));
const SafarSaved = lazy(() => import("./features/safargram/pages/BucketListPage"));
const SafarExplore = lazy(() => import("./features/safargram/pages/ExplorePage"));
const ChatPage = lazy(() => import("./features/chat/pages/ChatPage"));
const ForgotPassword = lazy(() => import("./Pages/Auth/ForgotPassword"));
const Unsubscribe = lazy(() => import("./Pages/Unsubscribe/Unsubscribe"));
const ResetPassword = lazy(() => import("./Pages/Auth/ResetPassword"));
const NotFound = lazy(() => import("./Pages/NotFound/NotFound"));
const GalleryPage = lazy(() => import("./features/gallery/pages/GalleryPage"));
const GalleryPhotoPage = lazy(() => import("./features/gallery/pages/PhotoPage"));
const ForumPage = lazy(() => import("./features/forum/pages/ForumPage"));
const ForumThreadPage = lazy(() => import("./features/forum/pages/ThreadPage"));
const AdminDashboard = lazy(() => import("./features/admin/pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./features/admin/pages/AdminUsers"));
const AdminReports = lazy(() => import("./features/admin/pages/AdminReports"));
const AdminMessages = lazy(() => import("./features/admin/pages/AdminMessages"));
const AdminItineraries = lazy(() => import("./features/admin/pages/AdminItineraries"));
const AdminDestinations = lazy(() => import("./Pages/Admin/AdminDestinations"));
const AdminDestinationForm = lazy(() => import("./Pages/Admin/DestinationForm"));
const SettingsPage = lazy(() => import("./features/settings/pages/SettingsPage"));
const NotificationsPage = lazy(() => import("./features/notifications/pages/NotificationsPage"));
const SafarDestination = lazy(
  () => import("./features/safargram/pages/DestinationPostsPage"),
);

// NOT FINISHED: tour booking and payment (see config/features.js)
// const TourBooking = lazy(() => import("./Pages/Booking/TourBooking"));
// const Payment = lazy(() => import("./Pages/Payment/Payment"));
// const ThankYou = lazy(() => import("./Pages/Thankyou/ThankYou"));
// const BookingHistory = lazy(() => import("./Pages/BookingHistory/BookingHistory"));
const Blogs = lazy(() => import("./Pages/Blog/Blogs"));
const MyBlog = lazy(() => import("./Pages/Blog/MyBlog"));
const BlogView = lazy(() => import("./Pages/Blog/BlogView"));
const TourListing = lazy(() => import("./Pages/Tours/TourListing/TourListing"));
const TourDetail = lazy(() => import("./Pages/Tours/TourDetail/TourDetail"));
const CreateBlog = lazy(() => import("./Pages/Blog/CreateBlog"));
const BlogDetails = lazy(() => import("./Pages/Blog/BlogDetails"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));

// Route groups: everything inside needs a login, an admin, or a switched-on feature.
const LoggedIn = () => <ProtectedRoute><Outlet /></ProtectedRoute>;
const AdminOnly = () => <AdminRoute><Outlet /></AdminRoute>;
const Feature = ({ on }) => (on ? <Outlet /> : <Navigate to="/home" replace />);

const AppContent = () => {
  // The logged-in user is restored from localStorage by authSlice itself.
  const [showSplash, setShowSplash] = useState(true);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  return (
    <div className="App">
      {showSplash && <SplashScreen onFinish={hideSplash} />}
      <Toaster position="top-center" toastOptions={{ className: "sn-toast" }} containerStyle={{ top: 76 }} />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <RouteEffects />
        <Routes>
          <Route element={<Layout />}>
            {/* Open to everyone */}
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/destinations" element={<AllDestinations />} />
            <Route path="/destinations/:id" element={<DestinationDetail />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/tours" element={<TourListing />} />
            <Route path="/tours/:id" element={<TourDetail />} />
            <Route path="/itinerary" element={<ItineraryBuilder />} />
            <Route path="/aboutus" element={<AboutUs />} />
            <Route path="/contact-Us" element={<Contact />} />
            <Route path="/FAQ" element={<FAQ />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />

            <Route element={<Feature on={FORUM_ENABLED} />}>
              <Route path="/forum" element={<ForumPage />} />
              <Route path="/forum/:id" element={<ForumThreadPage />} />
            </Route>
            <Route path="/communityforum" element={<Navigate to="/forum" replace />} />
            <Route element={<Feature on={GALLERY_ENABLED} />}>
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/gallery/:id" element={<GalleryPhotoPage />} />
            </Route>
            <Route element={<Feature on={ECO_GUIDES_ENABLED} />}>
              <Route path="/eco-guides" element={<EcoGuides />} />
              <Route path="/eco-guides/:id" element={<EcoGuideDetail />} />
            </Route>
            <Route element={<Feature on={EVENTS_ENABLED} />}>
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetail />} />
            </Route>

            {/* Account */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            {/* the emailed link opens /reset-password/:token */}
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Login needed */}
            <Route element={<LoggedIn />}>
              <Route path="/profile/:username?" element={<Profile />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/safargram" element={<SafarFeed />} />
              <Route path="/safargram/explore" element={<SafarExplore />} />
              <Route path="/safargram/saved" element={<SafarSaved />} />
              <Route path="/safargram/post/:id" element={<SafarPost />} />
              <Route path="/safargram/tag/:tag" element={<SafarTag />} />
              <Route path="/safargram/destination/:id" element={<SafarDestination />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/chat/with/:username" element={<ChatPage />} />
              <Route path="/chat/:conversationId" element={<ChatPage />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blog/:id" element={<BlogView />} />
              <Route path="/myblog" element={<MyBlog />} />
              <Route path="/create-blog" element={<CreateBlog />} />
              <Route path="/blog-details/:id" element={<BlogDetails />} />
            </Route>
            <Route path="/me" element={<Navigate to="/profile" replace />} />
            <Route path="/homegram" element={<Navigate to="/safargram" replace />} />

            {/* NOT FINISHED: tour booking and payment
            <Route element={<Feature on={BOOKING_ENABLED} />}>
              <Route path="/booking" element={<ProtectedRoute><TourBooking /></ProtectedRoute>} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/thank-you" element={<ThankYou />} />
              <Route path="/bookings" element={<BookingHistory />} />
            </Route>
            */}

            {/* Admins only */}
            <Route element={<AdminOnly />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/messages" element={<AdminMessages />} />
              <Route path="/admin/itineraries" element={<AdminItineraries />} />
              <Route path="/admin/destinations" element={<AdminDestinations />} />
              <Route path="/admin/destinations/new" element={<AdminDestinationForm />} />
              <Route path="/admin/destinations/edit/:id" element={<AdminDestinationForm />} />
              <Route element={<Feature on={ECO_GUIDES_ENABLED} />}>
                <Route path="/admin/eco-guides" element={<ManageEcoGuides />} />
              </Route>
              <Route element={<Feature on={EVENTS_ENABLED} />}>
                <Route path="/admin/events" element={<ManageEvents />} />
              </Route>
            </Route>

            {/* Any other address */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </div>
  );
};

function App() {
  return (
    <Provider store={store}>
      <ChatProvider>
        <NotificationsProvider>
          <StoriesProvider>
            <AppContent />
          </StoriesProvider>
        </NotificationsProvider>
      </ChatProvider>
    </Provider>
  );
}

export default App;
