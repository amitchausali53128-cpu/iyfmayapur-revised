import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const DESKTOP_MEDIA = "(min-width: 1024px)";
const CLOSE_FAILSAFE_MS = 450;

export default function SidebarDrawer({
  id = "sidebar-drawer",
  open,
  onClose,
  triggerRef,
  mainRef,
  ariaLabel = "Sidebar menu",
  className = "",
  closeButtonClassName = "",
  children,
}) {
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);
  const isActiveRef = useRef(false);
  const hasEnteredRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const closeTimerRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return undefined;

    const mediaQuery = window.matchMedia(DESKTOP_MEDIA);

    const clearCloseTimer = () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };

    const setBodyLocked = (locked) => {
      document.body.style.overflow = locked ? "hidden" : "";
    };

    const setMainInert = (inert) => {
      if (mainRef?.current) {
        mainRef.current.inert = inert;
      }
    };

    const finalizeClose = ({ notify = false } = {}) => {
      clearCloseTimer();
      if (!isActiveRef.current) return;

      isActiveRef.current = false;
      hasEnteredRef.current = false;
      drawer.removeAttribute("data-open");
      drawer.removeAttribute("aria-modal");
      drawer.style.removeProperty("--drawer-backdrop");
      setMainInert(false);
      setBodyLocked(false);

      const shouldRestore = restoreFocusRef.current;
      restoreFocusRef.current = false;
      if (shouldRestore && !mediaQuery.matches) {
        triggerRef?.current?.focus();
      }

      if (notify) {
        onCloseRef.current?.();
      }
    };

    const syncDesktopRole = () => {
      if (mediaQuery.matches) {
        drawer.removeAttribute("role");
        finalizeClose({ notify: true });
      } else {
        drawer.setAttribute("role", "dialog");
      }
    };

    syncDesktopRole();
    mediaQuery.addEventListener("change", syncDesktopRole);

    const visibleThreshold = 1 / Math.max(window.innerWidth, 1);
    const observer = new IntersectionObserver(
      (entries) => {
        if (mediaQuery.matches || !isActiveRef.current) return;
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio >= visibleThreshold) {
          hasEnteredRef.current = true;
          return;
        }
        if (hasEnteredRef.current && entry.intersectionRatio < visibleThreshold) {
          finalizeClose({ notify: true });
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] },
    );
    observer.observe(sheet);

    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline: scroll()");

    const handleScroll = () => {
      if (supportsScrollTimeline || mediaQuery.matches || !isActiveRef.current) return;
      const width = sheet.offsetWidth;
      if (!width) return;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    };

    if (!supportsScrollTimeline) {
      scroller.addEventListener("scroll", handleScroll, { passive: true });
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isActiveRef.current && !mediaQuery.matches) {
        restoreFocusRef.current = true;
        onCloseRef.current?.();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearCloseTimer();
      mediaQuery.removeEventListener("change", syncDesktopRole);
      observer.disconnect();
      if (!supportsScrollTimeline) {
        scroller.removeEventListener("scroll", handleScroll);
      }
      document.removeEventListener("keydown", handleKeyDown);
      setMainInert(false);
      setBodyLocked(false);
    };
  }, [mainRef, triggerRef]);

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return undefined;

    const isDesktop = window.matchMedia(DESKTOP_MEDIA).matches;
    if (isDesktop) return undefined;

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    if (open) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      isActiveRef.current = true;
      hasEnteredRef.current = false;
      restoreFocusRef.current = false;
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("data-open", "true");
      if (mainRef?.current) mainRef.current.inert = true;
      document.body.style.overflow = "hidden";

      const openScroll = () => {
        if (cancelled) return;
        scroller.scrollTo({ left: 0, behavior: "auto" });
        closeBtnRef.current?.focus({ preventScroll: true });
      };

      const supportsInitialTarget =
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("scroll-initial-target", "nearest");

      if (supportsInitialTarget && scroller.scrollLeft > 2) {
        openScroll();
      } else {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(openScroll);
        });
      }
    } else if (isActiveRef.current) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        if (!isActiveRef.current) return;
        isActiveRef.current = false;
        hasEnteredRef.current = false;
        drawer.removeAttribute("data-open");
        drawer.removeAttribute("aria-modal");
        drawer.style.removeProperty("--drawer-backdrop");
        if (mainRef?.current) mainRef.current.inert = false;
        document.body.style.overflow = "";
        if (restoreFocusRef.current) {
          restoreFocusRef.current = false;
          triggerRef?.current?.focus();
        }
      }, CLOSE_FAILSAFE_MS);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [open, mainRef, triggerRef]);

  const handleLightDismiss = (event) => {
    if (!isActiveRef.current) return;
    if (sheetRef.current && !sheetRef.current.contains(event.target)) {
      restoreFocusRef.current = true;
      onClose?.();
    }
  };

  const handleCloseClick = () => {
    restoreFocusRef.current = true;
    onClose?.();
  };

  return (
    <div
      ref={drawerRef}
      id={id}
      className="sidebar-drawer"
      aria-label={ariaLabel}
    >
      <div className="sidebar-drawer__backdrop" aria-hidden="true" />
      <div
        ref={scrollerRef}
        className="sidebar-drawer__scroller"
        onClick={handleLightDismiss}
      >
        <aside
          ref={sheetRef}
          className={`sidebar-drawer__sheet ${className}`}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseClick}
            aria-label={`Close ${ariaLabel.toLowerCase()}`}
            className={`sidebar-drawer__close ${closeButtonClassName}`}
          >
            <X size={20} />
          </button>
          {children}
        </aside>
      </div>
    </div>
  );
}
