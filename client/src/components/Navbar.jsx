import CartButton from "./checkout/CartButton";
import { useEffect, useId, useRef, useState } from "react";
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
// SHARED STYLES
// ==========================================

const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

const goldButton = `
  inline-flex min-h-11 shrink-0 items-center justify-center
  gap-2 whitespace-nowrap rounded-xl bg-amber-400
  px-4 py-2.5 text-sm font-bold text-zinc-950
  transition-colors hover:bg-amber-300 ${focusStyle}
`;

const menuLink = `
  flex min-h-11 w-full items-center gap-3 rounded-lg
  px-3 py-2.5 text-sm font-medium text-zinc-300
  transition-colors hover:bg-white/5 hover:text-white
  ${focusStyle}
`;

const signOutStyle = `
  flex min-h-11 w-full items-center gap-3 rounded-lg
  px-3 py-2.5 text-left text-sm font-medium
  text-red-400 transition-colors hover:bg-red-500/10
  disabled:cursor-not-allowed disabled:opacity-50
  ${focusStyle}
`;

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
      className={`group flex min-w-0 items-center gap-2 rounded-lg ${focusStyle}`}
    >
      {!imageError ? (
        <img
          src="/branding/freedom-icon.png"
          alt=""
          width={48}
          height={48}
          onError={() => setImageError(true)}
          className="size-10 shrink-0 object-contain transition-transform group-hover:scale-105 sm:size-12"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-xl font-black text-amber-400 sm:size-12"
        >
          F
        </span>
      )}

      <div aria-hidden="true" className="min-w-0">
        <span className="block text-sm font-black leading-tight tracking-wider text-amber-400 sm:text-base">
          FREEDOM
        </span>

        <span className="mt-0.5 block text-[8px] font-semibold tracking-[0.18em] text-zinc-300 sm:text-[10px]">
          DANCE STUDIO
        </span>
      </div>
    </Link>
  );
}

// ==========================================
// BOOKING BUTTON
// ==========================================

function BookingButton({ onNavigate, className = "" }) {
  return (
    <Link
      to="/schedule"
      onClick={onNavigate}
      className={`${goldButton} ${className}`}
    >
      <CalendarCheck aria-hidden="true" className="size-4" />
      Book a Class
    </Link>
  );
}

// ==========================================
// GUEST ACTIONS
// ==========================================

function GuestActions({ mobile = false, onNavigate }) {
  return (
    <div
      className={mobile ? "grid grid-cols-2 gap-2" : "flex items-center gap-2"}
    >
      <Link
        to="/login"
        onClick={onNavigate}
        className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white ${focusStyle}`}
      >
        <LogIn aria-hidden="true" className="size-4 shrink-0" />
        Sign In
      </Link>

      {mobile && (
        <Link
          to="/register"
          onClick={onNavigate}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-3 py-2 text-sm font-medium text-amber-400 transition hover:bg-amber-500/10 ${focusStyle}`}
        >
          <UserPlus aria-hidden="true" className="size-4 shrink-0" />
          Register
        </Link>
      )}
    </div>
  );
}

// ==========================================
// ACCOUNT CONTENT
// ==========================================

