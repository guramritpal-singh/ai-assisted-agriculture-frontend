// Calls to the Spring Boot API. Every call goes to /api on this app, which passes it on (next.config.mjs).

/** The server's RFC 7807 answer: a message, and for validation errors one message per field. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

/** The session is gone (or never began): go to the login page, which brings the person back to this page afterwards. */
export function toLogin() {
  if (typeof window === 'undefined' || window.location.pathname.startsWith('/login')) return;
  const here = window.location.pathname + window.location.search;
  window.location.assign('/login?next=' + encodeURIComponent(here));
}

const CONTACT_KEY = 'lastServerContact';

/**
 * Notes that the server heard from this person just now, in every tab: a request already counts its minute as one of
 * use, so the activity ping can skip that minute.
 */
export function noteServerContact() {
  try { localStorage.setItem(CONTACT_KEY, String(Date.now())); } catch { /* private mode: the ping just sends */ }
}

/** When any tab last reached the server, in ms, or 0. */
export function lastServerContact(): number {
  try { return Number(localStorage.getItem(CONTACT_KEY)) || 0; } catch { return 0; }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api' + path, { cache: 'no-store', ...init });
  } catch {
    throw new ApiError('offline', 0);
  }
  if (response.ok && !path.startsWith('/auth/login')) noteServerContact(); // signing in is not counted as use
  if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/me')) toLogin();
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new ApiError(problem.detail ?? response.statusText, response.status, problem.errors ?? {});
  }
  // 204, and a 202 that only says "will do", have no body.
  const body = await response.text();
  return body ? JSON.parse(body) : (undefined as T);
}

export function send<T>(method: 'POST' | 'PUT' | 'PATCH', path: string, body: unknown): Promise<T> {
  return api<T>(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

/** A form's filled-in fields: empty ones are left out, number inputs become numbers. */
export function formBody(form: HTMLFormElement): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const el of Array.from(form.elements) as HTMLInputElement[]) {
    if (!el.name || el.disabled) continue;
    if (el.type === 'checkbox') body[el.name] = el.checked;
    else if (el.value.trim() !== '') body[el.name] = el.type === 'number' ? Number(el.value) : el.value.trim();
  }
  return body;
}
