import { useContext, useState } from 'react';
import { useQuery } from 'react-apollo';

import { ConsulClient } from '../ConsulClient';
import { OParlClient } from '../OParlClient';
import { SettingsContext } from '../SettingsProvider';

export const useOParlQuery: typeof useQuery = (query, options) => {
  const { globalSettings } = useContext(SettingsContext);
  const uri = globalSettings?.settings?.oParl?.uri;
  const [client] = useState(() => (uri ? OParlClient(uri) : undefined));

  const result = useQuery(query, {
    client,
    fetchPolicy: 'network-only',
    skip: !uri || options?.skip,
    ...options
  });

  // warn only once per session to avoid log spam
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g: any = global as any;
  if (!g.__OPARL_WARNED_MISSING_URI) g.__OPARL_WARNED_MISSING_URI = false;

  if (!uri) {
    if (!g.__OPARL_WARNED_MISSING_URI) {
      console.warn('⚠️ OParl endpoint is not configured in globalSettings');
      g.__OPARL_WARNED_MISSING_URI = true;
    }
    return {
      ...result,
      loading: false,
      error: result.error ?? new Error('OParl-Datenquelle ist nicht konfiguriert'),
      data: undefined
    } as typeof result;
  }

  return result;
};

export const useBBBusQuery: typeof useQuery = (query, options) => {
  const { globalSettings } = useContext(SettingsContext);
  const [client] = useState(OParlClient(globalSettings?.settings?.busBb?.uri));

  return useQuery(query, { client, fetchPolicy: 'network-only', ...options });
};

export const useConsulQuery: typeof useQuery = (query, options) => {
  return useQuery(query, { client: ConsulClient, fetchPolicy: 'network-only', ...options });
};
