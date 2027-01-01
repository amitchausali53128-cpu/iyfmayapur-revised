import { createElement, useEffect, useId, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession, getValidToken } from "./utils/authSession";
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  LoaderCircle,
  LogOut,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_SADHNA_API_URL || "http://localhost:4000";

const getToday = () => new Date().toISOString().split("T")[0];

const formatDate = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const getInitials = (name = "User") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const getUserId = (user) => user?._id || user?.id;

const getUserName = (user) =>
  user?.name ||
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
  "Unnamed student";

const getSadhanaRecords = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.records)) return response.records;
  if (Array.isArray(response?.sadhana)) return response.sadhana;
  return response?.sadhana ? [response.sadhana] : response ? [response] : [];
};

async function adminRequest(path, options = {}) {
  const token = getValidToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
    }
    const error = new Error(
      data.message || "Unable to load admin dashboard data.",
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="group rounded-2xl border border-[#e4e4e7] bg-white p-4.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_6px_18px_rgba(249,115,22,0.12)] sm:p-5">
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-[#f97316]">
        {createElement(Icon, { size: 18 })}
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">
        {label}
      </p>
      <p className="mt-1 text-3xl font-semibold tabular-nums tracking-[-0.02em] text-[#111111]">
        {value}
      </p>
    </div>
  );
}

