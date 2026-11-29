import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  UserRound,
  ChevronDown,
  LogIn,
  UserPlus,
  Music2,
  Users,
  CalendarDays,
  ClipboardList,
} from "lucide-react";

import NavLinks from "./NavLinks";
import NotificationBell from "./notifications/NotificationBell";
import { useAuth } from "../auth/AuthContext";

// ==========================================
// BRAND LOGO
// ==========================================

function BrandLogo({ onNavigate }) {
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      to="/"
      onClick={onNavigate}
      aria-label="Freedom Dance Studio — Home"
      className="group flex shrink-0 items-center gap-2.5"
    >
      {!imageError ? (
        <img
          src="/branding/freedom-icon.png"
          alt="Freedom Dance Studio"
          width={56}
          height={56}
          onError={() => setImageError(true)}
          className="
            size-12 shrink-0 object-contain
            transition-transform duration-300
            group-hover:scale-105 sm:size-14
          "
        />
      ) : (
        <div
          aria-hidden="true"
          className="
            flex size-12 shrink-0 items-center
            justify-center rounded-xl
            border border-amber-500/30
            bg-amber-500/10 text-2xl
            font-black text-amber-400
          "
        >
          F
        </div>
      )}

      <div aria-hidden="true" className="flex flex-col">
        <span
          className="
            text-sm font-black leading-tight
            tracking-wider text-amber-400
            sm:text-lg
          "
        >
          FREEDOM
        </span>

        <span
          className="
            mt-1 text-[8px] font-semibold
            tracking-[0.25em] text-zinc-300
            sm:text-[10px]
          "
        >
          DANCE STUDIO
        </span>
      </div>
    </Link>
  );
}

// ==========================================
// NAVBAR
// ==========================================

