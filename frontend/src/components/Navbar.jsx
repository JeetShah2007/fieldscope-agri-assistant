import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/", label: "Diagnose" },
  { to: "/history", label: "History" },
  { to: "/yield", label: "Yield" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function linkClasses(to) {
    const active = location.pathname === to;
    return `transition-colors ${active ? "text-moss-900 font-semibold" : "text-soil-700 hover:text-moss-700"}`;
  }

  return (
    <nav className="border-b border-soil-300/40 bg-parchment/95 backdrop-blur sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="font-display text-xl font-semibold text-moss-900 tracking-tight"
        >
          Field<span className="text-wheat-700">Scope</span>
        </Link>

        {user && (
          <>
            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6 text-sm font-medium">
              {NAV_LINKS.map((l) => (
                <Link key={l.to} to={l.to} className={linkClasses(l.to)}>
                  {l.label}
                </Link>
              ))}
              <span className="text-soil-500">{user.name}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-card border border-soil-300 text-soil-700 hover:bg-soil-300/20 transition-colors"
              >
                Log out
              </button>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-card border border-soil-300/60 text-soil-700"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                {open ? (
                  <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <>
                    <path d="M2 4H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M2 9H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M2 14H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Mobile menu panel */}
      {user && open && (
        <div className="md:hidden border-t border-soil-300/40 bg-parchment px-6 py-4 space-y-3 text-sm font-medium">
          {NAV_LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={`block ${linkClasses(l.to)}`}>
              {l.label}
            </Link>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-soil-300/40">
            <span className="text-soil-500">{user.name}</span>
            <button
              onClick={() => {
                setOpen(false);
                handleLogout();
              }}
              className="px-3 py-1.5 rounded-card border border-soil-300 text-soil-700 hover:bg-soil-300/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}