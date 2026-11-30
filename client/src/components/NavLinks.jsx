import { useEffect, useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  Home,
  CalendarDays,
  Building2,
  PartyPopper,
  ChevronDown,
  Users,
  Camera,
  Wallet,
  GraduationCap,
  MessageSquare,
  Ellipsis,
} from "lucide-react";

// PRIMARY NAVIGATION

const mainLinks = [
  {
    label: "Home",
    to: "/",
    icon: Home,
  },
  {
    label: "Events",
    to: "/events",
    icon: PartyPopper,
  },
  {
    label: "Schedule",
    to: "/schedule",
    icon: CalendarDays,
  },
  {
    label: "Studio Rental",
    to: "/rental",
    icon: Building2,
  },
];

// SECONDARY NAVIGATION

const moreLinks = [
  {
    label: "Pricing & Memberships",
    to: "/pricing",
    icon: Wallet,
  },
  {
    label: "Our Instructors",
    to: "/instructors",
    icon: GraduationCap,
  },
  {
    label: "Independent Classes",
    to: "/independent",
    icon: Users,
  },
  {
    label: "Gallery",
    to: "/gallery",
    icon: Camera,
  },
  {
    label: "Testimonials",
    to: "/testimonials",
    icon: MessageSquare,
  },
];

export default function NavLinks({
  mobileMenu = false,
  onNavigate = () => {},
}) {
  const location = useLocation();

  const [moreOpen, setMoreOpen] = useState(false);

  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const dropdownId = useId();

  const isMoreActive = moreLinks.some(
    ({ to }) =>
      location.pathname === to || location.pathname.startsWith(`${to}/`),
  );

  // CLOSE MENU WHEN ROUTE CHANGES

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  // OUTSIDE CLICK AND KEYBOARD SUPPORT

  useEffect(() => {
    if (!moreOpen) return;

    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMoreOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [moreOpen]);

  const handleNavigate = () => {
    setMoreOpen(false);
    onNavigate();
  };

  // SHARED STYLING

  const activeStyle = "bg-amber-500/10 text-amber-400";

  const inactiveStyle = "text-zinc-300 hover:bg-white/5 hover:text-white";

  const focusStyle =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

  const baseStyle = mobileMenu
    ? `flex min-h-12 w-full items-center gap-3
       rounded-xl px-4 py-3 text-sm font-medium
       transition-colors ${focusStyle}`
    : `inline-flex min-h-10 shrink-0 items-center
       justify-center gap-1.5 whitespace-nowrap
       rounded-lg px-3 py-2 text-sm font-medium
       transition-colors ${focusStyle}`;

  const linkStyle = ({ isActive }) =>
    `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`;

  return (
    <nav
      aria-label={mobileMenu ? "Mobile navigation" : "Main navigation"}
      className={
        mobileMenu
          ? "flex min-w-0 w-full flex-col gap-1"
          : "hidden items-center gap-1 xl:flex"
      }
    >
      {/* PRIMARY LINKS */}

      {mainLinks.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={handleNavigate}
          className={linkStyle}
        >
          {mobileMenu && (
            <Icon
              aria-hidden="true"
              className="size-5 shrink-0 text-amber-400"
            />
          )}

          <span>{label}</span>
        </NavLink>
      ))}

      {/* MORE MENU */}

      <div
        ref={dropdownRef}
        className={
          mobileMenu
            ? "mt-1 w-full min-w-0 border-t border-zinc-800 pt-2"
            : "relative shrink-0"
        }
      >
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={moreOpen}
          aria-controls={dropdownId}
          onClick={() => setMoreOpen((open) => !open)}
          className={`${baseStyle}
            ${mobileMenu ? "justify-between" : ""}
            ${moreOpen || isMoreActive ? activeStyle : inactiveStyle}`}
        >
          <span className="flex items-center gap-3">
            {mobileMenu && (
              <Ellipsis
                aria-hidden="true"
                className="size-5 shrink-0 text-amber-400"
              />
            )}
            More
          </span>

          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform duration-200 ${
              moreOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* SECONDARY LINKS */}

        <div
          id={dropdownId}
          hidden={!moreOpen}
          className={
            mobileMenu
              ? "ml-4 mt-2 border-l border-amber-500/20 pl-3"
              : "absolute right-0 top-full z-50 w-64 pt-3"
          }
        >
          <div
            className={
              mobileMenu
                ? "space-y-1"
                : "space-y-1 rounded-xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl"
            }
          >
            {moreLinks.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={handleNavigate}
                className={({ isActive }) =>
                  `flex min-h-11 min-w-0 items-center
                     gap-3 rounded-lg px-3 py-3
                     text-sm font-medium
                     transition-colors ${focusStyle}
                     ${isActive ? activeStyle : inactiveStyle}`
                }
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-amber-400"
                />

                <span className="min-w-0 break-words">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
