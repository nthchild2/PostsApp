import type { AppErrorKind } from '@/client';
import type { IconName } from '@/components/Icon';

/**
 * What EmptyState says when a list fails to load, by what went wrong. Offline gets its own icon and
 * wording; it's a kind of error, and reconnecting refetches by itself (UX §7).
 */
export function errorCopy(kind: AppErrorKind, what: string): { icon: IconName; title: string; message: string } {
  if (kind === 'offline') {
    return { icon: 'offline', title: "You're offline", message: 'Check your connection and try again.' };
  }
  const message = {
    timeout: 'The server took too long to answer.',
    server: 'The server had a problem. Try again in a moment.',
    notFound: 'The server couldn’t find them.',
    unknown: 'Something went wrong.',
  }[kind];
  return { icon: 'error', title: `Couldn’t load ${what}`, message };
}
