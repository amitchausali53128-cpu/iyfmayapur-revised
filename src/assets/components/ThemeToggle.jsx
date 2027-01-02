import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import {
  applyMetaScheme,
  getEffectiveScheme,
  getStoredScheme,
  subscribeColorScheme,
  toggleColorScheme,
} from "../../lib/theme";

export default function ThemeToggle({ className = "" }) {
  const [scheme, setScheme] = useState(() => getEffectiveScheme());

  useEffect(() => {
    applyMetaScheme(getStoredScheme());
    return subscribeColorScheme(setScheme);
  }, []);

  const isDark = scheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setScheme(toggleColorScheme())}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`theme-toggle inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f59e0b] ${className}`}
    >
      <Sun size={18} aria-hidden="true" className="theme-toggle__sun" />
      <Moon size={18} aria-hidden="true" className="theme-toggle__moon" />
      <span className="sr-only theme-toggle__to-dark">Switch to dark mode</span>
      <span className="sr-only theme-toggle__to-light">Switch to light mode</span>
    </button>
  );
}
