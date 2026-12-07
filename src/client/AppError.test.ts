import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { AppError, toAppError } from './AppError';

const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;

/** An Axios error with a code and no response: the request never got an answer. */
function noAnswer(code: string) {
  return new AxiosError('Request failed', code, config, {});
}

/** An Axios error for a server answer with this status, with the code Axios gives it. */
function answered(status: number) {
  const response = { status, statusText: '', data: null, headers: {}, config } as AxiosResponse;
  const code = status < 500 ? AxiosError.ERR_BAD_REQUEST : AxiosError.ERR_BAD_RESPONSE;
  return new AxiosError(`Request failed with status ${status}`, code, config, {}, response);
}

function expectAppError(input: unknown, kind: AppError['kind'], status?: number) {
  const error = toAppError(input);
  expect(error).toBeInstanceOf(AppError);
  expect(error.kind).toBe(kind);
  expect(error.status).toBe(status);
  expect(error.cause).toBe(input);
}

describe('toAppError', () => {
  it('maps a timeout to `timeout`', () => {
    expectAppError(noAnswer(AxiosError.ETIMEDOUT), 'timeout');
  });

  it('maps a request with no response to `offline`', () => {
    expectAppError(noAnswer('ERR_NETWORK'), 'offline');
  });

  it('maps a cancelled request to `unknown`', () => {
    expectAppError(noAnswer(AxiosError.ERR_CANCELED), 'unknown');
  });

  it('maps an aborted request to `unknown`, not `timeout`', () => {
    expectAppError(noAnswer(AxiosError.ECONNABORTED), 'unknown');
  });

  it('maps a 404 to `notFound`', () => {
    expectAppError(answered(404), 'notFound', 404);
  });

  it('maps a 5xx to `server`', () => {
    expectAppError(answered(503), 'server', 503);
  });

  it('maps any other status to `unknown` with its status', () => {
    expectAppError(answered(400), 'unknown', 400);
  });

  it('maps a non-Axios error to `unknown` and keeps it as the cause', () => {
    expectAppError(new Error('boom'), 'unknown');
  });

  it('passes an AppError through unchanged', () => {
    const error = new AppError('notFound', 'Not found.', { status: 404 });
    expect(toAppError(error)).toBe(error);
  });
});
