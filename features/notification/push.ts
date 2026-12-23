// Web Push for this browser: system notifications while the app is closed. public/sw.js shows them.
import { api, send } from '@/common/api/client';

export type PushSupport = 'unsupported' | 'ios-needs-home-screen' | 'supported';
export type PushState = 'off' | 'on' | 'denied' | 'unavailable';

type ServerKey = { enabled: true; publicKey: string } | { enabled: false };

const SUBSCRIPTIONS = '/notifications/push/subscriptions';
const CHANGED = 'push-changed';

export function pushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported';
  // iPad says it is a Mac, but a Mac has no touch screen. Checked first: Safari has no PushManager until installed.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = (navigator as Navigator & { standalone?: boolean }).standalone === true
    || window.matchMedia('(display-mode: standalone)').matches;
  if (ios && !installed) return 'ios-needs-home-screen';
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window ? 'supported' : 'unsupported';
}

// Kept once answered, so that a click on "Turn on" reaches subscribe() without waiting on the network (Safari).
let serverKey: ServerKey | undefined;

async function fetchKey(): Promise<ServerKey> {
  serverKey = await api<ServerKey>('/notifications/push/key');
  return serverKey;
}

// Raised by disablePush. A subscribe still under way when the person signs out sees it and undoes itself.
let epoch = 0;

async function currentSubscription(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator)) return null;
  const registration = await navigator.serviceWorker.getRegistration('/');
  return (await registration?.pushManager?.getSubscription()) ?? null;
}

export async function pushState(): Promise<PushState> {
  if (pushSupport() !== 'supported') return 'off';
  try {
    if (!(serverKey ?? await fetchKey()).enabled) return 'unavailable';
  } catch {
    return 'unavailable';
  }
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && await currentSubscription() ? 'on' : 'off';
}

/** Calls back when this page turns push on or off. */
export function onPushChange(listener: () => void) {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}

const changed = () => window.dispatchEvent(new Event(CHANGED));

function urlBase64ToUint8Array(value: string) {
  const base64 = (value + '='.repeat((4 - (value.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function sameKey(subscription: PushSubscription, key: Uint8Array) {
  const old = subscription.options.applicationServerKey;
  if (!old) return true; // not told by this browser: keep what there is
  const bytes = new Uint8Array(old);
  return bytes.length === key.length && bytes.every((b, i) => b === key[i]);
}

/** Subscribes with the server's key (replacing a subscription made with another) and tells the server. */
async function subscribe(publicKey: string, started: number) {
  await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  const registration = await navigator.serviceWorker.ready;
  const key = urlBase64ToUint8Array(publicKey);
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !sameKey(subscription, key)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  if (started !== epoch) return;
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  if (started !== epoch) {
    await subscription.unsubscribe();
    return;
  }
  try {
    await send<void>('POST', SUBSCRIPTIONS, subscription.toJSON());
  } catch (e) {
    // The server does not know this device, so do not show it as on.
    await subscription.unsubscribe();
    throw e;
  }
  if (started !== epoch) await subscription.unsubscribe();
}

/** Call only from a click: it asks the browser for permission. */
export async function enablePush(): Promise<void> {
  if (pushSupport() !== 'supported') return;
  const started = epoch;
  // First, before anything is awaited, so the browser still sees the click.
  const permission = await Notification.requestPermission();
  try {
    if (permission !== 'granted') return;
    const server = serverKey ?? await fetchKey();
    if (server.enabled) await subscribe(server.publicKey, started);
  } finally {
    changed();
  }
}

/** On app start for a signed-in person: endpoints can change, and a shared device moves to who is signed in now. */
export async function syncPush(): Promise<void> {
  if (pushSupport() !== 'supported' || Notification.permission !== 'granted') return;
  const started = epoch;
  if (!await currentSubscription()) return;
  const server = await fetchKey();
  if (!server.enabled || started !== epoch) return;
  try {
    await subscribe(server.publicKey, started);
  } finally {
    changed();
  }
}

async function forget() {
  const subscription = await currentSubscription();
  if (!subscription) return;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 2_000);
  try {
    // Plain fetch: api() would leave for the login page on a 401, before the unsubscribe below.
    await fetch('/api' + SUBSCRIPTIONS, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }), signal: abort.signal, keepalive: true,
    });
  } catch { /* offline or slow: unsubscribing still stops the messages */ } finally {
    clearTimeout(timer);
  }
  await subscription.unsubscribe();
}

/** Turns push off for this device; also run before sign-out. Never rejects, and gives up after a few seconds. */
export async function disablePush(): Promise<void> {
  epoch++;
  await Promise.race([
    forget().catch(() => { /* never stands in the way of signing out */ }),
    new Promise<void>((done) => setTimeout(done, 4_000)),
  ]);
  if (typeof window !== 'undefined') changed();
}
