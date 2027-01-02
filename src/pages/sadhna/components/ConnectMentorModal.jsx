import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LoaderCircle, Users, X } from "lucide-react";
import {
  connectToAdmin,
  getAllAdmins,
  getMyConnectedAdmins,
} from "../services/sadhanaApi";

const headingFont =
  "font-['Plus_Jakarta_Sans','Poppins',system-ui,sans-serif] tracking-[-0.02em]";
const primaryButton =
  "m3-shine-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide text-white disabled:cursor-wait disabled:opacity-60";

const getAdminId = (admin) => admin?._id || admin?.id;

const getAdminName = (admin) =>
  admin?.name ||
  [admin?.firstName, admin?.lastName].filter(Boolean).join(" ") ||
  "Unnamed admin";

export default function ConnectMentorModal({ onClose }) {
  const [admins, setAdmins] = useState([]);
  const [connectedAdminIds, setConnectedAdminIds] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("");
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
        setCurrentUserId(String(userId));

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
            .map((admin) => getAdminId(admin) || admin)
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
    connectedAdminIds.includes(String(getAdminId(admin))),
  );
  // Allow any user (including admins) to connect to any other admin mentor
  const availableAdmins = admins.filter((admin) => {
    const adminId = String(getAdminId(admin) || "");
    if (!adminId) return false;
    if (currentUserId && adminId === currentUserId) return false;
    return !connectedAdminIds.includes(adminId);
  });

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
        aria-label="Close mentor dialog"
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
        className="relative w-full max-w-md space-y-5 rounded-[28px] border border-[#e4e4e7] bg-white p-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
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
            <Users size={20} />
          </div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ea580c]">
            Connect
          </p>
          <h3 className={`${headingFont} text-2xl font-semibold text-[#111111]`}>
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
                  key={getAdminId(admin)}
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
                const adminId = getAdminId(admin);
                const isSelected = String(selectedAdminId) === String(adminId);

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

          {!loading && !error && connectedAdmins.length === 0 && availableAdmins.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
              No other mentors are available right now.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-900/15 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={handleConnect}
            type="button"
            disabled={!selectedAdminId || loading || connecting}
            className={`${primaryButton} px-6! py-2.5!`}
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