export default function Navbar() {
  const { user, signOut } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const mobileButtonRef = useRef(null);
  const signingOutRef = useRef(false);

  // ==========================================
  // USER ROLES
  // ==========================================

  const role = String(user?.role || "").toUpperCase();

  const isManager = role === "MANAGER" || role === "ADMIN";

  const isInstructor = role === "INSTRUCTOR";

  const userName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.name ||
    "My Account";

  // ==========================================
  // CLOSE MENUS ON NAVIGATION
  // ==========================================

  const closeMenus = () => {
    setMobileOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // ==========================================
  // ACCOUNT OUTSIDE CLICK
  // ==========================================

  useEffect(() => {
    if (!accountOpen) return;

    const handleOutsideClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [accountOpen]);

  // ==========================================
  // KEYBOARD ACCESSIBILITY
  // ==========================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;

      if (accountOpen) {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }

      if (mobileOpen) {
        setMobileOpen(false);
        mobileButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountOpen, mobileOpen]);

  // ==========================================
  // RESPONSIVE MENU RESET
  // ==========================================

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");

    const handleResize = () => {
      setMobileOpen(false);
      setAccountOpen(false);
    };

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, []);

  // ==========================================
  // SIGN OUT
  // ==========================================

  const handleSignOut = async () => {
    if (signingOutRef.current) return;

    signingOutRef.current = true;
    setSigningOut(true);

    try {
      await signOut();

      closeMenus();

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Sign out failed:", error);

      alert("Unable to sign out. Please try again.");
    } finally {
      signingOutRef.current = false;
      setSigningOut(false);
    }
  };

  // ==========================================
  // USER INITIALS
  // ==========================================

  const getInitials = () => {
    if (!user) return "FD";

    const name =
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.name ||
      user.email ||
      "FD";

    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // ==========================================
  // DASHBOARD LINKS
  // ==========================================

  const dashboardLinks = [
    {
      id: "dashboard",
      label: "My Dashboard",
      to: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "profile",
      label: "My Profile",
      to: "/profile",
      icon: UserRound,
    },
  ];

  if (isManager) {
    dashboardLinks.push(
      {
        id: "staff",
        label: "Staff Management",
        to: role === "ADMIN" ? "/admin/staff" : "/manager/staff",
        icon: Users,
      },
      {
        id: "weekly-classes",
        label: "Weekly Classes",
        to: "/manager/weekly-classes",
        icon: CalendarDays,
      },
      {
        id: "bookings",
        label: "Bookings",
        to: role === "ADMIN" ? "/admin/bookings" : "/manager/bookings",
        icon: ClipboardList,
      },
    );
  }

  if (isInstructor) {
    dashboardLinks.push({
      id: "my-classes",
      label: "My Classes",
      to: "/instructor/classes",
      icon: Music2,
    });
  }

  // ==========================================
  // SHARED STYLES
  // ==========================================

  const goldButton = `
    inline-flex shrink-0 items-center justify-center gap-2
    whitespace-nowrap rounded-xl bg-amber-400
    px-4 py-2.5 text-sm font-bold text-zinc-950
    transition-colors hover:bg-amber-300
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-amber-400
  `;

  const menuLink = `
    flex w-full items-center gap-3 rounded-lg
    px-3 py-2.5 text-sm font-medium text-zinc-300
    transition-colors hover:bg-white/5 hover:text-white
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-amber-400
  `;

  const signOutStyle = `
    flex w-full items-center gap-3 rounded-lg
    px-3 py-2.5 text-left text-sm font-medium
    text-red-400 transition-colors hover:bg-red-500/10
    disabled:cursor-not-allowed disabled:opacity-50
  `;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <header
      className="
        sticky top-0 z-50 w-full
        border-b border-amber-500/15
        bg-zinc-950/95 text-white
        shadow-lg shadow-black/10 backdrop-blur-xl
      "
    >
      <div
        className="
          mx-auto flex h-20 max-w-7xl
          items-center justify-between
          gap-3 px-4 sm:px-6 xl:px-8
        "
      >
        {/* BRAND LOGO */}

        <BrandLogo onNavigate={closeMenus} />

        {/* DESKTOP NAVIGATION */}

        <NavLinks />

        {/* DESKTOP ACTIONS */}

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <Link to="/schedule" className={goldButton}>
            <CalendarCheck className="size-4" />
            Book a Class
          </Link>

          {user && <NotificationBell />}

          {user ? (
            <div ref={accountRef} className="relative">
              <button
                ref={accountButtonRef}
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-label="Account menu"
                aria-expanded={accountOpen}
                aria-controls="desktop-account-menu"
                className="
                  flex items-center gap-2 rounded-full
                  border border-white/10 px-2 py-1
                  transition-colors hover:bg-white/10
                "
              >
                <span
                  className="
                    flex size-9 items-center justify-center
                    rounded-full bg-amber-500/15
                    text-sm font-bold text-amber-400
                  "
                >
                  {getInitials()}
                </span>

                <ChevronDown
                  className={`size-4 text-zinc-400 transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* ACCOUNT DROPDOWN */}

              <div
                id="desktop-account-menu"
                hidden={!accountOpen}
                className="absolute right-0 top-full z-50 w-64 pt-3"
              >
                <div
                  className="
                    rounded-2xl border border-amber-500/20
                    bg-zinc-900 p-2 shadow-2xl
                  "
                >
                  <div className="border-b border-white/10 px-3 py-3">
                    <p className="text-sm font-semibold text-white">
                      {userName}
                    </p>

                    <p className="mt-1 truncate text-xs text-zinc-400">
                      {user.email}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-amber-400">
                      {role}
                    </p>
                  </div>

                  <div className="space-y-1 py-2">
                    {dashboardLinks.map(({ id, label, to, icon: Icon }) => (
                      <Link
                        key={id}
                        to={to}
                        onClick={closeMenus}
                        className={menuLink}
                      >
                        <Icon className="size-4 shrink-0 text-amber-400" />
                        {label}
                      </Link>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-2">
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className={signOutStyle}
                    >
                      <LogOut className="size-4" />

                      {signingOut ? "Signing out..." : "Sign Out"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="
                  inline-flex items-center gap-1.5
                  whitespace-nowrap rounded-lg px-2 py-2
                  text-sm font-medium text-zinc-300
                  transition-colors hover:bg-white/5
                  hover:text-white
                "
              >
                <LogIn className="size-4" />
                Sign In
              </Link>

              <Link
                to="/register"
                className="
                  inline-flex items-center gap-1.5
                  whitespace-nowrap rounded-lg
                  border border-amber-500/30 px-3 py-2
                  text-sm font-medium text-amber-400
                  transition-colors hover:bg-amber-500/10
                "
              >
                <UserPlus className="size-4" />
                Register
              </Link>
            </>
          )}
        </div>

        {/* MOBILE AND TABLET ACTIONS */}

        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <Link
            to="/schedule"
            onClick={closeMenus}
            className={`${goldButton} hidden sm:inline-flex`}
          >
            <CalendarCheck className="size-4" />
            Book a Class
          </Link>

          {user && <NotificationBell />}

          <button
            ref={mobileButtonRef}
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="
              inline-flex size-10 items-center
              justify-center rounded-xl
              border border-white/10
              text-white transition-colors
              hover:border-amber-500/30
              hover:bg-amber-500/10
            "
          >
            {mobileOpen ? (
              <X className="size-6" />
            ) : (
              <Menu className="size-6" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}

      <div
        id="mobile-navigation"
        hidden={!mobileOpen}
        className="
          max-h-[calc(100dvh-80px)]
          overflow-y-auto border-t border-white/10
          bg-zinc-950 px-4 py-5 xl:hidden
        "
      >
        {mobileOpen && (
          <div className="mx-auto max-w-xl space-y-4">
            <NavLinks mobileMenu onNavigate={closeMenus} />

            {/* MOBILE BOOKING BUTTON */}

            <div className="border-t border-white/10 pt-4">
              <Link
                to="/schedule"
                onClick={closeMenus}
                className={`${goldButton} w-full`}
              >
                <CalendarCheck className="size-4" />
                Book a Class
              </Link>
            </div>

            {/* MOBILE ACCOUNT */}

            {user ? (
              <div className="space-y-1 border-t border-white/10 pt-4">
                <div className="flex items-center gap-3 px-3 pb-4">
                  <span
                    className="
                      flex size-11 shrink-0 items-center
                      justify-center rounded-full
                      bg-amber-500/15 font-bold text-amber-400
                    "
                  >
                    {getInitials()}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {userName}
                    </p>

                    <p className="mt-1 truncate text-xs text-zinc-400">
                      {user.email}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-amber-400">
                      {role}
                    </p>
                  </div>
                </div>

                {dashboardLinks.map(({ id, label, to, icon: Icon }) => (
                  <Link
                    key={id}
                    to={to}
                    onClick={closeMenus}
                    className={menuLink}
                  >
                    <Icon className="size-4 shrink-0 text-amber-400" />
                    {label}
                  </Link>
                ))}

                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className={signOutStyle}
                >
                  <LogOut className="size-4" />

                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="
                    flex items-center justify-center gap-2
                    rounded-xl border border-white/10
                    px-3 py-3 text-sm font-medium
                    text-white transition-colors
                    hover:bg-white/5
                  "
                >
                  <LogIn className="size-4" />
                  Sign In
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="
                    flex items-center justify-center gap-2
                    rounded-xl border border-amber-500/30
                    px-3 py-3 text-sm font-medium
                    text-amber-400 transition-colors
                    hover:bg-amber-500/10
                  "
                >
                  <UserPlus className="size-4" />
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
