import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { cloudinaryAsset } from "../../lib/cloudinary";
import ClockPicker from "./components/ClockPicker";
import SadhuChatbot from "./components/SadhuChatbot";
import SidebarDrawer from "../../assets/components/SidebarDrawer";
import { getValidToken } from "./utils/authSession";

import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flower2,
  Headphones,
  Moon,
  NotebookPen,
  Send,
  Sunrise,
  Users,
  Waves,
  Share2,
  X,
  LoaderCircle,
  Menu,
  MessageCircle,
  ExternalLink,
  Unlink,
  Plus,
  Trash2,
} from "lucide-react";

import {
  createSadhana,
  getMarksGraph,
  getMarksSummary,
  getSadhanaByDate,
  updateSadhana,
  getAllAdmins,
  connectToAdmin,
  getMyConnectedAdmins,
  getTelegramLink,
  linkTelegramUsername,
  generateTelegramLinkToken,
  unlinkTelegram,
} from "./services/sadhanaApi";

const defaultAvatar = cloudinaryAsset("avatar.png");
/* ------------------------------------------------------------------ */
/* Shared tailwind strings (constants, not CSS classes)                */
/* ------------------------------------------------------------------ */
const serif = "font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif] tracking-[-0.02em]";
const fieldBase =
  "w-full rounded-xl border border-[#d4d4d8] bg-[#fafafa] text-sm text-[#111111] outline-none transition placeholder:text-[#71717a] hover:border-[#a1a1aa] focus:border-[#f97316] focus:bg-white focus:ring-4 focus:ring-[#f97316]/15";
const goldButton =
  "m3-shine-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide text-white disabled:cursor-wait disabled:opacity-60";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getStoredUserName = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("user"));
    return parsed?.name || "User";
  } catch {
    return "User";
  }
};

const getStoredUserAvatar = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("user"));
    return parsed?.avatar || defaultAvatar;
  } catch {
    return defaultAvatar;
  }
};

function createActivityArray(name, duration) {
  if (!name && (!duration || Number(duration) === 0)) return [];
  return [{ activityName: name || "", durationMinutes: Number(duration) || 0 }];
}

function normalizeRoundDurations(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => {
      if (typeof entry === "number" || typeof entry === "string") {
        const totalSec = Math.max(0, Math.round((Number(entry) || 0) * 60));
        return { minutes: Math.floor(totalSec / 60), seconds: totalSec % 60 };
      }
      if (!entry || typeof entry !== "object") {
        return { minutes: 0, seconds: 0 };
      }
      const rawMins = Math.max(0, Math.trunc(Number(entry.minutes) || 0));
      const rawSecs = Math.max(0, Math.trunc(Number(entry.seconds) || 0));
      const totalSec = rawMins * 60 + rawSecs;
      return { minutes: Math.floor(totalSec / 60), seconds: totalSec % 60 };
    })
    .filter((entry) => entry.minutes > 0 || entry.seconds > 0);
}

function formatDurationMS(totalSeconds) {
  const secs = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  if (mins > 0 && remSecs > 0) return `${mins}m ${remSecs}s`;
  if (mins > 0) return `${mins}m`;
  return `${remSecs}s`;
}

