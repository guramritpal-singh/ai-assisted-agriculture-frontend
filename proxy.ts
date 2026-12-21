import { type NextRequest, NextResponse } from 'next/server';

// The browser talks only to this app. /api/* is passed on to the Spring Boot backend from here, on the server, which
// adds the backend's API key: the key never reaches the browser, and the backend needs no CORS setup.
// Both values are read when each request arrives, so they can be set at run time (e.g. on Render), not only at build.
export function proxy(request: NextRequest) {
  const backend = process.env.BACKEND_URL ?? 'http://localhost:8100';
  const headers = new Headers(request.headers);
  headers.delete('x-api-key'); // never pass on a key sent by the browser
  const key = process.env.BACKEND_API_KEY;
  if (key) headers.set('x-api-key', key);
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, backend);
  return NextResponse.rewrite(target, { request: { headers } });
}

export const config = { matcher: '/api/:path*' };
