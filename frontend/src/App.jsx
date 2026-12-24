import { Suspense, lazy, useEffect} from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import AgamanLaunchBanner from "./features/agaman/AgamanLaunchBanner.jsx";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import Home from "./pages/public/Home";
import Spaces from "./pages/public/Spaces";
import SpaceDetails from "./pages/public/SpaceDetails";
import About from "./pages/public/About";
import Gallery from "./pages/public/Gallery";
import Contact from "./pages/public/Contact";

// Admin pages are code-split so public-site visitors never download the
// admin bundle (recharts, admin CRM screens, etc.) on their first load.
const Agaman = lazy(() => import("./pages/public/Agaman.jsx"));
const AdminAgaman = lazy(() => import("./pages/admin/AdminAgaman.jsx"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminSpaces = lazy(() => import("./pages/admin/AdminSpaces"));
const AdminMedia = lazy(() => import("./pages/admin/AdminMedia"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
const AdminEnquiries = lazy(() => import("./pages/admin/AdminEnquiries"));
const AdminBookingCalendar = lazy(() => import("./pages/admin/AdminBookingCalendar"));

function AdminFallback() {
  return <div className="grid min-h-screen place-items-center bg-[#08070C] text-white/40">Loadingâ€¦</div>;
}

function AppRoutes() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const isAgaman = /^\/agaman\/?$/i.test(location.pathname);

  useEffect(() => {
    const existingCanonical = document.querySelector(
      'link[rel="canonical"]'
    );

    // Admin pages should not have a public canonical URL.
    if (isAdmin) {
      if (existingCanonical) {
        existingCanonical.remove();
      }
      return;
    }

    const canonicalUrl = `https://zavion.in${isAgaman ? "/agaman" : location.pathname}`;

    const canonical =
      existingCanonical || document.createElement("link");

    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", canonicalUrl);

    if (!existingCanonical) {
      document.head.appendChild(canonical);
    }
  }, [location.pathname, isAdmin]);

  return <div className="min-h-screen bg-[#08070C] text-[#FAF8F3]">
    {!isAdmin && <Navbar />}
    {location.pathname === "/" && <AgamanLaunchBanner />}
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/spaces" element={<Spaces/>}/>
      <Route path="/spaces/:id" element={<SpaceDetails/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="/gallery" element={<Gallery/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="/agaman" element={<Suspense fallback={<AdminFallback/>}><Agaman/></Suspense>}/>
      <Route path="/admin/login" element={<Suspense fallback={<AdminFallback/>}><AdminLogin/></Suspense>}/>
      <Route element={<ProtectedRoute/>}>
        <Route path="/admin/agaman" element={<Suspense fallback={<AdminFallback/>}><AdminAgaman/></Suspense>}/>
        <Route path="/admin" element={<Suspense fallback={<AdminFallback/>}><Dashboard/></Suspense>}/>
        <Route path="/admin/spaces" element={<Suspense fallback={<AdminFallback/>}><AdminSpaces/></Suspense>}/>
        <Route path="/admin/media" element={<Suspense fallback={<AdminFallback/>}><AdminMedia/></Suspense>}/>
        <Route path="/admin/bookings" element={<Suspense fallback={<AdminFallback/>}><AdminBookings/></Suspense>}/>
        <Route path="/admin/calendar" element={<Suspense fallback={<AdminFallback/>}><AdminBookingCalendar/></Suspense>}/>
        <Route path="/admin/customers" element={<Suspense fallback={<AdminFallback/>}><AdminCustomers/></Suspense>}/>
        <Route path="/admin/payments" element={<Suspense fallback={<AdminFallback/>}><AdminPayments/></Suspense>}/>
        <Route path="/admin/enquiries" element={<Suspense fallback={<AdminFallback/>}><AdminEnquiries/></Suspense>}/>
      </Route>
    </Routes>
    {!isAdmin && !isAgaman && <Footer/>}
    {/*{!isAdmin && <Chatbot />}*/}
  </div>;
}

export default function App() {
  return <AuthProvider><AppRoutes/></AuthProvider>;
}



