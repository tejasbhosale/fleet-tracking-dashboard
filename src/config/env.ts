export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'https://case-study-26cf.onrender.com';

export const WS_URL: string =
  import.meta.env.VITE_WS_URL ?? 'wss://case-study-26cf.onrender.com';

export const WS_RECONNECT_CONFIG = {
  initialDelayMs: 1500,
  maxDelayMs: 30_000,
  backoffMultiplier: 1.8,
} as const;
