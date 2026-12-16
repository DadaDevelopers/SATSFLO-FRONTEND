import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";

export type GoogleIdTokenResult =
  | { status: "success"; idToken: string }
  | { status: "cancelled" }
  | { status: "error"; message: string };

// Android reports a missing/mismatched OAuth client (package name + SHA-1) with
// this code. It's a Google Cloud setup problem, so retrying never helps.
const DEVELOPER_ERROR_CODES = ["10", "DEVELOPER_ERROR"];

let configured = false;

// Loaded lazily: the native module doesn't exist in Expo Go, and touching it at
// startup could hold up the splash screen on some Android devices.
function loadGoogleSignin() {
  const lib =
    require("@react-native-google-signin/google-signin") as typeof import("@react-native-google-signin/google-signin");
  if (!configured) {
    lib.GoogleSignin.configure({
      // The web client ID is the audience the backend verifies the token against.
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
    });
    configured = true;
  }
  return lib;
}

/** Opens Google's account picker and returns an ID token for the backend. */
export async function getGoogleIdToken(): Promise<GoogleIdTokenResult> {
  if (Platform.OS === "web") {
    return { status: "error", message: "Google sign-in is only available in the mobile app." };
  }
  if (isRunningInExpoGo()) {
    return { status: "error", message: "Google sign-in doesn't work in Expo Go. Use a development or preview build." };
  }
  if (!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID) {
    console.warn("Google sign-in: EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing from this build.");
    return { status: "error", message: "Google sign-in isn't set up in this version of the app." };
  }

  try {
    const { GoogleSignin } = loadGoogleSignin();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (result.type === "cancelled") return { status: "cancelled" };
    if (!result.data.idToken) {
      return { status: "error", message: "Google sign-in failed. Please try again." };
    }
    return { status: "success", idToken: result.data.idToken };
  } catch (err: any) {
    const code = String(err?.code ?? "");
    console.warn("Google sign-in failed:", code, err?.message);

    if (code === "SIGN_IN_CANCELLED") return { status: "cancelled" };
    if (DEVELOPER_ERROR_CODES.includes(code) || /DEVELOPER_ERROR/.test(err?.message ?? "")) {
      return { status: "error", message: "Google sign-in isn't set up for this version of the app (DEVELOPER_ERROR)." };
    }
    if (code === "PLAY_SERVICES_NOT_AVAILABLE") {
      return { status: "error", message: "Google Play Services is missing or out of date on this device." };
    }
    return { status: "error", message: "Google sign-in failed. Please try again." };
  }
}

/** Forgets the chosen Google account so the next sign-in shows the picker. */
export async function signOutOfGoogle(): Promise<void> {
  if (Platform.OS === "web" || isRunningInExpoGo()) return;
  try {
    await loadGoogleSignin().GoogleSignin.signOut();
  } catch {}
}
