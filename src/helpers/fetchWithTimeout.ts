export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export const createFetchWithTimeout = (timeoutMs: number, baseFetch: FetchLike = fetch as unknown as FetchLike): FetchLike => {
  return (input: RequestInfo | URL, init?: RequestInit) => {
    if (timeoutMs <= 0) return baseFetch(input, init);

    // AbortController is available in modern React Native; fall back gracefully if missing
    const Controller: typeof AbortController | undefined = (global as any).AbortController;
    if (!Controller) {
      return baseFetch(input, init);
    }

    const controller = new Controller();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    const nextInit: RequestInit = { ...(init || {}), signal: controller.signal } as RequestInit;

    return baseFetch(input, nextInit)
      .finally(() => clearTimeout(id));
  };
};

export default createFetchWithTimeout;
export async function fetchWithTimeout(input: RequestInfo, init?: RequestInit & { timeout?: number }, retries = 1) {
  const timeout = init?.timeout ?? 8000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  const finalInit: RequestInit = { ...(init || {}), signal: controller.signal };

  try {
    const resp = await fetch(input, finalInit);
    clearTimeout(id);
    return resp;
  } catch (err) {
    clearTimeout(id);
    if (retries > 0) {
      // small backoff
      await new Promise((r) => setTimeout(r, 300));
      return fetchWithTimeout(input, init, retries - 1);
    }
    throw err;
  }
}

export function isOkResponse(resp?: Response | null) {
  return !!(resp && resp.ok && resp.status >= 200 && resp.status < 400);
}
