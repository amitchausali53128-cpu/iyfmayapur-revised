import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getValidToken, isAdminSession } from "../../pages/sadhna/utils/authSession";

function getAccessState() {
  if (!getValidToken()) return "unauthenticated";
  return isAdminSession() ? "authorized" : "forbidden";
}

export default function AdminRoute({ children }) {
  const location = useLocation();
  const [access, setAccess] = useState(getAccessState);

  useEffect(() => {
    const sync = () => setAccess(getAccessState());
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

  if (access === "unauthenticated") {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (access === "forbidden") {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#fafafa] px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-[#e4e4e7] bg-white p-8 text-center shadow-[0_12px_36px_rgba(0,0,0,0.06)]">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert size={28} />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-600">
            Admins Only
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111111]">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#52525b]">
            This section is strictly reserved for IYF Mayapur administrators. Please sign in with an admin account to continue.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              <ArrowLeft size={16} />
              Back Home
            </Link>
            <Link
              to="/sadhna"
              className="inline-flex items-center gap-2 rounded-full border border-[#d4d4d8] bg-white px-5 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-zinc-50"
            >
              Sadhna Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
