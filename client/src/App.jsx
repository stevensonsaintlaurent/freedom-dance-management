import {DancerWorkspace,InstructorWorkspace,StaffWorkspace} from "./pages/dashboard/Workspace";
import OrderManagement from "./pages/manager/OrderManagement";
import MembershipManagement from "./pages/manager/MembershipManagement";
import {CartProvider} from "./context/CartContext";
import Cart from "./pages/public/Cart";
import Checkout from "./pages/public/Checkout";
import CheckoutSuccess from "./pages/public/CheckoutSuccess";
import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import Notifications from "./pages/shared/Notifications";
import NotificationPreferences from "./pages/shared/NotificationPreferences";

// ======================================================
// LAYOUTS
// ======================================================

import PublicLayouts from "./layouts/PublicLayouts";
import DashboardLayout from "./layouts/DashboardLayout";

// ======================================================
// ROUTE PROTECTION
// ======================================================

import ProtectedRoute from "./components/ProtectedRoute";

// ======================================================
// REUSABLE COMPONENTS
// ======================================================

import Page from "./components/Page";
import CreateWeeklyClass from "./components/weeklyClasses/CreateWeeklyClass";
import RouteSEO from "./components/seo/RouteSEO";

// ======================================================
// PUBLIC PAGES
// ======================================================
import Landing from "./pages/public/Landing";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import ForgotPassword from "./pages/public/ForgotPassword";
import ResetPassword from "./pages/public/ResetPassword";
import Schedule from "./pages/public/Schedule";
import BookClass from "./pages/public/BookClass";
import BookingSuccess from "./pages/public/BookingSuccess";
import Rental from "./pages/public/Rental";
import Gallery from "./pages/public/Gallery";
import UpcomingEvents from "./pages/public/UpcomingEvents";
import EventDetails from "./pages/public/EventDetails";
import Pricing from "./pages/public/Pricing";
import Instructors from "./pages/public/Instructors";
import IndependentClasses from "./pages/public/IndependentClasses";
import Testimonials from "./pages/public/Testimonials";

// ======================================================
// SHARED PAGES
// ======================================================

import Unauthorized from "./pages/shared/Unauthorized";
import Profile from "./pages/shared/Profile";

// ======================================================
// DASHBOARDS AND MANAGEMENT
// ======================================================

import DancerDashboard from "./pages/dancer/DancerDashboard";
import WeeklyBookings from "./pages/dashboard/WeeklyBookings";
import Attendance from "./pages/dashboard/Attendance";

import StaffManagement from "./pages/manager/StaffManagement";
import CreateDanceClass from "./pages/manager/CreateDanceClass";
import ManageClasses from "./pages/manager/ManageClasses";
import ManageWeeklyClasses from "./pages/manager/ManageWeeklyClasses";
import ManageCancellations from "./pages/manager/ManageCancellations";
import ManageRooms from "./pages/manager/ManageRooms";
import ManageRentalCategories from "./pages/manager/ManageRentalCategories";
import ManageRentalPricing from "./pages/manager/ManageRentalPricing";
import ManageAvailability from "./pages/manager/ManageAvailability";
import ManageOperatingHours from "./pages/manager/ManageOperatingHours";
import ManageEvents from "./pages/manager/ManageEvents";
import CreateEvent from "./pages/manager/CreateEvent";
import EditEvent from "./pages/manager/EditEvent";

// ======================================================
// PAGE CONTENT
// ======================================================

