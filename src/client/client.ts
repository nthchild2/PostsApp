import { create } from 'axios';
import { toAppError } from './AppError';

export type ClientOptions = {
  baseURL: string;
  /** Milliseconds before a request fails with a `timeout` AppError. */
  timeout?: number;
};

/** Query-string values. An array repeats the key: `{ id: [1, 3] }` sends `id=1&id=3`. */
export type QueryParams = Record<string, string | number | boolean | readonly (string | number)[] | undefined>;

/**
 * Makes HTTP requests. The only code that knows the app uses Axios: callers get
 * the response body or an AppError, never an Axios response or error.
 */
export function createClient({ baseURL, timeout = 10_000 }: ClientOptions) {
  const http = create({
    baseURL,
    timeout,
    // Report timeouts as ETIMEDOUT, so they can be told apart from aborted requests.
    transitional: { clarifyTimeoutError: true },
    // Repeat a key for each array item (id=1&id=3), the form JSONPlaceholder reads, not id[]=1.
    paramsSerializer: { indexes: null },
  });
  http.interceptors.response.use(undefined, (error) => Promise.reject(toAppError(error)));

  return {
    /** GETs `path` and resolves with the response body. Rejects with an AppError. */
    get: <T>(path: string, params?: QueryParams): Promise<T> =>
      http.get<T>(path, { params }).then((response) => response.data),
  };
}

/** What a service needs from a client. A fake only has to provide these methods. */
export type Client = ReturnType<typeof createClient>;
