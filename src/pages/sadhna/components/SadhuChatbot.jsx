import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  clearSadhuChatHistory,
  getSadhuChatHistory,
  sendSadhuChatMessage,
} from "../services/sadhanaApi";

const QUICK_PROMPTS = [
  "Woke up at 4:30 am and chanted 16 rounds today",
  "What does Vanipedia say about chanting japa?",
  "Show my average score this week",
  "Share my sadhana report for today",
];

const URL_REGEX = /(https?:\/\/[^\s<>()]+)/g;

function renderTextWithLinks(text) {
  const value = String(text || "");
  const parts = value.split(URL_REGEX);
  return parts.map((part, idx) => {
    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,;!?)]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      return (
        <span key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#ea580c] underline decoration-orange-300 underline-offset-2 hover:text-[#c2410c]"
          >
            {cleanUrl}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function SadhuChatbot({
  open,
  onClose,
  userName,
  selectedDate,
  onSadhanaUpdated,
}) {
  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const titleId = useId();
  const inputId = useId();
  const hintId = useId();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const scrollToLatest = useCallback((instant = false) => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({
      behavior: instant || prefersReduced ? "auto" : "smooth",
      block: "end",
    });
  }, []);

  // Open/close non-modal top-layer panel so the Sadhna page stays interactive simultaneously
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const supportsPopover = typeof dialog.showPopover === "function";

    if (open) {
      if (supportsPopover) {
        if (!dialog.matches(":popover-open")) {
          dialog.showPopover();
        }
      } else if (!dialog.open) {
        dialog.show();
      }
      window.requestAnimationFrame(() => {
        scrollToLatest(true);
        inputRef.current?.focus({ preventScroll: true });
      });
    } else if (supportsPopover) {
      if (dialog.matches(":popover-open")) {
        dialog.hidePopover();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, scrollToLatest]);

  // Load persisted conversation silently in the background the first time Sadhu opens
  useEffect(() => {
    if (!open || hasLoadedHistory) return undefined;

    const token = localStorage.getItem("token");
    if (!token) {
      setAuthRequired(true);
      setHasLoadedHistory(true);
      return undefined;
    }

    let active = true;
    setErrorMsg("");

    getSadhuChatHistory()
      .then((res) => {
        if (!active) return;
        setMessages(Array.isArray(res?.messages) ? res.messages : []);
        setAuthRequired(false);
        setHasLoadedHistory(true);
        window.requestAnimationFrame(() => scrollToLatest(true));
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          setAuthRequired(true);
        } else {
          setErrorMsg(
            err.message || "Unable to load your previous conversation with Sadhu."
          );
        }
        setHasLoadedHistory(true);
      });

    return () => {
      active = false;
    };
  }, [open, hasLoadedHistory, scrollToLatest]);

  const handleClosePanel = () => {
    setConfirmClear(false);
    onClose?.();
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClosePanel();
    }
  };

  const handleSendText = async (rawText) => {
    const trimmed = String(rawText || "").trim();
    if (!trimmed || sending || clearing) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setAuthRequired(true);
      return;
    }

    setErrorMsg("");
    setConfirmClear(false);

    const optimisticUserMsg = {
      role: "user",
      text: trimmed,
      references: [],
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setInput("");
    setSending(true);
    window.requestAnimationFrame(() => scrollToLatest());

    try {
      const res = await sendSadhuChatMessage(trimmed, selectedDate, userName);
      if (Array.isArray(res?.messages)) {
        setMessages(res.messages);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: res?.reply || "",
            references: Array.isArray(res?.references) ? res.references : [],
            mutatedDates: Array.isArray(res?.mutatedDates) ? res.mutatedDates : [],
            timestamp: new Date().toISOString(),
          },
        ]);
      }

      if (res?.reply) {
        setLiveAnnouncement(`Sadhu replied: ${res.reply.slice(0, 140)}`);
      }

      if (res?.didMutateSadhana) {
        window.dispatchEvent(
          new CustomEvent("sadhana-updated", { detail: res.mutatedDates || [] })
        );
        if (onSadhanaUpdated) {
          await onSadhanaUpdated(res.mutatedDates || []);
        }
      }

      window.requestAnimationFrame(() => scrollToLatest());
    } catch (err) {
      if (err.status === 401) {
        setAuthRequired(true);
      }
      setErrorMsg(
        err.message ||
          "Hare Krishna! Sadhu could not reply right now. Please try again."
      );
      setMessages((prev) => prev.filter((item) => item !== optimisticUserMsg));
      setInput(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSendText(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (event.isComposing || event.keyCode === 229) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  };

  const handleClearHistory = async () => {
    if (clearing || sending) return;
    try {
      setClearing(true);
      setErrorMsg("");
      await clearSadhuChatHistory();
      setMessages([]);
      setConfirmClear(false);
      setLiveAnnouncement("Conversation with Sadhu cleared.");
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } catch (err) {
      setErrorMsg(err.message || "Unable to clear conversation right now.");
    } finally {
      setClearing(false);
    }
  };

  const handleCopyReply = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      setErrorMsg("Unable to copy text to clipboard.");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      popover="manual"
      aria-labelledby={titleId}
      onClose={handleClosePanel}
      onKeyDown={handleDialogKeyDown}
      className="sadhu-chat-panel fixed inset-auto bottom-36 right-4 z-50 m-0 h-[calc(100dvh-10rem)] max-h-[44rem] w-[min(100vw-2rem,25rem)] overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white p-0 text-[#111111] shadow-[0_24px_70px_rgba(0,0,0,0.24)] lg:bottom-24 lg:right-6 lg:h-[calc(100dvh-7.5rem)] lg:max-h-[54rem]"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#111111] px-4 py-3.5 text-white sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white shadow-[0_4px_14px_rgba(249,115,22,0.4)]">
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
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#111111] bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 id={titleId} className="truncate text-base font-semibold text-white">
                Sadhu
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                Online
              </span>
            </div>
            {userName && (
              <p className="truncate text-[11px] text-zinc-400">
                Chatting with {userName}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {messages.length > 0 && !authRequired && (
            confirmClear ? (
              <div className="flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-2 py-1">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  disabled={clearing}
                  className="cursor-pointer rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  {clearing ? "Clearing..." : "Clear"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer rounded-full px-2 py-1 text-[11px] font-medium text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                aria-label="Clear Sadhu chat history"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
              >
                <Trash2 size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleClosePanel}
            aria-label="Close Sadhu chat"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:border-[#f97316]/60 hover:text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Screen-reader polite announcer */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Scrollable conversation */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#fafafa] px-4 py-5 sm:px-5">
        {authRequired ? (
          <div className="mx-auto my-8 max-w-md rounded-3xl border border-[#e4e4e7] bg-white p-6 text-center shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-[#f97316]">
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-[#111111]">
              Hare Krishna! Please Sign In First
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">
              Kindly sign in to your Sadhna Portal account so Sadhu can politely
              update your daily Sadhana, share reports, and answer questions.
            </p>
            <Link
              to="/login"
              onClick={handleClosePanel}
              className="m3-shine-btn mt-4 inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold text-white"
            >
              Sign in to Sadhna Portal
            </Link>
          </div>
        ) : (
          <>
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-[#e4e4e7] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#111111] text-[#fb923c]">
                      <BookOpen size={17} aria-hidden="true" />
                    </div>
                    <div className="space-y-2 text-sm leading-relaxed text-[#27272a]">
                      <p className="font-semibold text-[#111111]">
                        Hare Krishna, dear {userName || "Devotee"}! 🙏
                      </p>
                      <p className="text-[13px] text-[#52525b]">
                        Please accept my humble greetings. Tell me your daily
                        Sadhana to log or update it, ask for a shareable report,
                        or ask any spiritual question from{" "}
                        <a
                          href="https://vanipedia.org"
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[#ea580c] underline decoration-orange-300 underline-offset-2"
                        >
                          Vanipedia
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                    Try asking Sadhu
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSendText(prompt)}
                        disabled={sending}
                        className="cursor-pointer rounded-full border border-[#e4e4e7] bg-white px-3.5 py-2 text-left text-xs font-medium text-[#27272a] transition hover:border-[#f97316]/60 hover:bg-orange-50/60 hover:text-[#c2410c] disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const refs = Array.isArray(msg.references) ? msg.references : [];
              const mutatedDates = Array.isArray(msg.mutatedDates) ? msg.mutatedDates : [];

              return (
                <div
                  key={`${idx}-${msg.timestamp || "msg"}`}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] space-y-2 rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.05)] ${
                      isUser
                        ? "rounded-br-md bg-[#111111] text-white"
                        : "rounded-bl-md border border-[#e4e4e7] bg-white text-[#18181b]"
                    }`}
                  >
                    {!isUser && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ea580c]">
                            Sadhu
                          </span>
                          {mutatedDates.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <CheckCircle2 size={11} aria-hidden="true" />
                              Sadhana saved · {mutatedDates.join(", ")}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyReply(msg.text, idx)}
                          aria-label="Copy Sadhu reply"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#111111]"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check size={12} className="text-emerald-600" aria-hidden="true" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap break-words">
                      {isUser ? msg.text : renderTextWithLinks(msg.text)}
                    </div>

                    {!isUser && refs.length > 0 && (
                      <div className="border-t border-[#f4f4f5] pt-2.5">
                        <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                          <BookOpen size={11} className="text-[#f97316]" aria-hidden="true" />
                          Vanipedia References
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {refs.map((ref) => (
                            <a
                              key={ref.url}
                              href={ref.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex max-w-full items-center gap-1 rounded-full border border-orange-200 bg-orange-50/70 px-2.5 py-1 text-[11px] font-medium text-[#c2410c] transition hover:bg-[#f97316] hover:text-white"
                            >
                              <span className="truncate">{ref.title}</span>
                              <ExternalLink size={11} className="shrink-0" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <p className="px-1 text-xs text-[#71717a]">
                Sadhu is replying...
              </p>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Composer */}
      {!authRequired && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="shrink-0 border-t border-[#e4e4e7] bg-white px-4 py-3 sm:px-5"
        >
          <label htmlFor={inputId} className="sr-only">
            Message Sadhu
          </label>
          <p id={hintId} className="sr-only">
            Press Enter to send, Shift plus Enter for a new line.
          </p>

          <div className="flex items-end gap-2.5">
            <textarea
              ref={inputRef}
              id={inputId}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-describedby={hintId}
              placeholder="Share your Sadhana or ask a question..."
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-[#d4d4d8] bg-[#fafafa] px-4 py-2.5 text-sm text-[#111111] outline-none transition placeholder:text-[#71717a] hover:border-[#a1a1aa] focus:border-[#f97316] focus:bg-white focus:ring-4 focus:ring-[#f97316]/15"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message to Sadhu"
              className="m3-shine-btn inline-flex h-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
