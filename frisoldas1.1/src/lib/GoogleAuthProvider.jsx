import { useEffect, useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { api } from "@/api/frisoldasApi";

const envClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function GoogleAuthProvider({ children }) {
  const [clientId, setClientId] = useState(envClientId);

  useEffect(() => {
    if (clientId) return;
    api.auth
      .getConfig()
      .then((cfg) => {
        if (cfg?.googleClientId) setClientId(cfg.googleClientId);
      })
      .catch(() => {});
  }, [clientId]);

  if (!clientId) return children;

  return <GoogleOAuthProvider clientId={clientId}>{children}</GoogleOAuthProvider>;
}

export function useGoogleAuthAvailable() {
  const [enabled, setEnabled] = useState(Boolean(envClientId));

  useEffect(() => {
    if (enabled) return;
    api.auth
      .getConfig()
      .then((cfg) => setEnabled(Boolean(cfg?.googleEnabled && cfg?.googleClientId)))
      .catch(() => setEnabled(false));
  }, [enabled]);

  return enabled || Boolean(envClientId);
}
