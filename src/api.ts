// The app always talks to the live server
export const SITE_URL = 'https://pageengine.in';
const API_URL = 'https://api.pageengine.in/api';

export type User = {
  id: number;
  name: string;
  email: string;
  account_type: 'business' | 'creator' | 'student';
  business_name: string | null;
  business_category: { name: string; slug: string } | null;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public field?: 'email' | 'password',
  ) {
    super(message);
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuth(token: string | null, unauthorized?: () => void) {
  authToken = token;
  if (unauthorized) onUnauthorized = unauthorized;
}

type Options = { body?: object; form?: FormData; token?: string; method?: string };

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const token = options.token ?? authToken;
  const controller = new AbortController();
  // AI builds and uploads take longer than a normal request
  const timer = setTimeout(() => controller.abort(), 60000);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? (options.body || options.form ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(options.form ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.form ?? (options.body ? JSON.stringify(options.body) : undefined),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('Could not connect to the server. Check your internet and try again.', 0);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    // A token that stopped working (expired, or a newer login elsewhere) ends the session
    if (res.status === 401 && token && token === authToken && path !== '/auth/logout') onUnauthorized?.();
    // Laravel sends { message, errors: { field: [...] } }
    const field = data?.errors?.email ? 'email' : data?.errors?.password ? 'password' : undefined;
    const first = data?.errors ? (Object.values(data.errors)[0] as string[] | undefined)?.[0] : undefined;
    throw new ApiError(first || data?.message || 'Something went wrong. Please try again in a while.', res.status, field);
  }
  return data as T;
}
