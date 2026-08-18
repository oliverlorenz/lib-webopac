import { describe, expect, it } from 'vitest';
import { createWebOpacHttpClient } from './web-opac-http-client.js';

describe('createWebOpacHttpClient', () => {
  it('creates an axios instance configured with the given base URL', () => {
    const baseUrl = 'https://opac.example.com/webOPACClient/';

    const http = createWebOpacHttpClient(baseUrl);

    expect(http.defaults.baseURL).toBe(baseUrl);
    expect(http.defaults.withCredentials).toBe(true);
  });
});
