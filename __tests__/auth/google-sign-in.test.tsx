import { act, renderHook } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useGoogleSignIn } from "@/hooks/use-google-sign-in";
import { api } from "@/lib/api";

const mockReplace = jest.fn();
const mockSignIn = jest.fn();
const mockSignOut = jest.fn();

jest.mock("expo", () => ({ isRunningInExpoGo: () => false }));
jest.mock("expo-router", () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock("@react-native-async-storage/async-storage", () => ({
  multiSet: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/lib/api", () => ({ api: { post: jest.fn(), get: jest.fn() } }));
jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn().mockResolvedValue(true),
    signIn: (...args: any[]) => mockSignIn(...args),
    signOut: (...args: any[]) => mockSignOut(...args),
  },
}));

const mockedApi = api as jest.Mocked<typeof api>;
const setLoading = jest.fn();
const setStatusMessage = jest.fn();

const reply = (status: number, data: any = {}) =>
  ({ response: { ok: status < 400, status } as any, data });

let consent: any;

function mockGet(partner: any, profile: any) {
  mockedApi.get.mockImplementation(async (path: string) => {
    const result =
      path === "/partner" ? partner : path === "/users/consents" ? consent : profile;
    if (result instanceof Error) throw result;
    return result;
  });
}

async function run(partnerRoute?: string) {
  const { result } = renderHook(() =>
    useGoogleSignIn({ partnerRoute, setLoading, setStatusMessage }),
  );
  await act(async () => {
    await result.current();
  });
  jest.runAllTimers();
}

describe("useGoogleSignIn", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    consent = reply(200, { data: [{ consent_type: "health_data", granted: true }] });
    jest.spyOn(console, "warn").mockImplementation(() => {});
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = "web-client-id";
    mockSignIn.mockResolvedValue({ type: "success", data: { idToken: "google-token" } });
    mockedApi.post.mockResolvedValue(
      reply(200, { data: { accessToken: "a", refreshToken: "r", user: { id: 1 } } }),
    );
    mockGet(reply(404), reply(200, { data: { cycle_length: 28, last_period_start: "2026-12-01" } }));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("exchanges the Google token and stores the session", async () => {
    await run();
    expect(mockedApi.post).toHaveBeenCalledWith("/auth/google", { idToken: "google-token" });
    expect(AsyncStorage.multiSet).toHaveBeenCalledWith([
      ["accessToken", "a"],
      ["refreshToken", "r"],
      ["user", JSON.stringify({ id: 1 })],
    ]);
  });

  it.each([
    ["no consent recorded", reply(200, { data: [] })],
    ["consent withdrawn", reply(200, { data: [{ consent_type: "health_data", granted: false }] })],
    ["consent check fails", reply(500)],
    ["consent check offline", new Error("offline")],
  ])("asks for health-data consent before entering the app (%s)", async (_name, result) => {
    consent = result;
    await run();
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: "/(auth)/consent",
      params: { next: "/(tabs)" },
    });
  });

  it("sends returning users home", async () => {
    await run();
    expect(mockReplace).toHaveBeenCalledWith("/(tabs)");
  });

  it.each([
    ["404", reply(404)],
    ["backend defaults", reply(200, { data: { cycle_length: 28, last_period_start: null } })],
  ])("sends users without a cycle profile to onboarding (%s)", async (_name, profile) => {
    mockGet(reply(404), profile);
    await run();
    expect(mockReplace).toHaveBeenCalledWith("/(auth)/cycle-length");
  });

  it.each([
    ["server error", reply(500)],
    ["network error", new Error("offline")],
  ])("does not restart onboarding when the profile check fails (%s)", async (_name, profile) => {
    mockGet(reply(404), profile);
    await run();
    expect(mockReplace).toHaveBeenCalledWith("/(tabs)");
  });

  it("sends paired users to the partner dashboard", async () => {
    mockGet(reply(200, { data: { partner: { id: 2 } } }), reply(404));
    await run("/enter-partner-code");
    expect(mockReplace).toHaveBeenCalledWith("/partner");
  });

  it("sends unpaired partner-flow users to the partner route", async () => {
    mockGet(reply(404), reply(404));
    await run("/enter-partner-code");
    expect(mockReplace).toHaveBeenCalledWith("/enter-partner-code");
  });

  it("does nothing when the user cancels", async () => {
    mockSignIn.mockResolvedValue({ type: "cancelled", data: null });
    await run();
    expect(mockedApi.post).not.toHaveBeenCalled();
    expect(setStatusMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: "error" }));
    expect(setLoading).toHaveBeenLastCalledWith(false);
  });

  it("reports a Google setup problem", async () => {
    mockSignIn.mockRejectedValue(Object.assign(new Error("DEVELOPER_ERROR"), { code: "10" }));
    await run();
    expect(setStatusMessage).toHaveBeenLastCalledWith({
      text: expect.stringContaining("DEVELOPER_ERROR"),
      type: "error",
    });
  });

  it("shows an error and resets the Google account when the backend rejects", async () => {
    mockedApi.post.mockResolvedValue(reply(403, { message: "nope" }));
    await run();
    expect(setStatusMessage).toHaveBeenLastCalledWith({
      text: "This account has been suspended.",
      type: "error",
    });
    expect(mockSignOut).toHaveBeenCalled();
    expect(AsyncStorage.multiSet).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
