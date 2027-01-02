import { useEffect, useState } from "react";
import { clearAuthSession, getValidToken } from "../../pages/sadhna/utils/authSession";

export default function useToken() {
  const [token, setToken] = useState(() => getValidToken());

  useEffect(() => {
    const syncToken = () => {
      setToken(getValidToken());
    };

    window.addEventListener("auth-change", syncToken);
    window.addEventListener("storage", syncToken);
    syncToken();

    return () => {
      window.removeEventListener("auth-change", syncToken);
      window.removeEventListener("storage", syncToken);
    };
  }, []);

  const saveToken = (newToken) => {
    if (newToken) {
      localStorage.setItem("token", newToken);
    } else {
      localStorage.removeItem("token");
    }
    window.dispatchEvent(new Event("auth-change"));
    setToken(newToken || null);
  };

  const removeToken = () => {
    clearAuthSession();
    setToken(null);
  };

  return { token, saveToken, removeToken };
}