function formatDurationColon(totalSeconds) {
  const secs = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(secs / 60);
  const remSecs = String(secs % 60).padStart(2, "0");
  return `${mins}:${remSecs}`;
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Sadhna() {
  const navigate = useNavigate();
  const [hasValidSession, setHasValidSession] = useState(() => Boolean(getValidToken()));
  const today = getToday();
  const [selectedDate, setSelectedDate] = useState(today);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const mainRef = useRef(null);

  const [sadhana, setSadhana] = useState(null);
  const [username, setUsername] = useState(getStoredUserName);
  const [graphData, setGraphData] = useState([]);
  const [summary, setSummary] = useState({
    totalDays: 0,
    totalMarks: 0,
    averageMarks: 0,
    highestMarks: 0,
    lowestMarks: 0,
  });

  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const verifySession = () => {
      const valid = Boolean(getValidToken());
      setHasValidSession(valid);
      if (!valid) {
        navigate("/login", { replace: true });
      }
    };

    verifySession();
    window.addEventListener("auth-change", verifySession);
    window.addEventListener("storage", verifySession);
    window.addEventListener("focus", verifySession);
    return () => {
      window.removeEventListener("auth-change", verifySession);
      window.removeEventListener("storage", verifySession);
      window.removeEventListener("focus", verifySession);
    };
  }, [navigate]);

  useEffect(() => {
    if (!hasValidSession) return;
    loadReportData();
  }, [hasValidSession]);

  const loadReportData = async ({ skipLoader = false } = {}) => {
    try {
      const [graphResponse, summaryResponse] = await Promise.all([
        getMarksGraph({ skipLoader }),
        getMarksSummary({ skipLoader }),
      ]);
      setGraphData(graphResponse);
      setSummary(summaryResponse);
      setUsername(getStoredUserName());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!hasValidSession) return;
    loadSadhanaForDate(selectedDate, {
      silent: hasLoadedOnce,
      skipLoader: hasLoadedOnce,
    });
  }, [selectedDate, hasValidSession]);

  const loadSadhanaForDate = async (
    date,
    { silent = false, skipLoader = false } = {}
  ) => {
    try {
      if (!silent) {
        setLoading(true);
        setError("");
        setMessage("");
      }
      const response = await getSadhanaByDate(date, {
        skipLoader: silent || skipLoader,
      });
      setSadhana(response);
    } catch {
      // 404 means nothing submitted for this date yet
      setSadhana(null);
    } finally {
      setHasLoadedOnce(true);
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setMessage("");
      setError("");

      const payload = {
        date: selectedDate,
        sleepWake: {
          wakeUpTime: formData.wakeUpTime,
          sleepTime: formData.sleepTime,
        },
        morningProgram: {
          chantStartTime: formData.chantStartTime,
          chantEndTime: formData.chantEndTime,
          attendance: formData.morningProgramAttendance,
          durationMinutes: Number(formData.morningProgramDuration) || 0,
        },
        chantingRounds: Number(formData.rounds) || 0,
        roundDurations: normalizeRoundDurations(formData.roundDurations),
        activities: {
          hearing: createActivityArray(formData.hearing, formData.hearingDuration),
          reading: createActivityArray(formData.reading, formData.readingDuration),
          preaching: createActivityArray(formData.preaching, formData.preachingDuration),
          devotionalServices: createActivityArray(formData.services, formData.servicesDuration),
        },
        miscellaneous: {
          restDurationMinutes: Number(formData.rest) || 0,
          specialEvents: createActivityArray(formData.event, formData.eventDuration),
          otherActivities: createActivityArray(formData.other, formData.otherDuration),
        },
        reflectionNotes: formData.notes,
      };

      let response;
      if (sadhana) response = await updateSadhana(selectedDate, payload);
      else response = await createSadhana(payload);

      setSadhana(response.sadhana);
      setMessage(
        sadhana
          ? `Sadhana for ${formatDate(selectedDate)} updated successfully.`
          : `Sadhana for ${formatDate(selectedDate)} submitted successfully.`
      );

      await loadReportData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------------------- connectToAdmin --------------------------- */
  const [showConnectModal, setShowConnectModal] = useState(false);

  /* ---------------------------- Sadhu Chatbot ---------------------------- */
  const [showSadhuChat, setShowSadhuChat] = useState(false);

  const handleSadhuSadhanaUpdated = useCallback(
    async (mutatedDates = []) => {
      const singleMutatedDate =
        Array.isArray(mutatedDates) &&
        mutatedDates.length === 1 &&
        /^\d{4}-\d{2}-\d{2}$/.test(mutatedDates[0])
          ? mutatedDates[0]
          : null;

      await loadReportData({ skipLoader: true });
      if (singleMutatedDate && singleMutatedDate !== selectedDate) {
        setSelectedDate(singleMutatedDate);
      } else {
        await loadSadhanaForDate(selectedDate, {
          silent: true,
          skipLoader: true,
        });
      }
      setMessage(
        singleMutatedDate
          ? `Sadhu updated your Sadhana for ${formatDate(singleMutatedDate)}.`
          : "Sadhu updated your Sadhana record."
      );
    },
    [selectedDate]
  );

  /* ---------------------------- linkTelegram ---------------------------- */
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramLinked, setTelegramLinked] = useState(false);
  const [telegramDisplay, setTelegramDisplay] = useState(null);
  const [telegramBotUsername, setTelegramBotUsername] = useState(
    (import.meta.env.VITE_TELEGRAM_BOT_USERNAME || "").replace(/^@/, "")
  );

  const handleTelegramUpdated = useCallback((isLinked, nextDisplay, nextBot) => {
    setTelegramLinked(Boolean(isLinked));
    setTelegramDisplay(nextDisplay || null);
    if (nextBot) setTelegramBotUsername(String(nextBot).replace(/^@/, ""));
  }, []);

  useEffect(() => {
    if (!hasValidSession) return undefined;
    let active = true;
    getTelegramLink()
      .then((res) => {
        if (!active) return;
        setTelegramLinked(Boolean(res.linked));
        setTelegramDisplay(res.displayUsername || null);
        if (res.botUsername) {
          setTelegramBotUsername(res.botUsername);
        }
      })
      .catch(() => {
        // Ignore if user isn't logged in or backend hasn't synced yet
      });
    return () => {
      active = false;
    };
  }, [hasValidSession]);
  
  /* ---------------------------- sharing --------------------------- */
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareStartDate, setShareStartDate] = useState(today);
  const [shareEndDate, setShareEndDate] = useState(today);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const handleShareSadhana = async () => {
    try {
      setShareLoading(true);
      setShareMessage("");

      const start = new Date(shareStartDate);
      const end = new Date(shareEndDate);

      if (start > end) {
        setError("Start date cannot be after end date.");
        setShareLoading(false);
        return;
      }

      const currentDate = new Date(start);
      const dateList = [];
      while (currentDate <= end) {
        dateList.push(currentDate.toISOString().split("T")[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const results = await Promise.all(
        dateList.map(async (date) => {
          try {
            return { date, data: await getSadhanaByDate(date) };
          } catch {
            return { date, data: null };
          }
        })
      );

      let reportText = `🦚 *Sadhana Report (${formatDate(shareStartDate)} to ${formatDate(shareEndDate)})* 🦚\nName : *${username}*\n\n`;

      results.forEach(({ date, data }) => {
        reportText += `📅 *Date: ${formatDate(date)}*\n`;
        if (!data) {
          reportText += `_No sadhana submitted for this date._\n\n`;
          return;
        }

        const sleep = data.sleepWake || {};
        const mp = data.morningProgram || {};
        const acts = data.activities || {};
        const marks = data.marks || {};

        reportText += `⏰ Sleep: Wake ${sleep.wakeUpTime || "—"} | Sleep ${sleep.sleepTime || "—"}\n`;
        reportText += `📿 Chanting: ${data.chantingRounds || 0} rounds (${mp.chantStartTime || "—"} - ${mp.chantEndTime || "—"})\n`;
        const roundTimes = normalizeRoundDurations(data.roundDurations);
        if (roundTimes.length > 0) {
          const totalSeconds = roundTimes.reduce(
            (sum, r) => sum + r.minutes * 60 + r.seconds,
            0
          );
          const avgSeconds = Math.round(totalSeconds / roundTimes.length);
          const perRoundLines = roundTimes
            .map((r, idx) => `R${idx + 1} - ${formatDurationColon(r.minutes * 60 + r.seconds)},`)
            .join("\n");
          reportText += `⏱️ Round Times:\n${perRoundLines}\nTotal: ${formatDurationMS(totalSeconds)} | Avg: ${formatDurationMS(avgSeconds)}\n`;
        }
        reportText += `🌅 Morning Program: ${mp.durationMinutes || 0} mins (Attended: ${mp.attendance ? "Yes" : "No"})\n`;

        if (acts.hearing?.length && acts.hearing[0].activityName) {
          reportText += `🎧 Hearing: ${acts.hearing[0].activityName} (${acts.hearing[0].durationMinutes}m)\n`;
        }
        if (acts.reading?.length && acts.reading[0].activityName) {
          reportText += `📖 Reading: ${acts.reading[0].activityName} (${acts.reading[0].durationMinutes}m)\n`;
        }
        if (acts.preaching?.length && acts.preaching[0].activityName) {
          reportText += `👥 Preaching: ${acts.preaching[0].activityName} (${acts.preaching[0].durationMinutes}m)\n`;
        }
        if (acts.devotionalServices?.length && acts.devotionalServices[0].activityName) {
          reportText += `🌸 Service: ${acts.devotionalServices[0].activityName} (${acts.devotionalServices[0].durationMinutes}m)\n`;
        }
        if (marks.obtained !== undefined) {
          reportText += `🏆 Score: ${marks.obtained}/${marks.maximum}\n`;
        }
        if (data.reflectionNotes) {
          reportText += `📝 Notes: ${data.reflectionNotes}\n`;
        }
        reportText += `-----------------------------------\n\n`;
      });

      await navigator.clipboard.writeText(reportText);
      setShareMessage("Report copied to clipboard successfully!");

      setTimeout(() => {
        setShowShareModal(false);
        setShareMessage("");
      }, 2000);
    } catch {
      setError("Failed to generate share report.");
    } finally {
      setShareLoading(false);
    }
  };

  /* ------------------------- initial form data -------------------- */
  const initialData = useMemo(() => {
    if (!sadhana) {
      return {
        wakeUpTime: "04:30",
        sleepTime: "22:00",
        chantStartTime: "05:00",
        chantEndTime: "06:00",
        morningProgramAttendance: false,
        morningProgramDuration: 60,
        rounds: 0,
        roundDurations: [],
        hearing: "",
        hearingDuration: 0,
        reading: "",
        readingDuration: 0,
        preaching: "",
        preachingDuration: 0,
        services: "",
        servicesDuration: 0,
        rest: 0,
        event: "",
        eventDuration: 0,
        other: "",
        otherDuration: 0,
        notes: "",
      };
    }

    return {
      wakeUpTime: sadhana.sleepWake?.wakeUpTime || "",
      sleepTime: sadhana.sleepWake?.sleepTime || "",
      chantStartTime: sadhana.morningProgram?.chantStartTime || "",
      chantEndTime: sadhana.morningProgram?.chantEndTime || "",
      morningProgramAttendance: sadhana.morningProgram?.attendance || false,
      morningProgramDuration: sadhana.morningProgram?.durationMinutes || 0,
      rounds: sadhana.chantingRounds || 0,
      roundDurations: normalizeRoundDurations(sadhana.roundDurations).map((r) => ({
        minutes: r.minutes ? String(r.minutes) : "",
        seconds: r.seconds ? String(r.seconds) : "",
      })),
      hearing: sadhana.activities?.hearing?.[0]?.activityName || "",
      hearingDuration: sadhana.activities?.hearing?.[0]?.durationMinutes || 0,
      reading: sadhana.activities?.reading?.[0]?.activityName || "",
      readingDuration: sadhana.activities?.reading?.[0]?.durationMinutes || 0,
      preaching: sadhana.activities?.preaching?.[0]?.activityName || "",
      preachingDuration: sadhana.activities?.preaching?.[0]?.durationMinutes || 0,
      services: sadhana.activities?.devotionalServices?.[0]?.activityName || "",
      servicesDuration: sadhana.activities?.devotionalServices?.[0]?.durationMinutes || 0,
      rest: sadhana.miscellaneous?.restDurationMinutes || 0,
      event: sadhana.miscellaneous?.specialEvents?.[0]?.activityName || "",
      eventDuration: sadhana.miscellaneous?.specialEvents?.[0]?.durationMinutes || 0,
      other: sadhana.miscellaneous?.otherActivities?.[0]?.activityName || "",
      otherDuration: sadhana.miscellaneous?.otherActivities?.[0]?.durationMinutes || 0,
      notes: sadhana.reflectionNotes || "",
    };
  }, [sadhana]);

  if (!hasValidSession) {
    return null;
  }

  if (loading && !hasLoadedOnce) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#fafafa] font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif]">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#e4e4e7] bg-white px-8 py-7 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
          <LoaderCircle size={26} className="animate-spin text-[#f97316]" />
          <p className="text-sm font-medium text-[#3f3f46]">
            Loading your Sadhana...
          </p>
        </div>
      </div>
    );
  }

  const maxDisplayMarks =
    sadhana?.marks?.maximum || graphData?.[graphData.length - 1]?.maximumMarks || 50;

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif] text-[#111111] lg:flex-row">
      {/* ============================ SIDEBAR / MOBILE DRAWER ============================ */}
      <SidebarDrawer
        id="sadhna-drawer"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        triggerRef={menuButtonRef}
        mainRef={mainRef}
        ariaLabel="Sadhana menu"
        className="relative z-20 flex w-full shrink-0 flex-col justify-between border-r border-zinc-800 bg-[#111111] p-5 pt-14 text-white sm:px-6 sm:pb-6 lg:sticky lg:top-0 lg:h-screen lg:w-76 lg:border-b-0 lg:border-r lg:p-6"
        closeButtonClassName="border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-[#f97316]/60 hover:text-white"
      >
        <div className="relative space-y-5">
          <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3.5">
            <img
              src={getStoredUserAvatar()}
              alt={username}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full object-cover ring-2 ring-[#f97316]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fb923c]">
                Hare Krishna
              </p>
              <h1 className={`${serif} truncate text-lg font-semibold text-white`}>
                {username}
              </h1>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3.5">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
              Sadhana Date
            </label>
            <div className="relative flex items-center">
              <CalendarDays size={16} className="pointer-events-none absolute left-3 text-[#fb923c]" />
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSidebarOpen(false);
                }}
                className="w-full scheme-dark rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-9 pr-3 text-sm font-medium text-white outline-none transition focus:border-[#f97316] focus:ring-4 focus:ring-[#f97316]/20"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setShareStartDate(selectedDate);
                setShareEndDate(selectedDate);
                setShowShareModal(true);
              }}
              className={`${goldButton} w-full py-2.5!`}
            >
              <Share2 size={16} />
              Share Sadhana Report
            </button>

            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setShowConnectModal(true);
              }}
              className="m3-tonal-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-700 bg-white px-4 py-2.5 text-sm font-semibold text-[#111111] hover:bg-zinc-100"
            >
              <Users size={16} />
              Connect to a Mentor
            </button>

            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setShowTelegramModal(true);
              }}
              className="m3-dark-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-white hover:border-[#f97316]/60"
            >
              <MessageCircle size={16} className="text-[#fb923c]" />
              <span>{telegramLinked ? "Telegram Linked" : "Link Telegram"}</span>
              {telegramLinked && (
                <span className="h-2 w-2 rounded-full bg-[#f97316] shadow-[0_0_8px_rgba(249,115,22,0.9)]" />
              )}
            </button>
          </div>
        </div>

        <div className="relative mt-6 border-t border-zinc-800 pt-4 text-center">
          <p className="text-xs font-medium tracking-wide text-zinc-400">
            IYF Mayapur · Daily Sadhana
          </p>
        </div>
      </SidebarDrawer>

      {/* ============================== MAIN ============================= */}
      <main ref={mainRef} className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-6">
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              <CheckCircle2 size={18} />
              {message}
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------------------- COMPACT TOP HEADER BAR ---------------------- */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4e4e7] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.05)] sm:px-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f97316]" />
              {formatDate(selectedDate)}
            </span>
            <h2 className={`${serif} truncate text-sm font-semibold text-[#111111] sm:text-base`}>
              Small steps every day,{" "}
              <span className="font-medium text-[#71717a]">
                lead to a bigger you.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {sadhana?.marks ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold tabular-nums text-[#c2410c]">
                <CheckCircle2 size={13} />
                Logged · {sadhana.marks.obtained}/{sadhana.marks.maximum}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e4e7] bg-[#fafafa] px-3 py-1 text-xs font-medium text-[#71717a]">
                Not logged yet
              </span>
            )}
          </div>
        </header>

        {/* ------------------------- SCORE SUMMARY ------------------------- */}
        <section className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <SummaryCard index={0} icon={<Waves size={18} />} label="Average Marks" value={summary.averageMarks} suffix={`/${maxDisplayMarks}`} />
          <SummaryCard index={1} icon={<CheckCircle2 size={18} />} label="Highest Marks" value={summary.highestMarks} suffix={`/${maxDisplayMarks}`} />
          <SummaryCard index={2} icon={<CalendarDays size={18} />} label="Days Completed" value={summary.totalDays} />
          <SummaryCard
            index={3}
            icon={<NotebookPen size={18} />}
            label="Selected Date Score"
            value={sadhana?.marks?.obtained ?? "—"}
            suffix={sadhana?.marks ? `/${sadhana.marks.maximum}` : ""}
          />
        </section>

        <MarksChart data={graphData} />

        <SadhanaForm
          initialData={initialData}
          onSubmit={handleSubmit}
          submitting={submitting}
          editing={!!sadhana}
          marks={sadhana?.marks}
        />

        {/* ---------------------- MOBILE FLOATING ACTION BAR ---------------------- */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2.5 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            aria-expanded={sidebarOpen}
            aria-controls="sadhna-drawer"
            className="m3-dark-btn pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-zinc-700/80 px-4 py-3 text-[13px] font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.3)] sm:px-5 sm:text-sm"
          >
            <Menu size={17} className="text-[#fb923c]" />
            <span>Menu</span>
          </button>

          <button
            type="submit"
            form="sadhana-form"
            disabled={submitting}
            className={`${goldButton} pointer-events-auto shrink-0 whitespace-nowrap px-4! py-3! text-[13px]! shadow-[0_10px_28px_rgba(234,88,12,0.42)] sm:px-5! sm:text-sm!`}
          >
            {submitting ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Send size={17} />
            )}
            <span>
              {submitting
                ? "Saving..."
                : sadhana
                  ? "Update Sadhana"
                  : "Submit Sadhana"}
            </span>
          </button>
        </div>
      </main>

      {/* ============================ SHARE MODAL ======================== */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.button
              type="button"
              aria-label="Close share dialog"
              onClick={() => setShowShareModal(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#071b2c]/70 backdrop-blur-md"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md space-y-5 rounded-[28px] border border-[#e4e4e7] bg-white p-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
            >
              <button
                onClick={() => setShowShareModal(false)}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#111111]"
              >
                <X size={18} />
              </button>

              <div className="text-center">
                <div className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-[#f97316]">
                  <Share2 size={20} />
                </div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ea580c]">
                  Share
                </p>
                <h3 className={`${serif} text-2xl font-semibold text-[#111111]`}>
                  Sadhana Report
                </h3>
              </div>

              <p className="text-center text-xs leading-relaxed text-[#52525b]">
                Select a date range to compile your spiritual activity summary
                into formatted text, ready to paste on Telegram, WhatsApp, or
                messaging apps.
              </p>

              {shareMessage && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <CheckCircle2 size={16} />
                  {shareMessage}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={shareStartDate}
                    max={today}
                    onChange={(e) => setShareStartDate(e.target.value)}
                    className={`${fieldBase} px-3 py-2.5`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={shareEndDate}
                    max={today}
                    onChange={(e) => setShareEndDate(e.target.value)}
                    className={`${fieldBase} px-3 py-2.5`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="rounded-full border border-slate-900/15 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={shareLoading}
                  onClick={handleShareSadhana}
                  className={`${goldButton} px-6! py-2.5!`}
                >
                  {shareLoading ? "Generating..." : "Copy as Text"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      
      <AnimatePresence>
        {showConnectModal && (
          <ConnectModal setShowConnectModal={setShowConnectModal} />
          )}
      </AnimatePresence>

      <AnimatePresence>
        {showTelegramModal && (
          <TelegramLinkModal
            initialLinked={telegramLinked}
            initialDisplayUsername={telegramDisplay}
            initialBotUsername={telegramBotUsername}
            onClose={() => setShowTelegramModal(false)}
            onUpdated={handleTelegramUpdated}
          />
        )}
      </AnimatePresence>

      {/* Floating Sadhu chat launcher icon button */}
      <button
        type="button"
        onClick={() => setShowSadhuChat((prev) => !prev)}
        aria-label={showSadhuChat ? "Close chat with Sadhu" : "Chat with Sadhu"}
        aria-expanded={showSadhuChat}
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
        open={showSadhuChat}
        onClose={() => setShowSadhuChat(false)}
        userName={username}
        selectedDate={selectedDate}
        onSadhanaUpdated={handleSadhuSadhanaUpdated}
      />
    </div>
  );
}

function ConnectModal({ setShowConnectModal }) {
  const [admins, setAdmins] = useState([]);
  const [connectedAdminIds, setConnectedAdminIds] = useState([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [connectionMessage, setConnectionMessage] = useState("");

  useEffect(() => {
    async function getAdminsData() {
      try {
        setLoading(true);
        setError("");
        let user;
        try {
          user = JSON.parse(localStorage.getItem("user"));
        } catch {
          user = null;
        }

        const userId = user?.id || user?._id;
        if (!userId) {
          throw new Error("Unable to identify your account. Please log in again.");
        }

        const [response, connectedResponse] = await Promise.all([
          getAllAdmins(),
          getMyConnectedAdmins(userId),
        ]);
        const adminList = Array.isArray(response)
          ? response
          : Array.isArray(response?.admins)
            ? response.admins
            : [];
        const connectedIds = Array.isArray(connectedResponse)
          ? connectedResponse
          : Array.isArray(connectedResponse?.admins)
            ? connectedResponse.admins
            : [];
        setAdmins(adminList);
        setConnectedAdminIds(
          connectedIds
            .map((admin) => admin?._id || admin?.id || admin)
            .filter(Boolean)
            .map(String),
        );
      } catch (err) {
        setError(err.message || "Unable to load admins.");
      } finally {
        setLoading(false);
      }
    }

    getAdminsData();
  }, []);

  const connectedAdmins = admins.filter((admin) =>
    connectedAdminIds.includes(String(admin?._id || admin?.id)),
  );
  const availableAdmins = admins.filter(
    (admin) => !connectedAdminIds.includes(String(admin?._id || admin?.id)),
  );

  const getAdminName = (admin) =>
    admin?.name ||
    [admin?.firstName, admin?.lastName].filter(Boolean).join(" ") ||
    "Unnamed admin";

  const handleConnect = async () => {
    if (!selectedAdminId || connecting) return;

    let user;
    try {
      user = JSON.parse(localStorage.getItem("user"));
    } catch {
      user = null;
    }

    const userId = user?.id || user?._id;
    if (!userId) {
      setConnectionMessage("Unable to identify your account. Please log in again.");
      return;
    }

    try {
      setConnecting(true);
      setConnectionMessage("");
      await connectToAdmin(selectedAdminId, [userId]);
      setConnectionMessage("Connection request sent successfully.");
      setConnectedAdminIds((currentIds) => [
        ...currentIds,
        String(selectedAdminId),
      ]);
      setSelectedAdminId("");
    } catch (err) {
      setConnectionMessage(err.message || "Unable to connect to this admin.");
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.button
              type="button"
              aria-label="Close share dialog"
              onClick={() => setShowConnectModal(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#071b2c]/70 backdrop-blur-md"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md space-y-5 rounded-[28px] border border-[#e4e4e7] bg-white p-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
            >
              <button
                onClick={() => setShowConnectModal(false)}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#111111]"
              >
                <X size={18} />
              </button>

              <div className="text-center">
                <div className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[#111111] text-[#fb923c]">
                  <Users size={20} />
                </div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ea580c]">
                  Connect
                </p>
                <h3 className={`${serif} text-2xl font-semibold text-[#111111]`}>
                  Select Mentor
                </h3>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {loading && (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#71717a]">
                    <LoaderCircle size={18} className="animate-spin text-[#f97316]" />
                    Loading mentors...
                  </div>
                )}

                {!loading && error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
                    {error}
                  </p>
                )}

                {!loading && !error && connectedAdmins.length > 0 && (
                  <div className="space-y-2">
                    <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                      Current mentors
                    </p>
                    {connectedAdmins.map((admin) => (
                      <div
                        key={admin?._id || admin?.id}
                        className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
                      >
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-xs text-white">
                          ✓
                        </span>
                        <span className="text-sm font-medium text-[#111111]">
                          {getAdminName(admin)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {!loading && !error && availableAdmins.length > 0 && (
                  <div className="space-y-2">
                    <p className="px-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                      Connect with another mentor
                    </p>
                    {availableAdmins.map((admin) => {
                      const adminId = admin?._id || admin?.id;
                      const isSelected =
                        String(selectedAdminId) === String(adminId);

                      if (!adminId) return null;

                      return (
                        <label
                          key={adminId}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                            isSelected
                              ? "border-[#f97316] bg-orange-50 shadow-xs"
                              : "border-[#e4e4e7] hover:border-[#f97316]/50 hover:bg-[#fafafa]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="connect-admin"
                            value={adminId}
                            checked={isSelected}
                            onChange={() => setSelectedAdminId(adminId)}
                            className="h-4 w-4 accent-[#f97316]"
                          />
                          <span className="text-sm font-medium text-[#111111]">
                            {getAdminName(admin)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {!loading && !error && admins.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
                    No admins are available right now.
                  </p>
                )}
              </div>


              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowConnectModal(false)}
                  className="rounded-full border border-slate-900/15 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConnect}
                  type="button"
                  disabled={!selectedAdminId || loading || connecting}
                  className={`${goldButton} px-6! py-2.5!`}
                >
                  {connecting ? "Connecting..." : "Connect"}
                </button>
              </div>
              {connectionMessage && (
                <p
                  className={`text-center text-sm ${
                    connectionMessage.includes("successfully")
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {connectionMessage}
                </p>
              )}
            </motion.div>
          </div>
  );
}

/* ------------------------------------------------------------------ */
/* Link Telegram modal                                                 */
/* ------------------------------------------------------------------ */
function TelegramLinkModal({
  initialLinked,
  initialDisplayUsername,
  initialBotUsername,
  onClose,
  onUpdated,
}) {
  const [usernameInput, setUsernameInput] = useState(
    initialDisplayUsername || ""
  );
  const [isLinked, setIsLinked] = useState(Boolean(initialLinked));
  const [chatConnected, setChatConnected] = useState(false);
  const [linkedUsername, setLinkedUsername] = useState(
    initialDisplayUsername || null
  );
  const [botUsername, setBotUsername] = useState(initialBotUsername || "");
  const [linkToken, setLinkToken] = useState(null);
  const [deepLink, setDeepLink] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingToken, setGeneratingToken] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    getTelegramLink()
      .then((res) => {
        if (!active) return;
        const display = res.displayUsername || null;
        setIsLinked(Boolean(res.linked));
        setChatConnected(Boolean(res.chatConnected));
        setLinkedUsername(display);
        setUsernameInput(display || "");
        if (res.botUsername) setBotUsername(res.botUsername);
        setLinkToken(res.linkToken || null);
        setDeepLink(res.deepLink || null);
        onUpdated(Boolean(res.linked), display, res.botUsername || "");
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err.message || "Please sign in again to manage your Telegram link."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onUpdated]);

  const handleSaveUsername = async (e) => {
    e.preventDefault();
    if (saving || unlinking || generatingToken) return;

    try {
      setSaving(true);
      setErrorMsg("");
      setStatusMsg("");
      const res = await linkTelegramUsername(usernameInput);
      const display = res.displayUsername || `@${res.telegramUsername}`;
      setIsLinked(true);
      setChatConnected(Boolean(res.chatConnected));
      setLinkedUsername(display);
      setUsernameInput(display);
      if (res.botUsername) setBotUsername(res.botUsername);
      setStatusMsg(res.message || "Telegram username linked successfully.");
      onUpdated(true, display, res.botUsername || "");
    } catch (err) {
      setErrorMsg(err.message || "Unable to link Telegram username.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateToken = async () => {
    if (saving || unlinking || generatingToken) return;
    try {
      setGeneratingToken(true);
      setErrorMsg("");
      setStatusMsg("");
      const res = await generateTelegramLinkToken();
      setLinkToken(res.linkToken || null);
      setDeepLink(res.deepLink || null);
      if (res.botUsername) setBotUsername(res.botUsername);
      setStatusMsg(
        "Connect link ready! Open Telegram and press Start to link automatically."
      );
    } catch (err) {
      setErrorMsg(err.message || "Unable to generate Telegram link.");
    } finally {
      setGeneratingToken(false);
    }
  };

  const handleUnlink = async () => {
    if (saving || unlinking || generatingToken) return;
    try {
      setUnlinking(true);
      setErrorMsg("");
      setStatusMsg("");
      const res = await unlinkTelegram();
      setIsLinked(false);
      setChatConnected(false);
      setLinkedUsername(null);
      setUsernameInput("");
      setLinkToken(null);
      setDeepLink(null);
      setStatusMsg(res.message || "Telegram account unlinked.");
      onUpdated(false, null, botUsername);
    } catch (err) {
      setErrorMsg(err.message || "Unable to unlink Telegram account.");
    } finally {
      setUnlinking(false);
    }
  };

  const cleanBot = String(botUsername || "").replace(/^@/, "");
  const telegramBotUrl = cleanBot ? `https://t.me/${cleanBot}` : null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <motion.button
        type="button"
        aria-label="Close link Telegram dialog"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#071b2c]/70 backdrop-blur-md"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-h-[92vh] w-full max-w-md space-y-5 overflow-y-auto rounded-[28px] border border-[#e4e4e7] bg-white p-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#111111]"
        >
          <X size={18} />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[#111111] text-[#fb923c]">
            <MessageCircle size={22} />
          </div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ea580c]">
            Telegram Sadhna Assistant
          </p>
          <h3 className={`${serif} text-2xl font-semibold text-[#111111]`}>
            Link Telegram
          </h3>
        </div>

        <p className="text-center text-xs leading-relaxed text-[#52525b]">
          Link your Telegram account so our AI assistant can update, summarize,
          and share your Sadhna directly on Telegram without logging in here.
          Only linked users will receive replies from the bot.
        </p>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-[#71717a]">
            <LoaderCircle size={18} className="animate-spin text-[#f97316]" />
            Checking Telegram link...
          </div>
        ) : (
          <div className="space-y-4">
            {isLinked && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                  <span>
                    Linked:{" "}
                    <strong>
                      {linkedUsername || (chatConnected ? "Connected via Telegram" : "Active")}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleUnlink}
                  disabled={unlinking}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-700/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Unlink size={12} />
                  {unlinking ? "Unlinking..." : "Unlink"}
                </button>
              </div>
            )}

            {statusMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <CheckCircle2 size={15} />
                {statusMsg}
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveUsername} className="space-y-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Option 1 · Telegram Username
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="@your_username"
                    required
                    className={`${fieldBase} px-3.5 py-2.5`}
                  />
                  <button
                    type="submit"
                    disabled={saving || unlinking}
                    className={`${goldButton} shrink-0 px-5! py-2.5!`}
                  >
                    {saving ? "Saving..." : linkedUsername ? "Update" : "Link"}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Enter your Telegram @username, then message the bot.
                </p>
              </div>
            </form>

            <div className="space-y-2.5 rounded-xl border border-[#e4e4e7] bg-[#fafafa] p-3.5 text-xs text-[#3f3f46]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-[#111111]">
                  Option 2 · One-Click Link (No username needed)
                </p>
                <button
                  type="button"
                  onClick={handleGenerateToken}
                  disabled={generatingToken}
                  className="cursor-pointer rounded-full border border-orange-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#ea580c] transition hover:bg-[#f97316] hover:text-white disabled:opacity-50"
                >
                  {generatingToken
                    ? "Generating..."
                    : linkToken
                      ? "Refresh Link"
                      : "Generate Link"}
                </button>
              </div>

              {linkToken && (
                <div className="space-y-2 rounded-lg border border-[#e4e4e7] bg-white p-2.5 text-[11px]">
                  {deepLink && (
                    <a
                      href={deepLink}
                      target="_blank"
                      rel="noreferrer"
                      className="m3-shine-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
                    >
                      <ExternalLink size={14} />
                      Connect in Telegram (@{cleanBot})
                    </a>
                  )}
                  <p className="text-[#71717a]">
                    Or send this command to{" "}
                    <strong>{cleanBot ? `@${cleanBot}` : "the Sadhna bot"}</strong>:
                  </p>
                  <code className="block select-all rounded bg-[#f4f4f5] px-2.5 py-1.5 font-mono text-[11px] text-[#111111]">
                    /start {linkToken}
                  </code>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#e4e4e7] bg-[#fafafa] p-3 text-xs text-[#3f3f46]">
              <p className="mb-1 font-semibold text-[#111111]">
                Try messaging the AI bot on Telegram:
              </p>
              <ul className="space-y-1 text-[11px] text-[#52525b]">
                <li>• &ldquo;Woke up at 4:30 am, chanted 16 rounds&rdquo;</li>
                <li>• &ldquo;Read Bhagavad Gita for 30 mins today&rdquo;</li>
                <li>• &ldquo;Share my sadhna report for the last 3 days&rdquo;</li>
                <li>• &ldquo;Show my average score this week&rdquo;</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              {telegramBotUrl && isLinked && (
                <a
                  href={telegramBotUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mr-auto inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-[#c2410c] transition hover:bg-[#f97316] hover:text-white"
                >
                  <ExternalLink size={14} />
                  Open Telegram Bot
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[#d4d4d8] px-5 py-2.5 text-sm font-medium text-[#3f3f46] transition hover:bg-[#f4f4f5]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary card                                                        */
/* ------------------------------------------------------------------ */
function SummaryCard({ icon, label, value, suffix = "", index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.05 + index * 0.05 }}
      className="group rounded-2xl border border-[#e4e4e7] bg-white p-4.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_6px_18px_rgba(249,115,22,0.12)]"
    >
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-[#f97316]">
        {icon}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">
        {label}
      </p>

      <p className={`${serif} mt-1 text-3xl font-semibold tabular-nums text-[#111111]`}>
        {value}
        {suffix && (
          <span className="ml-1 text-sm font-medium text-[#71717a]">
            {suffix}
          </span>
        )}
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Marks chart                                                         */
/* ------------------------------------------------------------------ */
function MarksChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="mb-6 rounded-3xl border border-dashed border-[#d4d4d8] bg-white p-8 text-center">
        <div className="mx-auto mb-2.5 grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-[#f97316]">
          <Waves size={22} />
        </div>
        <h3 className={`${serif} text-xl font-semibold text-[#111111]`}>
          Daily Marks Analysis
        </h3>
        <p className="mt-1 text-sm text-[#71717a]">No marks recorded yet.</p>
      </div>
    );
  }

  const width = 760;
  const height = 250;
  const paddingLeft = 48;
  const paddingRight = 24;
  const paddingTop = 24;
  const paddingBottom = 42;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const maxMarks = data[data.length - 1]?.maximumMarks || 50;
  const ticks = [0, Math.round(maxMarks * 0.25), Math.round(maxMarks * 0.5), Math.round(maxMarks * 0.75), maxMarks];

  const barSlotWidth = chartWidth / data.length;
  const barWidth = Math.min(38, barSlotWidth * 0.58);
  const bars = data.map((item, index) => {
    const clampedMarks = Math.max(0, Math.min(Number(item.marks) || 0, maxMarks));
    const barHeight = (clampedMarks / maxMarks) * chartHeight;
    return {
      ...item,
      x: paddingLeft + index * barSlotWidth + (barSlotWidth - barWidth) / 2,
      y: paddingTop + chartHeight - barHeight,
      width: barWidth,
      height: Math.max(barHeight, 2),
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mb-6 rounded-3xl border border-[#e4e4e7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6"
    >
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#111111] text-[#fb923c]">
              <Waves size={18} />
            </span>
            <h3 className={`${serif} text-xl font-semibold text-[#111111]`}>
              Daily Marks Analysis
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#71717a]">
            Your daily Sadhana performance out of {maxMarks}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-medium text-[#3f3f46]">
          Latest{" "}
          <strong className={`${serif} text-sm font-semibold tabular-nums text-[#c2410c]`}>
            {data[data.length - 1].marks}/{maxMarks}
          </strong>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[650px]">
          <defs>
            <linearGradient id="sadhanaBars" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.82" />
            </linearGradient>
          </defs>

          {ticks.map((value) => {
            const y = paddingTop + chartHeight - (value / maxMarks) * chartHeight;
            return (
              <g key={value}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#f4f4f5"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x={paddingLeft - 10} y={y + 4} textAnchor="end" fontSize="12" fontWeight="500" fill="#71717a">
                  {value}
                </text>
              </g>
            );
          })}

          {bars.map((bar) => (
            <g key={bar.date}>
              <rect
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={bar.height}
                rx="8"
                fill="url(#sadhanaBars)"
              />
              <text x={bar.x + bar.width / 2} y={bar.y - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#111111">
                {bar.marks}
              </text>
              <text x={bar.x + bar.width / 2} y={height - 15} textAnchor="middle" fontSize="12" fontWeight="500" fill="#71717a">
                {formatShortDate(bar.date)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */
function SadhanaForm({ initialData, onSubmit, submitting, editing, marks }) {
  const [formData, setFormData] = useState(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addRoundDurationSlot = () => {
    setFormData((prev) => ({
      ...prev,
      roundDurations: [
        ...(Array.isArray(prev.roundDurations) ? prev.roundDurations : []),
        { minutes: "", seconds: "" },
      ],
    }));
  };

  const updateRoundDuration = (index, part, value) => {
    setFormData((prev) => {
      const nextDurations = Array.isArray(prev.roundDurations)
        ? [...prev.roundDurations]
        : [];
      const current = nextDurations[index] || { minutes: "", seconds: "" };
      nextDurations[index] = { ...current, [part]: value };
      return { ...prev, roundDurations: nextDurations };
    });
  };

  const removeRoundDurationSlot = (index) => {
    setFormData((prev) => ({
      ...prev,
      roundDurations: (Array.isArray(prev.roundDurations)
        ? prev.roundDurations
        : []
      ).filter((_, idx) => idx !== index),
    }));
  };

  const roundSlots = Array.isArray(formData.roundDurations)
    ? formData.roundDurations
    : [];
  const validRoundSeconds = roundSlots
    .map(
      (r) =>
        Math.max(0, Math.trunc(Number(r?.minutes) || 0)) * 60 +
        Math.max(0, Math.trunc(Number(r?.seconds) || 0))
    )
    .filter((s) => s > 0);
  const totalRoundSeconds = validRoundSeconds.reduce((sum, s) => sum + s, 0);
  const avgRoundSeconds =
    validRoundSeconds.length > 0
      ? Math.round(totalRoundSeconds / validRoundSeconds.length)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form id="sadhana-form" onSubmit={handleSubmit} className="space-y-6">
      <FormSection
        icon={<Moon size={20} />}
        title="Sleep & Wake Routine"
        description="Maintain a consistent daily rhythm."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ClockPicker label="Wake Up Time" value={formData.wakeUpTime} onChange={(v) => updateField("wakeUpTime", v)} />
          <ClockPicker label="Sleep Time" value={formData.sleepTime} onChange={(v) => updateField("sleepTime", v)} />
        </div>
      </FormSection>

      <FormSection
        icon={<Sunrise size={20} />}
        title="Chanting & Morning Program"
        description="Record your morning spiritual practice."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ClockPicker label="Chant Start Time" value={formData.chantStartTime} onChange={(v) => updateField("chantStartTime", v)} />
          <ClockPicker label="Chant End Time" value={formData.chantEndTime} onChange={(v) => updateField("chantEndTime", v)} />
          <NumberInput label="Program Duration (mins)" value={formData.morningProgramDuration} onChange={(v) => updateField("morningProgramDuration", v)} />
          <NumberInput label="No. of Chanting Rounds" value={formData.rounds} onChange={(v) => updateField("rounds", v)} />
        </div>

        <div className="mt-5 rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3f3f46]">
              Time Taken Per Round
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {validRoundSeconds.length > 0 && (
                <span className="rounded-full border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#3f3f46] sm:px-3 sm:text-xs">
                  Total:{" "}
                  <strong className="tabular-nums text-[#ea580c]">
                    {formatDurationMS(totalRoundSeconds)}
                  </strong>{" "}
                  · Avg:{" "}
                  <strong className="tabular-nums text-[#ea580c]">
                    {formatDurationMS(avgRoundSeconds)}
                  </strong>
                </span>
              )}
              <button
                type="button"
                onClick={addRoundDurationSlot}
                aria-label="Add round time slot"
                className="m3-dark-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white sm:px-3.5"
              >
                <Plus size={14} className="text-[#fb923c]" />
                Add Round Time
              </button>
            </div>
          </div>

          {roundSlots.length > 0 ? (
            <div className="space-y-2">
              {roundSlots
                .map((slot, idx) => ({ slot, idx }))
                .reverse()
                .map(({ slot, idx }) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1.5 rounded-xl border border-[#e4e4e7] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex sm:gap-2.5 sm:px-3.5 sm:py-2.5"
                  >
                    <span className="inline-flex min-w-[2.25rem] items-center justify-center rounded-lg bg-[#111111] px-2 py-1 text-[11px] font-semibold tracking-wide text-white sm:min-w-[74px] sm:justify-start sm:rounded-none sm:bg-transparent sm:p-0 sm:text-xs sm:uppercase sm:tracking-wider sm:text-[#111111]">
                      <span className="sm:hidden">R{idx + 1}</span>
                      <span className="hidden sm:inline">Round {idx + 1}</span>
                    </span>

                    <div className="relative min-w-0 sm:w-28">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        placeholder="0"
                        aria-label={`Round ${idx + 1} minutes`}
                        value={slot?.minutes ?? ""}
                        onChange={(e) =>
                          updateRoundDuration(idx, "minutes", e.target.value)
                        }
                        className={`${fieldBase} h-9 pl-2.5 pr-8 text-xs sm:pl-3 sm:pr-11`}
                      />
                      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[#71717a] sm:right-2.5 sm:text-[11px]">
                        <span className="sm:hidden">m</span>
                        <span className="hidden sm:inline">mins</span>
                      </span>
                    </div>

                    <div className="relative min-w-0 sm:w-28">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max="59"
                        placeholder="0"
                        aria-label={`Round ${idx + 1} seconds`}
                        value={slot?.seconds ?? ""}
                        onChange={(e) =>
                          updateRoundDuration(idx, "seconds", e.target.value)
                        }
                        className={`${fieldBase} h-9 pl-2.5 pr-8 text-xs sm:pl-3 sm:pr-11`}
                      />
                      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[#71717a] sm:right-2.5 sm:text-[11px]">
                        <span className="sm:hidden">s</span>
                        <span className="hidden sm:inline">secs</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeRoundDurationSlot(idx)}
                      aria-label={`Remove round ${idx + 1}`}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#71717a] transition hover:bg-red-50 hover:text-red-600 sm:ml-auto"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-xs text-[#71717a]">
              Click <strong>+ Add Round Time</strong> to log minutes and seconds for each round.
            </p>
          )}
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-[#d4d4d8] bg-[#fafafa] px-4 py-3 transition hover:border-[#f97316]/60 hover:bg-white">
          <input
            type="checkbox"
            checked={formData.morningProgramAttendance}
            onChange={(e) => updateField("morningProgramAttendance", e.target.checked)}
            className="h-4 w-4 accent-[#f97316]"
          />
          <span className="text-sm font-medium text-[#111111]">
            Attended Morning Program
          </span>
        </label>
      </FormSection>

      <FormSection
        icon={<BookOpen size={20} />}
        title="Hearing, Reading & Service"
        description="Enter the activity name and duration."
      >
        <div className="space-y-3">
          <ActivityInput icon={<Headphones size={18} />} label="Hearing" name={formData.hearing} duration={formData.hearingDuration} onNameChange={(v) => updateField("hearing", v)} onDurationChange={(v) => updateField("hearingDuration", v)} />
          <ActivityInput icon={<BookOpen size={18} />} label="Reading" name={formData.reading} duration={formData.readingDuration} onNameChange={(v) => updateField("reading", v)} onDurationChange={(v) => updateField("readingDuration", v)} />
          <ActivityInput icon={<Users size={18} />} label="Preaching" name={formData.preaching} duration={formData.preachingDuration} onNameChange={(v) => updateField("preaching", v)} onDurationChange={(v) => updateField("preachingDuration", v)} />
          <ActivityInput icon={<Flower2 size={18} />} label="Devotional Services" name={formData.services} duration={formData.servicesDuration} onNameChange={(v) => updateField("services", v)} onDurationChange={(v) => updateField("servicesDuration", v)} />
        </div>
      </FormSection>

      <FormSection
        icon={<NotebookPen size={20} />}
        title="Miscellaneous & Notes"
        description="Capture rest, events and other activities."
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <NumberInput label="Rest Duration (mins)" value={formData.rest} onChange={(v) => updateField("rest", v)} />
          <ActivityInput icon={<CalendarDays size={18} />} label="Special Event / Festival" name={formData.event} duration={formData.eventDuration} onNameChange={(v) => updateField("event", v)} onDurationChange={(v) => updateField("eventDuration", v)} />
          <ActivityInput icon={<Clock3 size={18} />} label="Other Activities" name={formData.other} duration={formData.otherDuration} onNameChange={(v) => updateField("other", v)} onDurationChange={(v) => updateField("otherDuration", v)} />
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#444746]">
            Reflection Notes
          </label>
          <textarea
            rows={4}
            value={formData.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Key realisations from today's sadhana..."
            className={`${fieldBase} resize-none px-4 py-3`}
          />
        </div>
      </FormSection>

      {marks && (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#111111] p-5 text-white shadow-[0_6px_20px_rgba(0,0,0,0.16)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fb923c]">
              Evaluation
            </p>
            <p className="mt-1 text-sm text-zinc-300">
              Marks for the selected date, scored automatically.
            </p>
          </div>
          <div className={`${serif} text-4xl font-semibold tabular-nums text-[#fb923c]`}>
            {marks.obtained}
            <span className="ml-1 text-base font-medium text-zinc-400">
              /{marks.maximum}
            </span>
          </div>
        </div>
      )}

      <motion.button
        type="submit"
        disabled={submitting}
        whileTap={{ scale: 0.985 }}
        className={`${goldButton} w-full sm:w-auto max-lg:hidden`}
      >
        <Send size={17} />
        {submitting
          ? "Saving..."
          : editing
            ? "Update Daily Sadhana"
            : "Submit Daily Sadhana"}
      </motion.button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Form section                                                        */
/* ------------------------------------------------------------------ */
function FormSection({ icon, title, description, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-3xl border border-[#e4e4e7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
    >
      <div className="border-b border-[#f4f4f5] px-5 py-4.5 sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#111111] text-[#fb923c]">
            {icon}
          </div>
          <div>
            <h3 className={`${serif} text-lg font-semibold leading-tight text-[#111111] sm:text-xl`}>
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-[#71717a]">{description}</p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* Activity input                                                      */
/* ------------------------------------------------------------------ */
function ActivityInput({ icon, label, name, duration, onNameChange, onDurationChange }) {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-center gap-3 rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-3 transition focus-within:border-[#f97316]/60 focus-within:bg-white sm:grid-cols-[auto_minmax(140px,170px)_minmax(0,1fr)_minmax(95px,110px)]">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#f97316]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#111111]">{label}</p>
      </div>

      <input
        type="text"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Activity name"
        className={`${fieldBase} h-10 min-w-0 bg-white px-3`}
      />

      <div className="relative w-full min-w-0">
        <input
          type="number"
          min="0"
          value={duration}
          onChange={(e) => onDurationChange(e.target.value)}
          className={`${fieldBase} h-10 bg-white pl-3 pr-11`}
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#71717a]">
          mins
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Number input                                                        */
/* ------------------------------------------------------------------ */
function NumberInput({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3f3f46]">
        {label}
      </label>
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldBase} h-11 px-3.5`}
      />
    </div>
  );
}