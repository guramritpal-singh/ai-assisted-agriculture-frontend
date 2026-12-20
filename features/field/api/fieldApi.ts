import { send } from '@/common/api/client';
import type { Plot } from '../model/types';

export const plotsPath = '/plots';

export const addPlot = (body: unknown) => send<Plot>('POST', '/plots', body);
