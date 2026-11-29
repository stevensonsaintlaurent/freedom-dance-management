import { useEffect, useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  Home,
  Music2,
  CalendarDays,
  Building2,
  PartyPopper,
  ChevronDown,
  Users,
  Camera,
  Wallet,
  GraduationCap,
  MessageSquare,
} from "lucide-react";

const mainLinks = [
  { label: "Home", to: "/", icon: Home },
  { label: "Classes", to: "/classes", icon: Music2 },
  { label: "Schedule", to: "/schedule", icon: CalendarDays },
  { label: "Events", to: "/events", icon: PartyPopper },
  {
    id: "pricing",
    label: "Pricing",
    to: "/pricing",
    icon: Wallet,
  },
  {
    id: "instructors",
    label: "Instructors",
    to: "/instructors",
    icon: GraduationCap,
  },
];

const moreLinks = [
  {
    label: "Gallery",
    to: "/gallery",
    icon: Camera,
    description: "Explore our dance community",
  },
  {
    label: "Studio Rental",
    to: "/rental",
    icon: Building2,
    description: "Rent our professional dance space",
  },
  {
    label: "Independent Instructors",
    to: "/independent",
    icon: Users,
    description: "Discover more instructors and classes",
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

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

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

  const activeStyle = "bg-amber-500/10 text-amber-400";

  const inactiveStyle = "text-zinc-300 hover:bg-white/5 hover:text-white";

  const focusStyle =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

  const baseStyle = mobileMenu
    ? `flex w-full items-center gap-3 rounded-xl px-4 py-3
       text-sm font-semibold transition-colors ${focusStyle}`
    : `inline-flex shrink-0 items-center gap-1 whitespace-nowrap
       rounded-lg px-3 py-2 text-sm font-medium
       transition-colors ${focusStyle}`;

  const linkStyle = ({ isActive }) =>
    `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`;

  return (
    <nav
      aria-label={mobileMenu ? "Mobile navigation" : "Main navigation"}
      className={
        mobileMenu ? "flex flex-col gap-1" : "hidden items-center gap-1 xl:flex"
      }
    >
      {mainLinks.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={handleNavigate}
          className={linkStyle}
        >
          {mobileMenu && (
            <Icon className="size-5 shrink-0" aria-hidden="true" />
          )}

          {label}
        </NavLink>
      ))}

      {/* MORE MENU */}

      <div
        ref={dropdownRef}
        className={mobileMenu ? "w-full" : "relative shrink-0"}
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
          <span>{moreOpen ? "See Less" : "See More"}</span>

          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${
              moreOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          id={dropdownId}
          hidden={!moreOpen}
          className={
            mobileMenu
              ? "ml-4 mt-2 border-l border-amber-500/20 pl-3"
              : "absolute right-0 top-full z-50 w-72 pt-3"
          }
        >
          <div
            className={
              mobileMenu
                ? "space-y-1"
                : "space-y-1 rounded-2xl border border-amber-500/20 bg-zinc-900 p-2 shadow-2xl"
            }
          >
            {!mobileMenu && (
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Explore Freedom
              </p>
            )}

            {moreLinks.map(({ label, to, icon: Icon, description }) => (
              <NavLink
                key={to}
                to={to}
                onClick={handleNavigate}
                className={({ isActive }) =>
                  `flex items-start gap-3 rounded-xl px-3 py-3
                    transition-colors ${focusStyle}
                    ${isActive ? activeStyle : inactiveStyle}`
                }
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                  <Icon aria-hidden="true" className="size-5 text-amber-400" />
                </span>

                <span>
                  <span className="block text-sm font-semibold">{label}</span>

                  <span className="mt-1 block text-xs leading-relaxed text-zinc-400">
                    {description}
                  </span>
                </span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
