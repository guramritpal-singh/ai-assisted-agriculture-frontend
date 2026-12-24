import { api, send } from '@/common/api/client';
import type {
  AiDraft, AiSettings, AiWeather, AiWeatherDecision, AiWeatherRun, Feedback, Harvest, Observation, ReviewRequest,
} from '../model/types';

export const observationsPath = (cycleId: string) => `/crop-cycles/${cycleId}/observations`;
export const waitingReviewsPath = '/reviews/waiting';
export const repliedReviewsPath = '/reviews/replied';
export const aiSettingsPath = '/expert/ai-settings';
export const aiWeatherPath = '/expert/ai-weather';
export const outcomePath = (cycleId: string) => `/crop-cycles/${cycleId}/outcome`;

/** A photo and/or note; multipart, so it does not go through send(). */
export const addObservation = (cycleId: string, body: FormData) =>
  api<Observation>(observationsPath(cycleId), { method: 'POST', body });
export const reviewDiagnosis = (diagnosisId: string, body: ReviewRequest) => send('POST', `/diagnoses/${diagnosisId}/review`, body);
/** The follow-up tasks an answer made. */
export const followUpTasksPath = (diagnosisId: string) => `/diagnoses/${diagnosisId}/follow-up-tasks`;
/** Admins only; experts read the settings at aiSettingsPath. */
export const saveAiSettings = (body: Pick<AiSettings, 'mode' | 'holdChemicals'>) =>
  send<AiSettings>('PUT', '/admin/ai-settings', body);
export const loadAiWeather = () => api<AiWeather>(aiWeatherPath);
export const approveAiWeather = (id: number) =>
  api<AiWeatherDecision>(`${aiWeatherPath}/${id}/approve`, { method: 'POST' });
/** Rejects a waiting notice, or takes down one farmers are seeing. */
export const rejectAiWeather = (id: number, reason?: string) =>
  send<AiWeatherDecision>('POST', `${aiWeatherPath}/${id}/reject`, reason ? { reason } : {});
/** Admins only. */
export const runAiWeather = () => api<AiWeatherRun>('/admin/ai-weather/run', { method: 'POST' });
/** Puts a query back in the AI's queue. */
export const retryAiDraft = (diagnosisId: string) =>
  api<AiDraft>(`/expert/ai-drafts/${diagnosisId}/retry`, { method: 'POST' });
export const giveFeedback = (recommendationId: string, body: Feedback | Omit<Feedback, 'comment'>) =>
  send<Feedback>('PUT', `/recommendations/${recommendationId}/feedback`, body);
export const saveHarvest = (cycleId: string, body: unknown) => send<Harvest>('PUT', outcomePath(cycleId), body);
