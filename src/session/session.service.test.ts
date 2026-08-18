import { describe, expect, it, vi } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import { createWebOpacHttpClient } from '../http/index.js';
import { SessionService } from './session.service.js';
import { mockCredentials } from './session.mocks.js';

vi.mock('../http/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../http/index.js')>();
  return {
    ...actual,
    createWebOpacHttpClient: vi.fn(),
  };
});

const mockedCreateWebOpacHttpClient = vi.mocked(createWebOpacHttpClient);

function htmlResponse(data: string): AxiosResponse<string> {
  return { data } as AxiosResponse<string>;
}

const baseUrl = 'https://opac.example.com/webOPACClient/';
const sessionService = SessionService.createInstance(baseUrl);

describe('SessionService', () => {
  describe('login', () => {
    it('returns a session containing the extracted CSId when login succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse('<input name="CSId" value="abc123" />'));
      http.post.mockResolvedValue(htmlResponse('<div>Willkommen</div>'));
      mockedCreateWebOpacHttpClient.mockReturnValue(http);

      const session = await sessionService.login(mockCredentials);

      expect(session).toEqual({ http, csId: 'abc123' });
    });

    it('returns undefined when the login page has no CSId token', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse('<div>no token here</div>'));
      mockedCreateWebOpacHttpClient.mockReturnValue(http);

      const session = await sessionService.login(mockCredentials);

      expect(session).toBeUndefined();
      expect(http.post).not.toHaveBeenCalled();
    });

    it('returns undefined when the server responds with a login error', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse('<input name="CSId" value="abc123" />'));
      http.post.mockResolvedValue(htmlResponse('<div class="error">Falsche Zugangsdaten</div>'));
      mockedCreateWebOpacHttpClient.mockReturnValue(http);

      const session = await sessionService.login(mockCredentials);

      expect(session).toBeUndefined();
    });
  });

  describe('loginOrFail', () => {
    it('returns the session when login succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse('<input name="CSId" value="abc123" />'));
      http.post.mockResolvedValue(htmlResponse('<div>Willkommen</div>'));
      mockedCreateWebOpacHttpClient.mockReturnValue(http);

      const session = await sessionService.loginOrFail(mockCredentials);

      expect(session).toEqual({ http, csId: 'abc123' });
    });

    it('throws a descriptive error when login fails', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse('<div>no token here</div>'));
      mockedCreateWebOpacHttpClient.mockReturnValue(http);

      await expect(sessionService.loginOrFail(mockCredentials)).rejects.toThrow('Failed to log in');
    });
  });
});
