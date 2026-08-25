import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getProfile } from "@/lib/api";
import { getDeviceId } from "@/lib/deviceId";

export type BootstrapStatus = "loading" | "needs_onboarding" | "ready" | "error";

type BootstrapContextValue = {
  status: BootstrapStatus;
  deviceId: string | null;
  name: string | null;
  errorMessage: string | null;
  refresh: () => Promise<void>;
};

const BootstrapContext = createContext<BootstrapContextValue | null>(null);

export function BootstrapProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<BootstrapStatus>("loading");
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setErrorMessage(null);

    try {
      const id = await getDeviceId();
      setDeviceId(id);

      const result = await getProfile(id);
      if (result.status === "error") {
        setErrorMessage(result.message);
        setStatus("error");
        return;
      }
      if (result.status === "not_found" || !result.profile.completed) {
        setStatus("needs_onboarding");
        return;
      }
      setName(result.profile.name);
      setStatus("ready");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong";
      if (__DEV__) console.error("Bootstrap failed:", error);
      setErrorMessage(message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ status, deviceId, name, errorMessage, refresh }),
    [status, deviceId, name, errorMessage, refresh],
  );

  return <BootstrapContext.Provider value={value}>{children}</BootstrapContext.Provider>;
}

export function useBootstrap(): BootstrapContextValue {
  const ctx = useContext(BootstrapContext);
  if (!ctx) throw new Error("useBootstrap must be used within BootstrapProvider");
  return ctx;
}
