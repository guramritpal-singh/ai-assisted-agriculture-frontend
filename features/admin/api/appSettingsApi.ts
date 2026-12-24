import { send } from '@/common/api/client';
import type { AppSetting, AppSettingKey } from '../model/types';

/** Admins only. */
export const appSettingsPath = '/admin/settings';
export const saveAppSetting = (key: AppSettingKey, value: string) =>
  send<AppSetting[]>('PUT', appSettingsPath, { [key]: value });
