import { api } from "@/lib/api";

/** Route of the consent screen shown to accounts that haven't given explicit health-data consent. */
export const CONSENT_ROUTE = "/(auth)/consent";

/**
 * True only when the server has a recorded, still-granted health-data consent.
 * Any failure (network, server error) counts as "not consented" so the user is simply
 * asked again, which is harmless; we never silently let someone in without consent.
 */
export async function hasHealthConsent(accessToken: string): Promise<boolean> {
  try {
    const { response, data } = await api.get("/users/consents", accessToken);
    if (!response.ok) return false;
    const rows: { consent_type: string; granted: boolean }[] = data?.data ?? [];
    return rows.some((c) => c.consent_type === "health_data" && c.granted === true);
  } catch {
    return false;
  }
}

/** Where to send the user: the consent screen first (remembering the real destination), or straight on. */
export async function routeAfterAuth(
  accessToken: string,
  destination: string,
): Promise<{ pathname: string; params?: { next: string } } | string> {
  if (await hasHealthConsent(accessToken)) return destination;
  return { pathname: CONSENT_ROUTE, params: { next: destination } };
}