const pages = {
  // ----------------------------------------------------
  // PUBLIC PAGES
  // ----------------------------------------------------

  landing: [
    "Welcome to Freedom Dance Studio",
    "Your place to learn, connect, and dance.",
    ["Dance Classes", "Upcoming Events", "Memberships"],
  ],

  classes: [
    "Explore Dance Classes",
    "Find Salsa, Bachata, Kizomba, Konpa, and more.",
    ["Browse Schedule", "Class Details", "Reserve a Spot"],
  ],

  independent: [
    "Independent Instructor Classes",
    "Discover classes hosted by independent instructors at Freedom Dance Studio.",
    ["Explore Instructors", "Class Schedule", "Contact Information"],
  ],

  schedule: [
    "Class Schedule & Booking",
    "Explore our weekly dance classes and choose the class you'd like to attend.",
    ["Weekly Schedule", "Choose a Class", "Reserve Your Spot"],
  ],

  rental: [
    "Rent Freedom Dance Studio",
    "A flexible space for dance classes, rehearsals, workshops, and private events.",
    ["Studio Information", "Rental Rates", "Request a Reservation"],
  ],

  events: [
    "Upcoming Events",
    "Workshops, socials, and special dance experiences.",
    ["Event Calendar", "Workshop Tickets", "Special Events"],
  ],

  checkout: [
    "Book and Pay Online",
    "Guest and member checkout will be connected to Stripe.",
    ["Select Booking", "Review Order", "Secure Payment"],
  ],

  // ----------------------------------------------------
  // SHARED DASHBOARD PAGES
  // ----------------------------------------------------

  dashboard: [
    "Your Dashboard",
    "Your personal overview of studio activities.",
    ["Upcoming Classes", "Recent Bookings", "Announcements"],
  ],

  bookings: [
    "My Bookings",
    "See upcoming reservations and booking history.",
    ["Upcoming Bookings", "Past Classes", "Booking Details"],
  ],

  membership: [
    "My Membership",
    "Track your membership, benefits, and renewal date.",
    ["Current Plan", "Benefits", "Renewal"],
  ],

  // ----------------------------------------------------
  // INSTRUCTOR PAGES
  // ----------------------------------------------------

  instructorClasses: [
    "My Classes",
    "See your assigned classes and student rosters.",
    ["Teaching Schedule", "Assigned Classes", "Student Rosters"],
  ],

  attendance: [
    "Attendance",
    "Track class check-ins and participation.",
    ["Class Roster", "Check In", "Attendance History"],
  ],

  // ----------------------------------------------------
  // MANAGER PAGES
  // ----------------------------------------------------

  manager: [
    "Manager Overview",
    "Monitor daily operations at the studio.",
    ["Today's Classes", "Bookings", "Studio Activity"],
  ],

  manageBookings: [
    "Manage Bookings",
    "Review and manage reservations.",
    ["All Bookings", "Booking Status", "Guest Bookings"],
  ],

  manageEvents: [
    "Manage Events",
    "Create and manage studio events.",
    ["Upcoming Events", "Ticket Sales", "Create Event"],
  ],

  // ----------------------------------------------------
  // ADMIN PAGES
  // ----------------------------------------------------

  admin: [
    "Admin Overview",
    "Manage the entire platform.",
    ["Staff Permissions", "System Activity", "Studio Settings"],
  ],

  // ----------------------------------------------------
  // ERROR PAGE
  // ----------------------------------------------------

  notFound: [
    "404 — Page Not Found",
    "The page you requested does not exist.",
    [],
  ],
};

// ======================================================
// SCROLL TO TOP
// ======================================================

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// ======================================================
// REUSABLE STATIC PAGE
// ======================================================

function StaticPage({ name, links = [] }) {
  const page = pages[name];

  if (!page) {
    return (
      <Page
        title="Page Not Found"
        description="The requested page could not be loaded."
        items={[]}
        links={[["Back to Home", "/"]]}
      />
    );
  }

  const [title, description, items] = page;

  return (
    <Page title={title} description={description} items={items} links={links} />
  );
}

// ======================================================
// ROLE-BASED DASHBOARD
// ======================================================

function RoleDashboard() {
  const { user } = useAuth();

  const role = String(user?.role || "").toLowerCase();

  if (role === "dancer" || role === "member") {
    return <DancerWorkspace />;
  }

  const dashboardByRole = {
    instructor: "instructorClasses",
    manager: "manager",
    admin: "admin",
  };

  const pageName = dashboardByRole[role] || "dashboard";

  return role === "instructor" ? <InstructorWorkspace /> : ["manager","admin"].includes(role) ? <StaffWorkspace /> : <StaticPage name={pageName} />;
}

// ======================================================
// APPLICATION ROUTES
// ======================================================

