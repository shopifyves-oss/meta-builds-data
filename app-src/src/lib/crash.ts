// Доклади за сривове (Sentry). Изключено, докато SENTRY_DSN в config.ts е празен.
// Изпраща само технически данни за грешката — без имена на герои или лични данни.
import * as Sentry from '@sentry/react-native';
import { SENTRY_DSN } from '../config';

let on = false;
export function initCrashReporting() {
  if (!SENTRY_DSN || on) return;
  try {
    Sentry.init({
      dsn: SENTRY_DSN,
      sendDefaultPii: false,
      tracesSampleRate: 0,
      enableAutoSessionTracking: true,
      beforeBreadcrumb: (b) => (b.category === 'console' ? null : b), // без конзолни логове
    });
    on = true;
  } catch {}
}
export function reportError(e: unknown, context?: Record<string, unknown>) {
  if (!on) return;
  try { Sentry.captureException(e, context ? { extra: context } : undefined); } catch {}
}
export const crashReportingEnabled = () => on;
