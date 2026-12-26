// Calls to the Spring Boot API. Every call goes to /api on this app, which passes it on (next.config.mjs).

/** The server's RFC 7807 answer: a message, and for validation errors one message per field. */
export class ApiError extends Error {
  /** data is the whole problem answer, for the properties some refusals add (e.g. code, deleteAfter). */
  constructor(message: string, readonly status: number, readonly fields: Record<string, string> = {},
              readonly data: Record<string, unknown> = {}) {
    super(message);
  }
}

/** The session is gone (or never began): go to the login page, which brings the person back to this page afterwards. */
export function toLogin() {
  if (typeof window === 'undefined' || window.location.pathname.startsWith('/login')) return;
  const here = window.location.pathname + window.location.search;
  window.location.assign('/login?next=' + encodeURIComponent(here));
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api' + path, { cache: 'no-store', ...init });
  } catch {
    throw new ApiError('offline', 0);
  }
  if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/me')) toLogin();
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new ApiError(problem.detail ?? response.statusText, response.status, problem.errors ?? {}, problem);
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
