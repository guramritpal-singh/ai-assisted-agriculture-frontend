import { send } from '@/common/api/client';
import type { FarmerProfile } from '../model/types';

/** The farmer using the app. 404 until a profile exists. */
export const mePath = '/me';

/** Pages that show the farmer listen for this, so a saved profile shows everywhere at once. */
export const FARMER_CHANGED = 'farmer-changed';

function announce(profile: FarmerProfile) {
  window.dispatchEvent(new Event(FARMER_CHANGED));
  return profile;
}

export const createFarmer = (body: unknown) => send<FarmerProfile>('POST', '/farmers', body).then(announce);
export const updateMe = (body: unknown) => send<FarmerProfile>('PUT', mePath, body).then(announce);