function AccountContent({
  user,
  userName,
  initials,
  role,
  dashboardLinks,
  signingOut,
  onNavigate,
  onSignOut,
}) {
  return (
    <>
      <div className="flex min-w-0 items-center gap-3 border-b border-zinc-800 px-3 py-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-sm font-bold text-amber-400">
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold text-white">
            {userName}
          </p>

          <p className="mt-1 truncate text-xs text-zinc-400">{user?.email}</p>

          <p className="mt-1 text-xs font-medium text-amber-400">{role}</p>
        </div>
      </div>

      <div className="space-y-1 py-2">
        {dashboardLinks.map(({ id, label, to, icon: Icon }) => (
          <Link key={id} to={to} onClick={onNavigate} className={menuLink}>
            <Icon
              aria-hidden="true"
              className="size-4 shrink-0 text-amber-400"
            />

            <span className="min-w-0 break-words">{label}</span>
          </Link>
        ))}
      </div>

      <div className="border-t border-zinc-800 pt-2">
        <button
          type="button"
          disabled={signingOut}
          onClick={onSignOut}
          className={signOutStyle}
        >
          <LogOut aria-hidden="true" className="size-4 shrink-0" />

          {signingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </>
  );
}

// ==========================================
// MAIN NAVBAR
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

  const accountMenuId = useId();
  const mobileMenuId = useId();

  // ==========================================
  // USER INFORMATION
  // ==========================================

  const role = String(user?.role || "").toUpperCase();

  const isManager = role === "MANAGER" || role === "ADMIN";

  const isInstructor = role === "INSTRUCTOR";

  const userName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.name ||
    "My Account";

  const initials =
    (
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.name ||
      user?.email ||
      "FD"
    )
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "FD";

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
  // MENU MANAGEMENT
  // ==========================================

  const closeMenus = () => {
    setMobileOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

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

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;

      if (accountOpen) {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        mobileButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountOpen, mobileOpen]);

  // Reset menus when switching between desktop
  // and mobile/tablet layouts.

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

  const accountProps = {
    user,
    userName,
    initials,
    role,
    dashboardLinks,
    signingOut,
    onNavigate: closeMenus,
    onSignOut: handleSignOut,
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <header className="sticky top-0 z-50 w-full border-b border-amber-500/15 bg-zinc-950/95 text-white shadow-lg shadow-black/10 backdrop-blur-xl">
      {/* MAIN HEADER */}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 xl:px-8">
        <BrandLogo onNavigate={closeMenus} />

        {/* DESKTOP NAVIGATION */}

        <NavLinks onNavigate={closeMenus} />

        {/* DESKTOP ACTIONS */}

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <BookingButton onNavigate={closeMenus} />

          <CartButton />
          {user && <NotificationBell />}

          {user ? (
            <div ref={accountRef} className="relative">
              <button
                ref={accountButtonRef}
                type="button"
                aria-label="Account menu"
                aria-expanded={accountOpen}
                aria-controls={accountMenuId}
                onClick={() => setAccountOpen((open) => !open)}
                className={`flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-800 p-1.5 transition hover:bg-white/5 ${focusStyle}`}
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-amber-500/15 text-sm font-bold text-amber-400">
                  {initials}
                </span>

                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 text-zinc-400 transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                id={accountMenuId}
                hidden={!accountOpen}
                className="absolute right-0 top-full z-50 w-64 pt-3"
              >
                <div className="max-h-[calc(100dvh-100px)] overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl">
                  <AccountContent {...accountProps} />
                </div>
              </div>
            </div>
          ) : (
            <GuestActions onNavigate={closeMenus} />
          )}
        </div>

        {/* MOBILE AND TABLET ACTIONS */}

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 xl:hidden">
          <BookingButton
            onNavigate={closeMenus}
            className="hidden sm:inline-flex"
          />

          <CartButton />
          {user && <NotificationBell />}

          <button
            ref={mobileButtonRef}
            type="button"
            onClick={() => {
              setAccountOpen(false);
              setMobileOpen((open) => !open);
            }}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-zinc-800 text-white transition hover:border-amber-500/30 hover:bg-amber-500/10 ${focusStyle}`}
          >
            {mobileOpen ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <Menu aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE AND TABLET NAVIGATION */}

      <div
        id={mobileMenuId}
        hidden={!mobileOpen}
        className="max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain border-t border-zinc-800 bg-zinc-950 px-3 py-4 sm:max-h-[calc(100dvh-80px)] sm:px-6 xl:hidden"
      >
        {mobileOpen && (
          <div className="mx-auto max-w-xl space-y-4">
            <NavLinks mobileMenu onNavigate={closeMenus} />

            <div className="border-t border-zinc-800 pt-4">
              <BookingButton onNavigate={closeMenus} className="w-full" />
            </div>

            <div className="border-t border-zinc-800 pt-3">
              {user ? (
                <AccountContent {...accountProps} />
              ) : (
                <GuestActions mobile onNavigate={closeMenus} />
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
