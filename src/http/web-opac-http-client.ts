import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

export function createWebOpacHttpClient(baseUrl: string): AxiosInstance {
  return wrapper(
    axios.create({
      baseURL: baseUrl,
      jar: new CookieJar(),
      withCredentials: true,
    }),
  );
}
