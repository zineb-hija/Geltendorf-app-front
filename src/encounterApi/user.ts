import { encounterApi } from '../config';
import { createFetchWithTimeout } from '../helpers/fetchWithTimeout';
import { TIMEOUT_CONFIG } from '../config/timeoutConfig';
import appJson from '../../app.json';
import { secrets, namespace } from '../config/secrets';
import { CreateUserData, UpdateUserData, User } from '../types';
import { parseUser } from '../jsonValidation';

const url = encounterApi.serverUrl + encounterApi.version + encounterApi.user;

export const createUserAsync = async (userData: CreateUserData): Promise<string | undefined> => {
  // https://stackoverflow.com/a/40782729
  const body = new FormData();

  body.append('app_origin', appJson.expo.slug);
  body.append('birth_date', userData.birthDate);
  body.append('first_name', userData.firstName);
  body.append('last_name', userData.lastName);
  body.append('phone', userData.phone);

  body.append('image', {
    // @ts-expect-error FormData types are not correct in our setting
    uri: userData.imageUri,
    type: 'image/jpg',
    name: 'image.jpg'
  });

  try {
    const authToken = secrets[namespace]?.directToken;
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    // Debug log: request
    console.log('📡 Weiter tap - Request', {
      url,
      method: 'POST',
      headers,
      body: {
        app_origin: appJson.expo.slug,
        birth_date: userData.birthDate,
        first_name: userData.firstName,
        last_name: userData.lastName,
        phone: userData.phone,
        image: !!userData.imageUri ? '[binary image]' : null
      }
    });

    const fetchWithTimeout = createFetchWithTimeout(TIMEOUT_CONFIG.HTTP.UPLOAD_TIMEOUT);
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      body,
      headers
    });
    const text = await response.text();
    // Debug log: response snapshot
    console.log('📡 Weiter tap - Response', { status: response.status, ok: response.ok, body: text?.slice(0, 2048) });
    const json = (() => { try { return JSON.parse(text); } catch { return undefined; } })();
    const status = response.status;
    const ok = response.ok;

    if (ok && status === 201 && typeof json?.user_id === 'string') {
      return json.user_id;
    }

    return;
  } catch (e) {
    // Swallow and surface undefined to caller; log minimal context
    console.log('Encounter createUserAsync failed:', (e as Error)?.message, url);
    return;
  }
};

export const updateUserAsync = async (userData: UpdateUserData): Promise<string | undefined> => {
  // https://stackoverflow.com/a/40782729
  const body = new FormData();

  body.append('app_origin', appJson.expo.slug);
  body.append('birth_date', userData.birthDate);
  body.append('first_name', userData.firstName);
  body.append('last_name', userData.lastName);
  body.append('phone', userData.phone);
  body.append('user_id', userData.userId);

  // only update if we have a new image
  if (userData.imageUri) {
    body.append('image', {
      // @ts-expect-error FormData types are not correct in our setting
      uri: userData.imageUri,
      type: 'image/jpg',
      name: 'image.jpg'
    });
  }

  try {
    const authToken = secrets[namespace]?.directToken;
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    console.log('📡 Update user - Request', {
      url,
      method: 'PUT',
      headers,
      body: {
        app_origin: appJson.expo.slug,
        birth_date: userData.birthDate,
        first_name: userData.firstName,
        last_name: userData.lastName,
        phone: userData.phone,
        user_id: userData.userId,
        image: !!userData.imageUri ? '[binary image]' : null
      }
    });

    const fetchWithTimeout = createFetchWithTimeout(TIMEOUT_CONFIG.HTTP.UPLOAD_TIMEOUT);
    const response = await fetchWithTimeout(url, {
      method: 'PUT',
      body,
      headers
    });
    const text = await response.text();
    console.log('📡 Update user - Response', { status: response.status, ok: response.ok, body: text?.slice(0, 2048) });
    const json = (() => { try { return JSON.parse(text); } catch { return undefined; } })();
    const status = response.status;
    const ok = response.ok;

    if (ok && status === 200 && typeof json?.user_id === 'string') {
      return json.user_id;
    }

    return;
  } catch (e) {
    console.log('Encounter updateUserAsync failed:', (e as Error)?.message, url);
    return;
  }
};

export const getUserAsync = async (userId: string): Promise<User | undefined> => {
  try {
    const fetchWithTimeout = createFetchWithTimeout(TIMEOUT_CONFIG.HTTP.DEFAULT_TIMEOUT);
    const requestUrl = `${url}?user_id=${userId}`;
    const authToken = secrets[namespace]?.directToken;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    console.log('📡 Get user - Request', { url: requestUrl, method: 'GET', headers });

    const response = await fetchWithTimeout(requestUrl, {
      method: 'GET',
      headers
    });
    const text = await response.text();
    console.log('📡 Get user - Response', { status: response.status, ok: response.ok, body: text?.slice(0, 2048) });
    const json = (() => { try { return JSON.parse(text); } catch { return undefined; } })();
    const status = response.status;
    const ok = response.ok;

    if (ok && status === 200) {
      const user = parseUser(json);

      if (!user) {
        return;
      }

      return user;
    }
  } catch (e) {
    console.log('Encounter getUserAsync failed:', (e as Error)?.message, url);
    return;
  }
};
