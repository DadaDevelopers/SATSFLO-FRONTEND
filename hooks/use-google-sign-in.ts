import { api } from "@/lib/api";
import { routeAfterAuth } from "@/lib/consent";
import { getGoogleIdToken, signOutOfGoogle } from "@/lib/google-auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

type StatusMessage = { text: string; type: "success" | "error" } | null;

interface Options {
  /** Where partner-flow users go if they aren't paired yet; unset for the normal flow. */
  partnerRoute?: string;
  setLoading: (loading: boolean) => void;
  setStatusMessage: (message: StatusMessage) => void;
}

// The backend creates the account on first sign-in and doesn't say whether it's
// new, so the destination depends on what the account already has.
async function getDestination(accessToken: string, partnerRoute?: string): Promise<string> {
  try {
    const { response, data } = await api.get("/partner", accessToken);
    if (response.ok && data?.data?.partner) return "/partner";
  } catch {}

  if (partnerRoute) return partnerRoute;

  // Only start onboarding when the profile is definitely missing: finishing
  // onboarding overwrites whatever cycle data is already saved. Without a
  // profile the backend returns defaults with last_period_start set to null.
  try {
    const { response, data } = await api.get("/cycle-profile", accessToken);
    if (response.status === 404 || (response.ok && !data?.data?.last_period_start)) {
      return "/(auth)/cycle-length";
    }
  } catch {}

  return "/(tabs)";
}

function getErrorMessage(status: number, message?: string): string {
  if (status === 403) return "This account has been suspended.";
  if (status === 401) return "Google session expired. Please try again.";
  if (status >= 500) return "Google sign-in failed. Please try again.";
  return message ?? "Google sign-in failed.";
}

/** Shared by login and signup: Google creates the account if it doesn't exist. */
export function useGoogleSignIn({ partnerRoute, setLoading, setStatusMessage }: Options) {
  const router = useRouter();

  return async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const google = await getGoogleIdToken();
      if (google.status === "cancelled") return;
      if (google.status === "error") {
        setStatusMessage({ text: google.message, type: "error" });
        return;
      }

      const { response, data } = await api.post("/auth/google", { idToken: google.idToken });
      if (!response.ok) {
        // Let the user pick a different account on the next attempt.
        await signOutOfGoogle();
        setStatusMessage({ text: getErrorMessage(response.status, data?.message), type: "error" });
        return;
      }

      const { accessToken, refreshToken, user } = data.data;
      await AsyncStorage.multiSet([
        ["accessToken", accessToken],
        ["refreshToken", refreshToken],
        ["user", JSON.stringify(user)],
      ]);
      setStatusMessage({ text: "Signed in with Google!", type: "success" });

      const destination = await getDestination(accessToken, partnerRoute);
      // Every Google account must give explicit health-data consent before using the app.
      const target = await routeAfterAuth(accessToken, destination);
      setTimeout(() => router.replace(target as any), 800);
    } catch {
      setStatusMessage({
        text: "Couldn't reach the server. Please check your connection and try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };
}
