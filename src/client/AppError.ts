import { AxiosError, isAxiosError } from 'axios';

/** What went wrong, in terms a screen can act on: which state to show, whether retrying can help. */
export type AppErrorKind = 'offline' | 'timeout' | 'notFound' | 'server' | 'unknown';

/** The one error type the client lets out. Screens and services never see a library's error. */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  /** The HTTP status, when the server answered. */
  readonly status?: number;
  /** The original error, for logging. */
  readonly cause?: unknown;

  constructor(kind: AppErrorKind, message: string, options: { status?: number; cause?: unknown } = {}) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.status = options.status;
    this.cause = options.cause;
  }
}

/** Turns whatever a request threw into an AppError. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (!isAxiosError(error)) return new AppError('unknown', 'The request failed.', { cause: error });

  // The client sets `clarifyTimeoutError`, so a timeout is ETIMEDOUT and ECONNABORTED only means aborted.
  if (error.code === AxiosError.ETIMEDOUT)
    return new AppError('timeout', 'The server took too long to answer.', { cause: error });

  const status = error.response?.status;
  if (status === undefined) {
    if (error.code === AxiosError.ERR_CANCELED || error.code === AxiosError.ECONNABORTED) {
      return new AppError('unknown', 'The request was cancelled.', { cause: error });
    }
    // No answer at all: the device is offline or the server can't be reached.
    return new AppError('offline', 'The server could not be reached.', { cause: error });
  }
  if (status === 404) return new AppError('notFound', 'Not found.', { status, cause: error });
  if (status >= 500) return new AppError('server', 'The server had a problem.', { status, cause: error });
  return new AppError('unknown', `The request failed with status ${status}.`, { status, cause: error });
}
