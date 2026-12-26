// A farmer's language switch that the profile does not have yet, kept in this browser until a save succeeds.
// The profile decides the language of pushes and new notifications, so a failed save is tried again.

type Language = 'en' | 'pa';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type Pending = { account: number; language: Language };

const KEY = 'pending-language';

/**
 * storage is asked for on every use, as even reaching localStorage can throw (private mode); then a switch is saved
 * once, and nothing is remembered. save must reject unless the language reached that account's profile.
 */
export function createLanguageSync(storage: () => Store, save: (language: Language, account: number) => Promise<unknown>) {
  let signedIn = 0;
  let running = false;
  // Asked to save while a save was under way.
  let again = false;

  const read = (): string | null => {
    try { return storage().getItem(KEY); } catch { return null; }
  };
  const forget = () => {
    try { storage().removeItem(KEY); } catch { /* storage cannot be used */ }
  };

  /** What waits to be saved for this account. A choice made under another account is dropped, never applied. */
  const entry = (account: number): { raw: string; language: Language } | null => {
    const raw = read();
    if (raw === null) return null;
    try {
      const p = JSON.parse(raw) as Pending;
      if (p.account === account && (p.language === 'en' || p.language === 'pa')) return { raw, language: p.language };
    } catch { /* not ours to read: dropped below */ }
    forget();
    return null;
  };

  /**
   * Saves what waits, if anything. One save at a time, so that the last choice is also the last to reach the server;
   * a failure is tried again only if something was asked for meanwhile.
   */
  const flush = async (account: number): Promise<void> => {
    signedIn = account;
    if (running) {
      again = true;
      return;
    }
    running = true;
    try {
      for (let next = entry(signedIn); next; next = entry(signedIn)) {
        again = false;
        try {
          await save(next.language, signedIn);
        } catch {
          if (!again && read() === next.raw) return;
          continue;
        }
        // Not if a newer choice was made while this one was being saved: that one is saved next.
        if (read() === next.raw) {
          forget();
          return;
        }
      }
    } finally {
      running = false;
    }
  };

  const pendingFor = (account: number): Language | null => entry(account)?.language ?? null;

  /** A switch just made: remembered until saved. */
  const choose = (account: number, language: Language): Promise<void> => {
    try {
      // The stamp tells this choice from an earlier one of the same language.
      storage().setItem(KEY, JSON.stringify({ account, language, at: `${Date.now()}-${Math.random()}` }));
    } catch {
      forget();
      return save(language, account).then(() => {}, () => { /* the cookie still holds it in this browser */ });
    }
    return flush(account);
  };

  return {
    flush,
    forget,
    pendingFor,
    choose,
    /**
     * The language to show an account that just signed in, null for the one on screen. One picked on the sign-in
     * screen is the newest choice, and is saved to the profile; after it comes a switch still waiting to be saved,
     * then the profile's. Only for a farmer: staff cannot save a language, so what their account holds is the default
     * and not their choice, and the screen stays as it is.
     */
    atSignIn(account: { id: number; role: string; language?: string | null }, picked?: Language): Language | null {
      if (account.role !== 'farmer') return null;
      const profile = account.language === 'en' || account.language === 'pa' ? account.language : null;
      if (!picked) return pendingFor(account.id) ?? profile;
      if (picked === profile) forget();
      else void choose(account.id, picked);
      return picked;
    },
  };
}
