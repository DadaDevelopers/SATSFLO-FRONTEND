// Backend base URL. Override with EXPO_PUBLIC_API_URL (e.g. in a local .env file).
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  "https://satsflo-backend-production.up.railway.app/api/v1";
