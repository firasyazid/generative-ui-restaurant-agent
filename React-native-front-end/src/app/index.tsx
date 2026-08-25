import { Redirect } from "expo-router";

import { ErrorRetry } from "@/components/ErrorRetry";
import { Spinner } from "@/components/ui/Spinner";
import { useBootstrap } from "@/context/bootstrap";

export default function Index() {
  const { status, errorMessage, refresh } = useBootstrap();

  if (status === "loading") return <Spinner fullScreen />;
  if (status === "error") {
    return <ErrorRetry message={errorMessage ?? "Could not connect"} onRetry={refresh} />;
  }
  if (status === "needs_onboarding") return <Redirect href="/onboarding/name" />;
  return <Redirect href="/chat" />;
}
