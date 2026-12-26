import { send } from '@/common/api/client';
import { currentAccount } from '@/features/account/api/accountApi';
import { createLanguageSync } from '../model/pendingLanguage';
import type { FarmerProfile } from '../model/types';

/** The farmer using the app. 404 until a profile exists. */
export const mePath = '/me';

/** Pages that show the farmer listen for this, so a saved profile shows everywhere at once. */
export const FARMER_CHANGED = 'farmer-changed';

function announce(profile: FarmerProfile) {
  window.dispatchEvent(new Event(FARMER_CHANGED));
  return profile;
}

/** Saves only the language, as chosen with the switch in the header. */
export const saveLanguage = (language: 'en' | 'pa') => send<FarmerProfile>('PUT', `${mePath}/language`, { language });

/** The header switch's saves, tried again until they reach the profile. */
export const languageSync = createLanguageSync(() => window.localStorage, async (language, account) => {
  // Asked first: another tab may have signed in as someone else, and the save goes by the session cookie.
  if ((await currentAccount()).id !== account) throw new Error('another account is signed in');
  await saveLanguage(language);
});

export const updateMe = (body: unknown) => send<FarmerProfile>('PUT', mePath, body).then(announce);
