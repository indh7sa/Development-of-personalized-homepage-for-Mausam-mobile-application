export type WeatherErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'API_ERROR'
  | 'INVALID_RESPONSE';

/**
 * Structured error thrown by MAUSAM network and API services.
 */
export class WeatherServiceError extends Error {
  readonly code: WeatherErrorCode;
  readonly statusCode?: number;
  readonly translationKey: string;
  readonly translationParams?: Record<string, string | number>;

  constructor(
    code: WeatherErrorCode,
    message: string,
    statusCode?: number,
    translationKey?: string,
    translationParams?: Record<string, string | number>,
  ) {
    super(message);
    this.name = 'WeatherServiceError';
    this.code = code;
    this.statusCode = statusCode;
    this.translationKey =
      translationKey ??
      (code === 'TIMEOUT'
        ? 'errors.timeout'
        : code === 'NETWORK_ERROR'
          ? 'errors.network'
          : code === 'API_ERROR'
            ? 'errors.apiStatus'
            : 'errors.invalidResponse');
    this.translationParams = translationParams;
  }
}

export interface FetchJsonOptions {
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  signal?: AbortSignal;
}

/**
 * Fetches JSON from an endpoint with timeout, abort support, and consistent error mapping.
 */
export async function fetchJsonWithTimeout<T>(
  url: string,
  options: FetchJsonOptions = {},
): Promise<T> {
  const { timeoutMs = 10000, fetchFn = fetch, signal } = options;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort();
  };

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchFn(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new WeatherServiceError(
        'API_ERROR',
        `Weather service responded with status ${response.status}.`,
        response.status,
        'errors.apiStatus',
        { status: response.status },
      );
    }

    let data: T;
    try {
      data = (await response.json()) as T;
    } catch {
      throw new WeatherServiceError(
        'INVALID_RESPONSE',
        'Received a malformed response from the weather service.',
      );
    }

    if (!data || typeof data !== 'object') {
      throw new WeatherServiceError(
        'INVALID_RESPONSE',
        'Received an unexpected response format from the weather service.',
      );
    }

    return data;
  } catch (error) {
    if (error instanceof WeatherServiceError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      if (timedOut) {
        throw new WeatherServiceError(
          'TIMEOUT',
          'The weather request timed out. Please check your connection and retry.',
        );
      }
      throw error;
    }

    throw new WeatherServiceError(
      'NETWORK_ERROR',
      'Unable to reach the weather service. Check your internet connection and try again.',
    );
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
