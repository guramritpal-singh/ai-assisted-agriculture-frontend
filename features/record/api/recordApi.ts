import { api, send } from '@/common/api/client';
import type { Feedback, Harvest, Observation } from '../model/types';

export const observationsPath = (cycleId: string) => `/crop-cycles/${cycleId}/observations`;
export const waitingReviewsPath = '/reviews/waiting';
export const outcomePath = (cycleId: string) => `/crop-cycles/${cycleId}/outcome`;

/** A photo and/or note; multipart, so it does not go through send(). */
export const addObservation = (cycleId: string, body: FormData) =>
  api<Observation>(observationsPath(cycleId), { method: 'POST', body });
export const reviewDiagnosis = (diagnosisId: string, body: unknown) => send('POST', `/diagnoses/${diagnosisId}/review`, body);
export const giveFeedback = (recommendationId: string, body: Feedback | Omit<Feedback, 'comment'>) =>
  send<Feedback>('PUT', `/recommendations/${recommendationId}/feedback`, body);
export const saveHarvest = (cycleId: string, body: unknown) => send<Harvest>('PUT', outcomePath(cycleId), body);
