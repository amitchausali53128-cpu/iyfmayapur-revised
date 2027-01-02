import { createElement, useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Download,
  Home,
  Megaphone,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  fetchCmsContentRemote,
  getCmsContent,
  resetCmsContentLocal,
  saveCmsContent,
  slugifyEventTitle,
} from "../../lib/cmsStore";

const TABS = [
  { id: "announcement", label: "Announcement Banner", icon: Megaphone },
  { id: "events", label: "Events & Camps", icon: CalendarDays },
  { id: "home", label: "Homepage Copy", icon: Home },
];

const EMPTY_EVENT = {
  slug: "",
  title: "",
  category: "Alumni Camp",
  status: "upcoming",
  featured: false,
  image: "/puri-yatra.jpg",
  date: "",
  location: "",
  duration: "",
  contribution: "",
  registrationDeadline: "",
  registrationUrl: "",
  summary: "",
  description: "",
  highlightsText: "",
};

const fieldClass =
  "w-full rounded-xl border border-[#d4d4d8] bg-[#fafafa] px-3.5 py-2.5 text-sm text-[#111111] outline-none transition placeholder:text-[#71717a] hover:border-[#a1a1aa] focus:border-[#f97316] focus:bg-white focus:ring-4 focus:ring-[#f97316]/15";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-[#52525b]";

export default function AdminCMS() {
  const [activeTab, setActiveTab] = useState("announcement");
  const [content, setContent] = useState(getCmsContent);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusTone, setStatusTone] = useState("success");
  const [editingEventIndex, setEditingEventIndex] = useState(null);
  const [eventDraft, setEventDraft] = useState(null);

  useEffect(() => {
    let active = true;
    fetchCmsContentRemote().then((remote) => {
      if (active && remote) {
        setContent(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const flash = (msg, tone = "success") => {
    setStatusMessage(msg);
    setStatusTone(tone);
  };

  const handleSave = async (nextContent = content) => {
    try {
      setSaving(true);
      setStatusMessage("");
      const { content: saved, syncedRemote } = await saveCmsContent(nextContent);
      setContent(saved);
      flash(
        syncedRemote
          ? "Changes published and synced to the server."
          : "Changes saved locally and live on this browser. Add GET/PUT /api/cms on the Sadhna backend to sync globally.",
        syncedRemote ? "success" : "info"
      );
    } catch (err) {
      flash(err.message || "Unable to save CMS changes.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "iyf-cms-content.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (!window.confirm("Reset local CMS content back to the built-in site defaults?")) return;
    const defaults = resetCmsContentLocal();
    setContent(defaults);
    setEventDraft(null);
    setEditingEventIndex(null);
    flash("CMS content reset to defaults.", "info");
  };

  const openNewEvent = () => {
    setEditingEventIndex(-1);
    setEventDraft({ ...EMPTY_EVENT });
  };

  const openEditEvent = (event, index) => {
    setEditingEventIndex(index);
    setEventDraft({
      ...EMPTY_EVENT,
      ...event,
      highlightsText: Array.isArray(event.highlights) ? event.highlights.join("\n") : "",
    });
  };

  const handleSaveEventDraft = async (e) => {
    e.preventDefault();
    if (!eventDraft?.title?.trim()) return;

    const slug = slugifyEventTitle(eventDraft.slug || eventDraft.title);
    const highlights = eventDraft.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const record = {
      slug,
      title: eventDraft.title.trim(),
      category: eventDraft.category.trim() || "Camp",
      status: eventDraft.status,
      featured: Boolean(eventDraft.featured),
      hasPhotos: Boolean(eventDraft.hasPhotos),
      image: eventDraft.image.trim(),
      date: eventDraft.date.trim(),
      location: eventDraft.location.trim(),
      duration: eventDraft.duration.trim(),
      contribution: eventDraft.contribution.trim(),
      registrationDeadline: eventDraft.registrationDeadline.trim(),
      registrationOpen: eventDraft.status === "upcoming",
      registrationUrl: eventDraft.registrationUrl.trim(),
      summary: eventDraft.summary.trim(),
      description: eventDraft.description.trim(),
      highlights,
    };

    const nextEvents = [...content.events].map((ev) =>
      record.featured ? { ...ev, featured: false } : ev
    );

    if (editingEventIndex === -1) {
      nextEvents.unshift(record);
    } else if (editingEventIndex !== null && nextEvents[editingEventIndex]) {
      nextEvents[editingEventIndex] = { ...nextEvents[editingEventIndex], ...record };
    }

    const nextContent = { ...content, events: nextEvents };
    setEventDraft(null);
    setEditingEventIndex(null);
    await handleSave(nextContent);
  };

  const handleDeleteEvent = async (index) => {
    const target = content.events[index];
    if (!target) return;
    if (!window.confirm(`Delete "${target.title}" from Events?`)) return;
    const nextEvents = content.events.filter((_, i) => i !== index);
    await handleSave({ ...content, events: nextEvents });
  };

  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#e4e4e7] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f97316]">
              Content Management System
            </p>
            <h2 className="mt-0.5 text-2xl font-bold tracking-[-0.02em] text-[#111111]">
              Manage Website Content
            </h2>
            {content.updatedAt && (
              <p className="mt-1 text-xs text-[#71717a]">
                Last updated: {new Date(content.updatedAt).toLocaleString("en-IN")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d4d4d8] bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] transition hover:bg-zinc-50"
            >
              <Download size={14} /> Export JSON
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d4d4d8] bg-white px-3.5 py-2 text-xs font-semibold text-[#52525b] transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1f5d42] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#174a34] disabled:opacity-60"
            >
              <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium ${
              statusTone === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : statusTone === "info"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto border-b border-[#e4e4e7] pb-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === id
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#52525b] border border-[#e4e4e7] hover:text-[#111111]"
              }`}
            >
              {createElement(Icon, { size: 15 })}
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Announcement Banner */}
        {activeTab === "announcement" && (
          <section className="rounded-3xl border border-[#e4e4e7] bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">Homepage Announcement Banner</h3>
                <p className="text-sm text-[#71717a]">
                  Show a highlight strip right below the homepage hero section.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 py-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(content.announcement.enabled)}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, enabled: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-[#1f5d42]"
                />
                <span>{content.announcement.enabled ? "Enabled" : "Hidden"}</span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Badge Label</label>
                <input
                  type="text"
                  value={content.announcement.badge}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, badge: e.target.value },
                    }))
                  }
                  placeholder="New"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>CTA Link Label</label>
                <input
                  type="text"
                  value={content.announcement.linkLabel}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, linkLabel: e.target.value },
                    }))
                  }
                  placeholder="Learn more"
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Announcement Message</label>
                <textarea
                  rows={2}
                  value={content.announcement.message}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, message: e.target.value },
                    }))
                  }
                  placeholder="Write your announcement message..."
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>CTA URL (internal like /events or external https://...)</label>
                <input
                  type="text"
                  value={content.announcement.linkUrl}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, linkUrl: e.target.value },
                    }))
                  }
                  placeholder="/events"
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Live Preview */}
            <div className="border-t border-[#e4e4e7] pt-5">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#71717a]">
                Live Preview
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1f5d42] px-5 py-3.5 text-white">
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  {content.announcement.badge && (
                    <span className="rounded-full bg-[#f59e0b] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#143d2d]">
                      {content.announcement.badge}
                    </span>
                  )}
                  <span>{content.announcement.message || "Your announcement appears here"}</span>
                </div>
                {content.announcement.linkLabel && (
                  <span className="text-xs font-bold text-[#fbbf24] underline">
                    {content.announcement.linkLabel} →
                  </span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Events & Camps Manager */}
        {activeTab === "events" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4e4e7] bg-white p-5">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">Events &amp; Camps</h3>
                <p className="text-sm text-[#71717a]">
                  Add, edit, remove, or spotlight events shown on <code>/events</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewEvent}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f97316] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#ea580c]"
              >
                <Plus size={16} /> Add Event
              </button>
            </div>

            {eventDraft && (
              <form
                onSubmit={handleSaveEventDraft}
                className="rounded-3xl border border-orange-200 bg-white p-6 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-[#111111]">
                    {editingEventIndex === -1 ? "Create Event" : "Edit Event"}
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setEventDraft(null);
                      setEditingEventIndex(null);
                    }}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#e4e4e7] text-[#52525b] hover:bg-zinc-50"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Event Title *</label>
                    <input
                      required
                      value={eventDraft.title}
                      onChange={(e) => setEventDraft((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Jagannath Puri Yatra Camp 2027"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={eventDraft.category}
                      onChange={(e) => setEventDraft((p) => ({ ...p, category: e.target.value }))}
                      className={fieldClass}
                    >
                      <option>Alumni Camp</option>
                      <option>Camp</option>
                      <option>Youth Festival</option>
                      <option>Seminar</option>
                      <option>Yatra</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Status</label>
                    <select
                      value={eventDraft.status}
                      onChange={(e) => setEventDraft((p) => ({ ...p, status: e.target.value }))}
                      className={fieldClass}
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="concluded">Concluded</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#111111]">
                      <input
                        type="checkbox"
                        checked={Boolean(eventDraft.featured)}
                        onChange={(e) => setEventDraft((p) => ({ ...p, featured: e.target.checked }))}
                        className="h-4 w-4 accent-[#f97316]"
                      />
                      Feature in Spotlight
                    </label>
                  </div>
                  <div>
                    <label className={labelClass}>Date</label>
                    <input
                      value={eventDraft.date}
                      onChange={(e) => setEventDraft((p) => ({ ...p, date: e.target.value }))}
                      placeholder="23rd to 25th January 2027"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Location</label>
                    <input
                      value={eventDraft.location}
                      onChange={(e) => setEventDraft((p) => ({ ...p, location: e.target.value }))}
                      placeholder="Jagannath Puri Dham"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Duration</label>
                    <input
                      value={eventDraft.duration}
                      onChange={(e) => setEventDraft((p) => ({ ...p, duration: e.target.value }))}
                      placeholder="3-day camp"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Donation / Contribution</label>
                    <input
                      value={eventDraft.contribution}
                      onChange={(e) => setEventDraft((p) => ({ ...p, contribution: e.target.value }))}
                      placeholder="₹2,500 Only"
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Image URL (e.g. /puri-yatra.jpg or https://...)</label>
                    <input
                      value={eventDraft.image}
                      onChange={(e) => setEventDraft((p) => ({ ...p, image: e.target.value }))}
                      placeholder="/puri-yatra.jpg"
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Registration Form URL</label>
                    <input
                      value={eventDraft.registrationUrl}
                      onChange={(e) =>
                        setEventDraft((p) => ({ ...p, registrationUrl: e.target.value }))
                      }
                      placeholder="https://forms.gle/..."
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Short Summary</label>
                    <textarea
                      rows={2}
                      value={eventDraft.summary}
                      onChange={(e) => setEventDraft((p) => ({ ...p, summary: e.target.value }))}
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Full Description</label>
                    <textarea
                      rows={3}
                      value={eventDraft.description}
                      onChange={(e) => setEventDraft((p) => ({ ...p, description: e.target.value }))}
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highlights (one per line)</label>
                    <textarea
                      rows={4}
                      value={eventDraft.highlightsText}
                      onChange={(e) =>
                        setEventDraft((p) => ({ ...p, highlightsText: e.target.value }))
                      }
                      placeholder={"Darshan of sacred places\nDevotee association\nMaha-Prasadam"}
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEventDraft(null);
                      setEditingEventIndex(null);
                    }}
                    className="cursor-pointer rounded-xl border border-[#d4d4d8] px-4 py-2 text-sm font-semibold text-[#52525b] hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-xl bg-[#1f5d42] px-5 py-2 text-sm font-bold text-white hover:bg-[#174a34] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Event"}
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {content.events.map((event, index) => (
                <div
                  key={event.slug || index}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e4e4e7] bg-white shadow-xs"
                >
                  <div className="flex gap-4 p-4">
                    {event.image && (
                      <img
                        src={event.image}
                        alt={event.title}
                        className="h-20 w-24 shrink-0 rounded-xl object-cover bg-zinc-100"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            event.status === "upcoming"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {event.status}
                        </span>
                        {event.featured && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                            Spotlight
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1.5 truncate font-bold text-[#111111]">{event.title}</h4>
                      <p className="mt-0.5 truncate text-xs text-[#71717a]">
                        {event.date} • {event.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-[#f4f4f5] bg-[#fafafa] px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => openEditEvent(event, index)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:bg-zinc-50"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(index)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 3: Homepage Copy */}
        {activeTab === "home" && (
          <section className="rounded-3xl border border-[#e4e4e7] bg-white p-6 shadow-xs space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#111111]">Homepage Copy</h3>
              <p className="text-sm text-[#71717a]">
                Update the main hero messaging and bottom call-to-action on the homepage.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Hero Eyebrow</label>
                <input
                  value={content.home.heroEyebrow}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, heroEyebrow: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>Hero Tagline</label>
                <input
                  value={content.home.heroTagline}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, heroTagline: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={content.home.heroSubtitle}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, heroSubtitle: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>CTA Eyebrow</label>
                <input
                  value={content.home.ctaEyebrow}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, ctaEyebrow: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>CTA Button Label</label>
                <input
                  value={content.home.ctaButtonLabel}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, ctaButtonLabel: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>CTA Headline (Line 1)</label>
                <input
                  value={content.home.ctaTitleLine1}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, ctaTitleLine1: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>CTA Headline (Line 2)</label>
                <input
                  value={content.home.ctaTitleLine2}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, ctaTitleLine2: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>CTA Button Link</label>
                <input
                  value={content.home.ctaButtonLink}
                  onChange={(e) =>
                    setContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, ctaButtonLink: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          </section>
        )}
    </main>
  );
}