function RecordDetail({ record, student, onClose }) {
  const activities = [
    ["Hearing", record?.activities?.hearing],
    ["Reading", record?.activities?.reading],
    ["Preaching", record?.activities?.preaching],
    ["Devotional service", record?.activities?.devotionalServices],
  ].filter(([, entries]) => entries?.some((entry) => entry.activityName));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#e4e4e7] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:rounded-3xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#e4e4e7] bg-white/95 px-6 py-5 backdrop-blur">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f97316]">
              Sadhna record
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
              {getUserName(student)} · {formatDate(record?.date)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-[#e4e4e7] bg-[#fafafa] p-2 text-[#71717a] transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#ea580c]"
            aria-label="Close record"
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              Score
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#ea580c]">
              {record?.marks?.obtained ?? "—"}
              <span className="text-base font-medium text-[#71717a]">
                {record?.marks ? ` / ${record.marks.maximum}` : ""}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              Chanting rounds
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#111111]">
              {record?.chantingRounds ?? 0}
            </p>
          </div>
          {Array.isArray(record?.roundDurations) &&
            record.roundDurations.some(
              (r) => Number(r?.minutes) > 0 || Number(r?.seconds) > 0
            ) && (
              <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4 sm:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                  Time taken per round
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.roundDurations.map((r, idx) => {
                    const mins = Number(r?.minutes) || 0;
                    const secs = Number(r?.seconds) || 0;
                    const label =
                      mins > 0 && secs > 0
                        ? `${mins}m ${secs}s`
                        : mins > 0
                          ? `${mins}m`
                          : `${secs}s`;
                    return (
                      <span
                        key={idx}
                        className="rounded-full border border-orange-200 bg-white px-3 py-1 text-xs font-medium tabular-nums text-[#111111]"
                      >
                        <span className="font-semibold text-[#ea580c]">R{idx + 1}:</span>{" "}
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              Sleep and wake
            </p>
            <p className="mt-2 text-sm font-medium text-[#111111]">
              {record?.sleepWake?.wakeUpTime || "—"} wake ·{" "}
              {record?.sleepWake?.sleepTime || "—"} sleep
            </p>
          </div>
          <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              Morning program
            </p>
            <p className="mt-2 text-sm font-medium text-[#111111]">
              {record?.morningProgram?.attendance ? "Attended" : "Not attended"} ·{" "}
              {record?.morningProgram?.durationMinutes || 0} minutes
            </p>
          </div>
          {activities.length > 0 && (
            <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4 sm:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                Activities
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {activities.map(([label, entries]) => (
                  <div key={label} className="text-sm text-[#3f3f46]">
                    <span className="font-semibold text-[#111111]">{label}:</span>{" "}
                    {entries
                      .filter((entry) => entry.activityName)
                      .map(
                        (entry) =>
                          `${entry.activityName} (${entry.durationMinutes || 0}m)`,
                      )
                      .join(", ")}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4 sm:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              Other activities
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {[
                ["Special events", record?.miscellaneous?.specialEvents],
                ["Other activities", record?.miscellaneous?.otherActivities],
              ].map(([label, entries]) => (
                <div key={label} className="text-sm text-[#3f3f46]">
                  <span className="font-semibold text-[#111111]">{label}:</span>{" "}
                  {entries?.length
                    ? entries
                        .filter((entry) => entry.activityName)
                        .map(
                          (entry) =>
                            `${entry.activityName} (${entry.durationMinutes || 0}m)`,
                        )
                        .join(", ") || "—"
                    : "—"}
                </div>
              ))}
              <div className="text-sm text-[#3f3f46]">
                <span className="font-semibold text-[#111111]">Rest:</span>{" "}
                {record?.miscellaneous?.restDurationMinutes || 0} minutes
              </div>
            </div>
          </div>
          {record?.marks?.breakdown && (
            <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-4 sm:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
                Marks breakdown
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-[#3f3f46] sm:grid-cols-3">
                {Object.entries(record.marks.breakdown).map(([label, value]) => (
                  <div key={label}>
                    <span className="font-semibold text-[#111111]">
                      {label.replace(/([A-Z])/g, " $1")}:
                    </span>{" "}
                    <span className="tabular-nums">{value ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {record?.reflectionNotes && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-4 text-sm leading-6 text-[#111111] sm:col-span-2">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#c2410c]">
                Reflection
              </p>
              {record.reflectionNotes}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(getToday());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let storedUser;
    try {
      storedUser = JSON.parse(localStorage.getItem("user"));
    } catch {
      storedUser = null;
    }
    if (!getValidToken() || storedUser?.role !== "admin") {
      navigate("/login", { replace: true });
      return;
    }
    // console.log("Stored admin user:", storedUser);
    adminRequest("/api/relations/getStudents", { method: "POST", body: JSON.stringify({ adminId: storedUser.id }) })
      .then(async (data) => {
        const students = Array.isArray(data)
          ? data
          : Array.isArray(data?.students)
            ? data.students
            : Array.isArray(data?.users)
              ? data.users
              : Array.isArray(data?.data)
                ? data.data
                : [];
        const responseSummary = Array.isArray(data)
          ? {}
          : data?.summary || data?.stats || {};
        const allSadhanaResponse = await adminRequest("/api/sadhana/all");
        const allSadhanaRecords = getSadhanaRecords(allSadhanaResponse);
        const studentsWithSadhana = students.map((student) => {
          const userId = getUserId(student);
          const studentRecords = userId
            ? allSadhanaRecords.filter(
                (record) => String(record.userId) === String(userId),
              )
            : [];

          return {
            ...student,
            sadhana: studentRecords.sort((first, second) =>
              String(second.date || "").localeCompare(String(first.date || "")),
            ),
          };
        });

        setUsers(studentsWithSadhana);
        setSummary({
          ...responseSummary,
          totalUsers: responseSummary.totalUsers ?? studentsWithSadhana.length,
        });
      })
      .catch((requestError) => {
        if (requestError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(requestError.message);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      [getUserName(user), user.email].filter(Boolean).some((value) =>
        String(value).toLowerCase().includes(query),
      ),
    );
  }, [search, users]);

  const loadRecords = async (user, selectedDate = date) => {
    const userId = getUserId(user);
    if (!userId) {
      setError("Unable to load this student's Sadhna because their ID is missing.");
      return;
    }

    setSelectedUser(user);
    setSelectedRecord(null);
    setError("");
    const studentRecords = (user.sadhana || []).filter(
      (record) =>
        String(record.userId) === String(userId) &&
        record.date === (selectedDate || getToday()),
    );
    setSelectedRecord(studentRecords[0] || null);
  };



  if (!getValidToken()) {
    return null;
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#fafafa] font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif] text-[#111111]">
        <div className="flex items-center gap-3 rounded-full border border-[#e4e4e7] bg-white px-5 py-3 text-sm font-medium shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <LoaderCircle size={18} className="animate-spin text-[#f97316]" />
          Loading admin dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif] text-[#111111] lg:flex-row">
      <SideBar />
    <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-5 text-[#111111] sm:px-6 lg:px-8 lg:py-6">
      
      <div className="mx-auto max-w-6xl">
       

        {error && <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

        <section className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <StatCard icon={Users} label="Registered users" value={summary.totalUsers ?? users.length} />
          <StatCard icon={CheckCircle2} label="Submissions today" value={summary.submissionsToday ?? 0} />
          <StatCard icon={BarChart3} label="Average score" value={summary.averageMarks ?? "—"} />
          <StatCard icon={Activity} label="Active this week" value={summary.activeThisWeek ?? 0} />
        </section>

        {/* <section className="grid gap-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.5fr)]">
          <div className="rounded-3xl border border-[#173f5f]/10 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Community members</h2>
              <span className="rounded-full bg-[#edf8ff] px-3 py-1 text-xs font-semibold">{filteredUsers.length}</span>
            </div>
            <label className="relative mb-4 block">
              <Search size={16} className="absolute left-3 top-3 text-[#173f5f]/45" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" className="w-full rounded-xl border border-[#173f5f]/10 bg-[#f8fcff] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-400" />
            </label>
            <div className="max-h-[520px] space-y-2 overflow-y-auto">
              {filteredUsers.length === 0 && <p className="py-8 text-center text-sm text-[#173f5f]/55">No members found.</p>}
              {filteredUsers.map((user) => (
                <button key={user._id || user.id || user.email} type="button" onClick={() => loadRecords(user)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${selectedUser?._id === user._id || selectedUser?.id === user.id ? "bg-[#edf8ff] ring-1 ring-[#5ca9d6]/30" : "hover:bg-[#f8fcff]"}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#123b5d] text-xs font-bold text-white">{getInitials(user.name)}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{user.name || "Unnamed user"}</span><span className="block truncate text-xs text-[#173f5f]/55">{user.email}</span></span>
                  <ChevronRight size={17} className="text-[#173f5f]/35" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#173f5f]/10 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">Daily records</p><h2 className="mt-1 text-xl font-semibold">{selectedUser?.name || "Select a member"}</h2></div>
              <label className="flex items-center gap-2 rounded-xl border border-[#173f5f]/10 px-3 py-2 text-sm"><CalendarDays size={16} className="text-orange-600" /><input type="date" value={date} max={getToday()} onChange={(event) => { const nextDate = event.target.value; setDate(nextDate); if (selectedUser) loadRecords(selectedUser, nextDate); }} className="bg-transparent outline-none" /></label>
            </div>
            {!selectedUser && <div className="grid min-h-64 place-items-center rounded-2xl bg-[#f8fcff] text-center text-sm text-[#173f5f]/55"><div><Users className="mx-auto mb-3 opacity-40" size={28} /><p>Select a member to view their Sadhna.</p></div></div>}
            {selectedUser && recordsLoading && <p className="py-16 text-center text-sm text-[#173f5f]/55">Loading records...</p>}
            {selectedUser && !recordsLoading && records.length === 0 && <div className="grid min-h-64 place-items-center rounded-2xl bg-[#f8fcff] text-center text-sm text-[#173f5f]/55"><div><Clock3 className="mx-auto mb-3 opacity-40" size={28} /><p>No Sadhna records for this filter.</p></div></div>}
            {!recordsLoading && records.length > 0 && <div className="space-y-3">{records.map((record) => <button type="button" key={record._id || record.id || record.date} onClick={() => setSelectedRecord(record)} className="flex w-full items-center justify-between rounded-2xl border border-[#173f5f]/10 p-4 text-left transition hover:border-orange-300 hover:bg-orange-50/40"><span><span className="block font-semibold">{formatDate(record.date)}</span><span className="mt-1 block text-xs text-[#173f5f]/55">{record.chantingRounds || 0} rounds · {record.morningProgram?.attendance ? "Morning program attended" : "No morning program"}</span></span><span className="text-right"><span className="block font-semibold text-orange-600">{record.marks?.obtained ?? "—"}<small className="text-[#173f5f]/45">{record.marks ? `/${record.marks.maximum}` : ""}</small></span><ChevronRight size={16} className="ml-auto mt-1 text-[#173f5f]/35" /></span></button>)}</div>}
          </div>
        </section> */}
        
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#e4e4e7] bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f97316]">
              Students
            </p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-[-0.02em] text-[#111111]">
              Daily Sadhna
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <label className="flex items-center gap-2 rounded-xl border border-[#d4d4d8] bg-[#fafafa] px-3 py-2 text-sm text-[#111111] transition focus-within:border-[#f97316] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#f97316]/15 hover:border-[#a1a1aa]">
              <CalendarDays size={16} className="shrink-0 text-[#f97316]" />
              <input
                type="date"
                value={date}
                max={getToday()}
                onChange={(event) => {
                  const nextDate = event.target.value;
                  setDate(nextDate);
                  if (selectedUser) loadRecords(selectedUser, nextDate);
                }}
                className="bg-transparent text-sm font-medium text-[#111111] outline-none"
              />
            </label>
            <label className="relative block flex-1 sm:flex-none">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717a]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search students"
                className="w-full rounded-xl border border-[#d4d4d8] bg-[#fafafa] py-2 pl-9 pr-3 text-sm text-[#111111] outline-none transition placeholder:text-[#71717a] hover:border-[#a1a1aa] focus:border-[#f97316] focus:bg-white focus:ring-4 focus:ring-[#f97316]/15 sm:w-56"
              />
            </label>
          </div>
        </div>
        <div className="grid gap-5">
          {filteredUsers.map((user) => (
            <ProfileCard
              key={getUserId(user) || user.email}
              user={user}
              date={date}
              selected={getUserId(selectedUser) === getUserId(user)}
              onClick={() => loadRecords(user)}
              onDateSelect={(selectedDate) => {
                setDate(selectedDate);
                loadRecords(user, selectedDate);
              }}
            />
          ))}
        </div>
        {filteredUsers.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#d4d4d8] bg-white px-6 py-16 text-center text-sm text-[#71717a]">
            No students found.
          </div>
        )}
        </div>
      {selectedRecord && (
        <RecordDetail
          record={selectedRecord}
          student={selectedUser}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </main></div>
  );
}

const ProfileCard = ({ user, date, selected, onClick, onDateSelect }) => {
  const record = user.sadhana?.find((sadhanaRecord) => sadhanaRecord.date === date);
  const name = getUserName(user);
  const graphRecords = Array.from({ length: 7 }, (_, index) => {
    const graphDate = new Date(`${date}T00:00:00`);
    graphDate.setDate(graphDate.getDate() - (6 - index));
    const dateKey = [
      graphDate.getFullYear(),
      String(graphDate.getMonth() + 1).padStart(2, "0"),
      String(graphDate.getDate()).padStart(2, "0"),
    ].join("-");
    const dayRecord = user.sadhana?.find(
      (sadhanaRecord) => sadhanaRecord.date === dateKey,
    );
    const marks = Number(dayRecord?.marks?.obtained);
    const maximum = Number(dayRecord?.marks?.maximum);

    return {
      date: dateKey,
      score: maximum > 0 && Number.isFinite(marks) ? (marks / maximum) * 100 : 0,
      hasScore: maximum > 0 && Number.isFinite(marks),
    };
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative cursor-pointer rounded-3xl border bg-white p-5 text-left shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_10px_28px_rgba(249,115,22,0.10)] lg:grid lg:grid-cols-[minmax(260px,0.8fr)_minmax(460px,1.6fr)] lg:gap-8 lg:p-6 ${
        selected
          ? "border-[#f97316] ring-2 ring-[#f97316]/20"
          : "border-[#e4e4e7]"
      }`}
    >
      <div className="flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#111111] text-sm font-semibold text-white ring-2 ring-[#f97316]">
              {getInitials(name)}
            </span>
            <ChevronRight
              className="text-zinc-400 transition group-hover:text-[#f97316] lg:hidden"
              size={20}
            />
          </div>
          <h2 className="mt-4 truncate text-lg font-semibold tracking-[-0.02em] text-[#111111]">
            {name}
          </h2>
          <p className="mt-0.5 truncate text-sm text-[#71717a]">
            {user.email || "No email available"}
          </p>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#e4e4e7] pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">
              {formatDate(date)}
            </p>
            <span
              className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                record
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-orange-200 bg-orange-50 text-[#c2410c]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  record ? "bg-emerald-500" : "bg-[#f97316]"
                }`}
              />
              {record ? "Sadhna submitted" : "No submission"}
            </span>
          </div>
          {record && (
            <p className="text-2xl font-semibold tabular-nums text-[#ea580c]">
              {record.marks?.obtained ?? "—"}
              <span className="text-xs font-medium text-[#71717a]">
                {record.marks ? `/${record.marks.maximum}` : ""}
              </span>
            </p>
          )}
        </div>
      </div>
      <ProfileProgressGraph
        records={graphRecords}
        onDateSelect={onDateSelect}
      />
      <ChevronRight
        className="absolute right-5 top-5 hidden text-zinc-400 transition group-hover:text-[#f97316] lg:block"
        size={20}
      />
    </button>
  );
};

const ProfileProgressGraph = ({ records, onDateSelect }) => {
  const width = 560;
  const height = 230;
  const padding = { top: 30, right: 16, bottom: 38, left: 48 };
  const chartHeight = height - padding.top - padding.bottom;
  const slotWidth = (width - padding.left - padding.right) / records.length;
  const barWidth = Math.min(42, slotWidth * 0.62);
  const gradientId = useId();

  return (
    <div className="mt-5 flex min-h-[260px] min-w-0 flex-col rounded-2xl border border-[#e4e4e7] bg-[#fafafa] px-4 py-4 sm:px-5 lg:mt-0">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
          Progress · last 7 days
        </span>
        <span className="text-xs font-medium text-[#71717a]">Score / 100</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[220px] w-full flex-1"
        role="img"
        aria-label="Bar graph showing progress for the last 7 days"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={height - padding.bottom}
          stroke="#d4d4d8"
          strokeWidth="1.5"
        />
        {[0, 50, 100].map((value) => {
          const y =
            padding.top + chartHeight - (value / 100) * chartHeight;
          return (
            <g key={value}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#e4e4e7"
                strokeDasharray="4 5"
                strokeWidth="1"
              />
              <text
                x={padding.left - 6}
                y={y + 5}
                textAnchor="end"
                fontSize="14"
                fontWeight="600"
                fill="#71717a"
              >
                {value}
              </text>
            </g>
          );
        })}
        {records.map(({ date, score, hasScore }, index) => {
          const barHeight = (Math.max(0, Math.min(score, 100)) / 100) * chartHeight;
          const x =
            padding.left +
            index * slotWidth +
            (slotWidth - barWidth) / 2;
          const y = padding.top + chartHeight - barHeight;

          return (
              <g
                key={date}
                className="cursor-pointer"
                onClick={(event) => {
                  event.stopPropagation();
                  onDateSelect(date);
                }}
              >
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                rx="7"
                fill={hasScore ? `url(#${gradientId})` : "#e4e4e7"}
                opacity={hasScore ? "0.95" : "0.75"}
              >
                <title>
                  {formatDate(date)}: {hasScore ? `${Math.round(score)}%` : "No submission"}
                </title>
              </rect>
              {hasScore && (
                <text
                  x={x + barWidth / 2}
                  y={Math.max(y - 5, 12)}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill="#111111"
                >
                  {Math.round(score)}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={height - 10}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="#71717a"
              >
                {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                  weekday: "short",
                }).slice(0, 2)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const SideBar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Overview", to: "/admin/dashboard", icon: BarChart3, end: true },
    { label: "Sadhna portal", to: "/sadhna", icon: CalendarDays },
  ];

  return (
    <aside className="relative z-20 flex w-full shrink-0 flex-col justify-between border-b border-zinc-800 bg-[#111111] p-5 text-white sm:p-6 lg:sticky lg:top-0 lg:h-screen lg:w-76 lg:border-b-0 lg:border-r">
      <div className="space-y-5">
        <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f97316]/15 text-[#fb923c] ring-2 ring-[#f97316]">
            <ShieldCheck size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fb923c]">
              Hare Krishna
            </p>
            <h1 className="truncate text-lg font-semibold tracking-[-0.02em] text-white">
              Admin portal
            </h1>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="space-y-2 pt-1">
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Workspace
          </p>
          {navItems.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "m3-shine-btn text-white"
                    : "border border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-[#f97316]/50 hover:bg-zinc-900 hover:text-white"
                }`
              }
            >
              {createElement(Icon, { size: 17 })}
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-6 border-t border-zinc-800 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="m3-dark-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-white hover:border-red-400/60"
        >
          <LogOut size={16} className="text-[#fb923c]" />
          Sign out
        </button>
        <p className="mt-4 hidden text-center text-xs font-medium tracking-wide text-zinc-400 lg:block">
          IYF Mayapur · Admin Portal
        </p>
      </div>
    </aside>
  );
};