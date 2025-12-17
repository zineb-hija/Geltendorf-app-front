import { useEffect, useState } from 'react';
import { fetchWithTimeout, isOkResponse } from '../helpers/fetchWithTimeout';

type Options = {
  timeoutMs?: number;
};

export function useEndpointReachability(uri?: string, options?: Options) {
  const [reachable, setReachable] = useState<boolean | undefined>(undefined);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!uri) {
        setReachable(false);
        return;
      }
      try {
        setChecking(true);
        setError(undefined);
        // Try HEAD first (fast), then GET if needed
        const head = await fetchWithTimeout(uri, { method: 'HEAD', timeout: options?.timeoutMs ?? 8000 }, 1).catch(
          () => undefined
        );
        if (!cancelled && isOkResponse(head)) {
          setReachable(true);
          return;
        }
        const get = await fetchWithTimeout(uri, { method: 'GET', timeout: options?.timeoutMs ?? 10000 }, 1).catch(
          () => undefined
        );
        if (!cancelled) setReachable(isOkResponse(get));
      } catch (e: any) {
        if (!cancelled) {
          setReachable(false);
          setError(e instanceof Error ? e : new Error('Unbekannter Fehler'));
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [uri, options?.timeoutMs]);

  return { reachable, checking, error } as const;
}
