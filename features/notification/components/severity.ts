import type { Severity } from '../api';

/** The app's alert colours for a notification's severity. */
export const severityClass = (severity: Severity) =>
  severity === 'danger' ? 'alert-urgent' : severity === 'warning' ? 'alert-warning' : 'alert-info';
