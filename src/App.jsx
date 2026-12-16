import { Suspense, lazy } from "react";
import { Navigate, Route, Routes, ScrollRestoration } from "react-router-dom";
import { Footer } from "./components/Footer.jsx";
import { Navbar } from "./components/Navbar.jsx";
import { SaveImageSheet } from "./components/SaveImageSheet.jsx";
import { BackgroundWords } from "./components/home/BackgroundWords.jsx";
import { Details } from "./components/home/Details.jsx";
import { FeaturedArchive } from "./components/home/FeaturedArchive.jsx";
import { Hero } from "./components/home/Hero.jsx";
import { HowItWorks } from "./components/home/HowItWorks.jsx";
import { Pricing } from "./components/home/Pricing.jsx";
import { SectionNav } from "./components/home/SectionNav.jsx";
import { ServiceSections } from "./components/home/ServiceSections.jsx";
import { STARTING_PRICE, homeJsonLd } from "./lib/localSeo.js";
import { useSEO } from "./lib/useSEO.js";
import { NotFound } from "./pages/NotFound.jsx";
const HOME_JSON_LD = homeJsonLd();
const AllGalleries = lazy(() => import("./pages/AllGalleries.jsx"));
const GalleryDetail = lazy(() => import("./pages/GalleryDetail.jsx"));
const SharedGallery = lazy(() => import("./pages/SharedGallery.jsx"));
const Booking = lazy(() => import("./pages/Booking.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const FAQ = lazy(() => import("./pages/FAQ.jsx"));
const ServiceArea = lazy(() => import("./pages/ServiceArea.jsx"));
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const GallerySettings = lazy(() => import("./pages/GallerySettings.jsx"));
const GalleryPreRegister = lazy(() => import("./pages/GalleryPreRegister.jsx"));
const AccountDashboard = lazy(() => import("./pages/AccountDashboard.jsx"));
const Auth = lazy(() => import("./pages/Auth.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy.jsx"));
const Purchases = lazy(() => import("./pages/Purchases.jsx"));
function PageLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-white/60">
      Loading…
    </div>
  );
}
function Home() {
  let t = {
    title: "Sports Photographer in West Bend, WI",
    description: `Sports and event photographer in West Bend, WI. Youth, high school, and travel-team action photography across Milwaukee, Waukesha, and Washington County. From $${STARTING_PRICE}.`,
    path: "/",
    jsonLd: HOME_JSON_LD,
  };
  useSEO(t);
  return (
    <div className="relative isolate">
      <BackgroundWords />
      <div className="relative">
        <Hero />
        <SectionNav />
        <FeaturedArchive />
        <ServiceSections />
        <Pricing />
        <HowItWorks />
        <Details />
      </div>
    </div>
  );
}
export default function AppLayout() {
  let a = <PageLoading />;
  return (
    <div className="min-h-screen text-cream font-sans">
      <ScrollRestoration />
      <Navbar />
      <main>
        <Suspense fallback={a}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/galleries" element={<AllGalleries />} />
            <Route path="/galleries/:slug" element={<GalleryDetail />} />
            <Route
              path="/galleries/:slug/settings"
              element={<GallerySettings />}
            />
            <Route
              path="/galleries/:slug/pre-register"
              element={<GalleryPreRegister />}
            />
            <Route path="/shared/:token" element={<SharedGallery />} />
            <Route path="/account" element={<AccountDashboard />} />
            <Route path="/purchases/:id" element={<Purchases />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route
              path="/pricing"
              element={<Navigate to="/booking" replace />}
            />
            <Route path="/service-area" element={<ServiceArea />} />
            <Route path="/sports" element={<LandingPage kind="sportsHub" />} />
            <Route
              path="/sports/:slug"
              element={<LandingPage kind="sport" />}
            />
            <Route
              path="/services"
              element={<LandingPage kind="servicesHub" />}
            />
            <Route
              path="/services/:slug"
              element={<LandingPage kind="service" />}
            />
            <Route
              path="/sports-photographer/:slug"
              element={<LandingPage kind="location" />}
            />
            <Route path="/terms" element={<Terms />} />
            <Route path="/terms-of-service" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/privacy-policy" element={<Privacy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/refunds" element={<RefundPolicy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <SaveImageSheet />
    </div>
  );
}