function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <RouteSEO />

      <Routes>
        {/* ============================================
            PUBLIC ROUTES
        ============================================ */}

        <Route element={<PublicLayouts />}>
          {/* HOME */}

          <Route path="/" element={<Landing />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/schedule/book" element={<BookClass />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/instructors" element={<Instructors />} />

          {/* INDEPENDENT INSTRUCTORS */}
          <Route path="/independent" element={<IndependentClasses />} />
          <Route path="/testimonials" element={<Testimonials />} />

          {/* FREEDOM CLASSES */}

          <Route
            path="/classes"
            element={
              <StaticPage
                name="classes"
                links={[
                  ["Book a Class", "/schedule"],
                  ["Independent Classes", "/independent"],
                  ["View Events", "/events"],
                ]}
              />
            }
          />

          {/* STUDIO RENTAL */}

          <Route path="/rental" element={<Rental />} />

          {/* UPCOMING EVENTS */}

          <Route path="/events" element={<UpcomingEvents />} />

          {/* INDIVIDUAL EVENT DETAILS */}

          <Route path="/events/:slug" element={<EventDetails />} />

          {/* CHECKOUT */}

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />

          {/* AUTHENTICATION */}

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* ACCESS DENIED */}

          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* PAGE NOT FOUND */}

          <Route
            path="*"
            element={
              <StaticPage
                name="notFound"
                links={[
                  ["Back to Home", "/"],
                  ["Dashboard", "/dashboard"],
                ]}
              />
            }
          />
        </Route>

        {/* ============================================
            AUTHENTICATED ROUTES
        ============================================ */}

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* SHARED DASHBOARD */}

            <Route path="/dashboard" element={<RoleDashboard />} />

            {/* PROFILE */}

            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />

            <Route
              element={
                <ProtectedRoute roles={["manager", "instructor", "admin"]} />
              }
            >
              <Route
                path="/notification-preferences"
                element={<NotificationPreferences />}
              />
            </Route>

            {/* ========================================
                DANCER ROUTES
            ======================================== */}

            <Route element={<ProtectedRoute roles={["dancer", "member"]} />}>
              <Route
                path="/dancer/bookings"
                element={<DancerWorkspace mode="bookings" />}
              />

              <Route
                path="/dancer/membership"
                element={<DancerWorkspace mode="membership" />}
              />
            </Route>

            {/* ========================================
                INSTRUCTOR ROUTES
            ======================================== */}

            <Route element={<ProtectedRoute roles={["instructor"]} />}>
              <Route
                path="/instructor/classes"
                element={<InstructorWorkspace />}
              />

              <Route path="/instructor/attendance" element={<Attendance />} />

              <Route
                path="/instructor/bookings"
                element={<WeeklyBookings role="INSTRUCTOR" />}
              />
            </Route>

            {/* ========================================
                MANAGER + ADMIN ROUTES
            ======================================== */}

            <Route element={<ProtectedRoute roles={["manager", "admin"]} />}>
              {/* STAFF MANAGEMENT */}

              <Route path="/manager/orders" element={<OrderManagement />} />
              <Route path="/manager/membership-plans" element={<MembershipManagement />} />
              <Route path="/manager/subscriptions" element={<MembershipManagement key="subscriptions" subscriptions />} />
              <Route path="/manager/cancellations" element={<ManageCancellations />} />
              <Route path="/manager/staff" element={<StaffManagement />} />

              {/* MANAGE WEEKLY CLASSES */}

              <Route
                path="/manager/weekly-classes"
                element={<ManageWeeklyClasses />}
              />

              {/* CREATE WEEKLY CLASS */}

              <Route
                path="/manager/weekly-classes/new"
                element={<CreateWeeklyClass />}
              />

              {/* CREATE DANCE CLASS */}

              <Route
                path="/manager/classes/new"
                element={<CreateDanceClass />}
              />

              {/* MANAGE DANCE CLASSES */}

              <Route path="/manager/classes" element={<ManageClasses />} />

              {/* MANAGE BOOKINGS */}

              <Route
                path="/manager/bookings"
                element={<WeeklyBookings role="MANAGER" />}
              />

              <Route path="/manager/attendance" element={<Attendance />} />

              {/* STUDIO RENTAL MANAGEMENT */}

              <Route path="/manager/rooms" element={<ManageRooms />} />
              <Route
                path="/manager/rental-categories"
                element={<ManageRentalCategories />}
              />

              <Route
                path="/manager/rental-pricing"
                element={<ManageRentalPricing />}
              />

              <Route
                path="/manager/availability"
                element={<ManageAvailability />}
              />

              <Route
                path="/manager/operating-hours"
                element={<ManageOperatingHours />}
              />

              {/* ========================================
                          EVENT MANAGEMENT
             ======================================== */}

              {/* MANAGE EVENTS */}

              <Route path="/manager/events" element={<ManageEvents />} />

              {/* CREATE EVENT */}

              <Route path="/manager/events/new" element={<CreateEvent />} />

              {/* EDIT EVENT */}

              <Route path="/manager/events/:id/edit" element={<EditEvent />} />
            </Route>

            {/* ========================================
                ADMIN ROUTES
            ======================================== */}

            <Route element={<ProtectedRoute roles={["admin"]} />}>
              {/* ADMIN DASHBOARD */}

              <Route path="/admin" element={<StaffWorkspace />} />

              <Route
                path="/admin/bookings"
                element={<WeeklyBookings role="ADMIN" />}
              />

              <Route path="/admin/attendance" element={<Attendance />} />

              {/* ADMIN STAFF MANAGEMENT */}

              <Route path="/admin/cancellations" element={<ManageCancellations />} />
              <Route path="/admin/staff" element={<StaffManagement />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}

// ======================================================
// MAIN APP
// ======================================================

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <CartProvider><AppRoutes /></CartProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
