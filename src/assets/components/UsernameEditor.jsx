import { useState } from "react";
import { Check, LoaderCircle, Pencil, X } from "lucide-react";
import { updateUsername } from "../../pages/sadhna/services/sadhanaApi";

export default function UsernameEditor({
  value,
  onSaved,
  theme = "light",
  textClassName = "",
  align = "left",
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const isDark = theme === "dark";

  const startEditing = () => {
    setDraft(value || "");
    setError("");
    setJustSaved(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    if (saving) return;
    setEditing(false);
    setError("");
    setDraft(value || "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const trimmed = String(draft || "").trim().replace(/\s+/g, " ");
    if (trimmed === String(value || "").trim()) {
      setEditing(false);
      setError("");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const result = await updateUsername(trimmed);
      const nextName = result?.user?.username || result?.user?.name || trimmed;
      onSaved?.(nextName);
      setEditing(false);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 1800);
    } catch (err) {
      setError(err.message || "Unable to update username.");
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSubmit}
        className={`w-full space-y-1.5 ${align === "center" ? "text-center" : "text-left"}`}
      >
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelEditing();
              }
            }}
            maxLength={50}
            autoFocus
            aria-label="New username"
            placeholder="Your username"
            className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-xs font-medium outline-none transition ${
              isDark
                ? "border-zinc-700 bg-zinc-950 text-white placeholder:text-zinc-500 focus:border-[#f97316] focus:ring-2 focus:ring-[#f97316]/25"
                : "border-[#cfe0d5] bg-white text-[#1f2a25] placeholder:text-[#8a9991] focus:border-[#1f5d42] focus:ring-2 focus:ring-[#1f5d42]/15"
            }`}
          />
          <button
            type="submit"
            disabled={saving}
            aria-label="Save username"
            className={`grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg transition disabled:opacity-50 ${
              isDark
                ? "bg-[#f97316] text-white hover:bg-[#ea580c]"
                : "bg-[#1f5d42] text-white hover:bg-[#174a34]"
            }`}
          >
            {saving ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            aria-label="Cancel editing username"
            className={`grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg border transition disabled:opacity-50 ${
              isDark
                ? "border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white"
                : "border-[#dce7df] bg-white text-[#587064] hover:text-[#1f2a25]"
            }`}
          >
            <X size={13} />
          </button>
        </div>
        {error && (
          <p role="alert" className={`text-[11px] font-medium ${isDark ? "text-red-300" : "text-red-600"}`}>
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <div
      className={`flex min-w-0 items-center gap-1.5 ${
        align === "center" ? "justify-center" : "justify-start"
      }`}
    >
      <span className={`truncate ${textClassName}`}>{value || "Devotee"}</span>
      <button
        type="button"
        onClick={startEditing}
        aria-label="Edit username"
        title="Change username"
        className={`grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md transition ${
          isDark
            ? "text-zinc-400 hover:bg-zinc-800 hover:text-[#fb923c]"
            : "text-[#718278] hover:bg-[#edf5f0] hover:text-[#1f5d42]"
        }`}
      >
        {justSaved ? (
          <Check size={13} className={isDark ? "text-emerald-400" : "text-emerald-600"} />
        ) : (
          <Pencil size={12} />
        )}
      </button>
    </div>
  );
}
