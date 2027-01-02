import { useEffect, useState } from "react";
import SadhuChatbot from "./SadhuChatbot";
import { getStoredUser, getValidToken } from "../utils/authSession";

function getDisplayName() {
  const user = getStoredUser();
  return user?.username || user?.name || "";
}

export default function SadhuBotLauncher({
  userName = null,
  selectedDate = null,
  onSadhanaUpdated = null,
  onlyAuthenticated = true,
}) {
  const [open, setOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getValidToken()));
  const [storedName, setStoredName] = useState(getDisplayName);

  useEffect(() => {
    const sync = () => {
      setIsAuthenticated(Boolean(getValidToken()));
      setStoredName(getDisplayName());
    };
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

  if (onlyAuthenticated && !isAuthenticated) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close chat with Sadhu" : "Chat with Sadhu"}
        aria-expanded={open}
        className="fixed bottom-20 right-4 z-40 grid h-14 w-14 cursor-pointer place-items-center rounded-full border border-zinc-800/80 bg-[#111111] text-white shadow-[0_14px_34px_rgba(17,17,17,0.28)] transition duration-200 hover:-translate-y-0.5 hover:border-[#f97316]/60 hover:shadow-[0_18px_40px_rgba(249,115,22,0.32)] active:scale-[0.98] lg:bottom-6 lg:right-6"
      >
        <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_4px_12px_rgba(249,115,22,0.38)]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
          >
            <path
              d="M4 11.5C4 7.358 7.582 4 12 4s8 3.358 8 7.5-3.582 7.5-8 7.5c-1.17 0-2.283-.235-3.287-.658L4.7 19.7a.55.55 0 0 1-.698-.69l1.073-3.255A7.18 7.18 0 0 1 4 11.5Z"
              fill="currentColor"
            />
            <circle cx="9" cy="11.5" r="1.15" fill="#111111" />
            <circle cx="12" cy="11.5" r="1.15" fill="#111111" />
            <circle cx="15" cy="11.5" r="1.15" fill="#111111" />
          </svg>
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#111111] bg-emerald-400" />
        </span>
      </button>

      <SadhuChatbot
        open={open}
        onClose={() => setOpen(false)}
        userName={storedName || userName || "Devotee"}
        selectedDate={selectedDate}
        onSadhanaUpdated={onSadhanaUpdated}
      />
    </>
  );
}
