import { createElement, useEffect, useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { cloudinaryAsset } from "../../lib/cloudinary";
import {
  clearAuthSession,
  getStoredUser,
  getValidToken,
  isAdminSession,
} from "../../pages/sadhna/utils/authSession";
import UsernameEditor from "./UsernameEditor";
import SadhuBotLauncher from "../../pages/sadhna/components/SadhuBotLauncher";

const defaultAvatar = cloudinaryAsset("avatar.png");

const COURSE_ITEMS = [
  { label: "All Courses", to: "/lms", icon: Compass, end: true },
  { label: "Youth Courses", to: "/lms/youth", icon: Sparkles },
  { label: "Vedic Courses", to: "/lms/vedic", icon: BookOpen },
  { label: "My Dashboard", to: "/lms/dashboard", icon: LayoutDashboard },
];

const ADMIN_ITEMS = [
  { label: "Sadhna Admin", to: "/admin/dashboard", icon: BarChart3, end: true },
  { label: "LMS & Courses", to: "/lms/admin", icon: GraduationCap },
  { label: "Site CMS", to: "/admin/cms", icon: FileText },
];

function getInitialUserState() {
  const valid = Boolean(getValidToken());
  if (!valid) {
    return { isAuthenticated: false, isAdmin: false, user: null };
  }
  const stored = getStoredUser();
  return {
    isAuthenticated: true,
    isAdmin: isAdminSession(),
    user: stored
      ? {
          ...stored,
          name: stored.username || stored.name || "Devotee",
        }
      : { name: "Devotee" },
  };
}

export function UnifiedPortalNavLinks({ isAuthenticated, isAdmin, onNavigate }) {
  const renderLink = ({ label, to, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
          isActive
            ? "m3-shine-btn bg-[#f97316] text-white shadow-[0_6px_18px_rgba(249,115,22,0.3)]"
            : "border border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-[#f97316]/50 hover:bg-zinc-900 hover:text-white"
        }`
      }
    >
      {createElement(Icon, { size: 17, className: "shrink-0" })}
      <span className="truncate">{label}</span>
    </NavLink>
  );

  return (
    <nav aria-label="Portal navigation" className="space-y-4">
      <div>
        <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
          Learning • Free
        </p>
        <div className="space-y-1.5">{COURSE_ITEMS.map(renderLink)}</div>
      </div>

      {isAuthenticated && (
        <div>
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Sadhna
          </p>
          <div className="space-y-1.5">
            {renderLink({ label: "Daily Sadhna", to: "/sadhna", icon: CalendarDays })}
          </div>
        </div>
      )}

      {isAuthenticated && isAdmin && (
        <div>
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fb923c]">
            Admin
          </p>
          <div className="space-y-1.5">{ADMIN_ITEMS.map(renderLink)}</div>
        </div>
      )}
    </nav>
  );
}

export default function PortalSidebar({
  title = "IYF Portal",
  subtitle = "Sadhna • Courses • Admin",
  sidebarExtras = null,
  collapseOnDesktop = false,
  showSadhuBot = true,
  selectedDate = null,
  onSadhanaUpdated = null,
  children,
}) {
  const [drawerOpenPath, setDrawerOpenPath] = useState(null);
  const [auth, setAuth] = useState(getInitialUserState);
  const location = useLocation();
  const navigate = useNavigate();

  const drawerOpen = drawerOpenPath === location.pathname;
  const setDrawerOpen = (next) => {
    setDrawerOpenPath(next ? location.pathname : null);
  };

  useEffect(() => {
    const sync = () => setAuth(getInitialUserState());
    window.addEventListener("auth-change", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    sync();
    return () => {
      window.removeEventListener("auth-change", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpenPath(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    clearAuthSession();
    setAuth({ isAuthenticated: false, isAdmin: false, user: null });
    setDrawerOpen(false);
    navigate("/");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto custom-scrollbar">
      <div className="space-y-5">
        {/* Profile Card (matching Sadhna Portal sidebar style) */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3.5">
            {auth.isAuthenticated ? (
              <>
                {auth.isAdmin && !auth.user?.avatar ? (
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f97316]/15 text-[#fb923c] ring-2 ring-[#f97316]">
                    <ShieldCheck size={20} />
                  </div>
                ) : (
                  <img
                    src={auth.user?.avatar || defaultAvatar}
                    alt={auth.user?.name || "Devotee"}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#f97316]"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fb923c]">
                    {auth.isAdmin ? "Admin • Hare Krishna" : "Hare Krishna"}
                  </p>
                  <UsernameEditor
                    value={auth.user?.name || "Devotee"}
                    onSaved={(nextName) =>
                      setAuth((prev) => ({
                        ...prev,
                        user: prev.user
                          ? { ...prev.user, name: nextName, username: nextName }
                          : { name: nextName, username: nextName },
                      }))
                    }
                    theme="dark"
                    textClassName="text-base font-semibold text-white"
                  />
                </div>
              </>
            ) : (
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fb923c]">
                  {title}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  Sign in once for Sadhna &amp; Courses
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close portal menu"
            className={`mt-2 grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-[#f97316]/60 hover:text-white ${
              collapseOnDesktop ? "grid" : "grid lg:hidden"
            }`}
          >
            <X size={16} />
          </button>
        </div>

      {/* Optional portal-specific controls (unused in persistent unified shell) */}
        {sidebarExtras}

        {/* Unified Navigation */}
        <UnifiedPortalNavLinks
          isAuthenticated={auth.isAuthenticated}
          isAdmin={auth.isAdmin}
          onNavigate={() => setDrawerOpen(false)}
        />
      </div>

      {/* Footer Auth Action */}
      <div className="mt-6 border-t border-zinc-800 pt-4">
        {auth.isAuthenticated ? (
          <button
            type="button"
            onClick={handleLogout}
            className="m3-dark-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-red-400/60"
          >
            <LogOut size={16} className="text-[#fb923c]" />
            Sign out
          </button>
        ) : (
          <Link
            to="/login"
            state={{ from: location.pathname }}
            onClick={() => setDrawerOpen(false)}
            className="m3-shine-btn flex w-full items-center justify-center gap-2 rounded-full bg-[#f97316] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea580c]"
          >
            <LogIn size={16} />
            Sign in
          </Link>
        )}
        <p className="mt-4 text-center text-xs font-medium tracking-wide text-zinc-400">
          {subtitle}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col bg-[#fafafa] lg:flex-row">
      {/* Desktop Sticky Unified Dark Sidebar */}
      {!collapseOnDesktop && (
        <aside className="hidden lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-zinc-800 lg:bg-[#111111] lg:p-5 lg:text-white">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile / Player Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${collapseOnDesktop ? "" : "lg:hidden"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Portal navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-76 max-w-[84vw] flex-col border-r border-zinc-800 bg-[#111111] p-5 text-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {/* Persistent Floating Menu Button — pinned bottom-left on mobile (and collapsed player view) */}
      <div
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 ${
          collapseOnDesktop ? "block" : "block lg:hidden"
        }`}
      >
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open portal menu"
          aria-expanded={drawerOpen}
          className="m3-dark-btn inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-zinc-700/80 px-4 py-3 text-[13px] font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.3)] sm:px-5 sm:text-sm"
        >
          <Menu size={17} className="text-[#fb923c]" />
          <span>Menu</span>
        </button>
      </div>

      {/* Sadhu AI Bot available for both Students and Admins */}
      {showSadhuBot && (
        <SadhuBotLauncher
          userName={auth.user?.username || auth.user?.name || null}
          selectedDate={selectedDate}
          onSadhanaUpdated={onSadhanaUpdated}
        />
      )}
    </div>
  );
}
