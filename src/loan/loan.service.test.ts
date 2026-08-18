import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { Session } from '../session/index.js';
import { LoanService } from './loan.service.js';
import { loanListHtml, mockLoans, sessionExpiredHtml } from './loan.mocks.js';

function htmlResponse(data: string): AxiosResponse<string> {
  return { data } as AxiosResponse<string>;
}

function sessionWith(http: AxiosInstance): Session {
  return { http, csId: 'test-cs-id' };
}

const loanService = LoanService.createInstance();

describe('LoanService', () => {
  describe('getLoans', () => {
    it('returns the parsed loans on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(loanListHtml));

      const loans = await loanService.getLoans(sessionWith(http));

      expect(loans).toEqual(mockLoans);
    });

    it('returns undefined when the session is no longer valid', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(sessionExpiredHtml));

      const loans = await loanService.getLoans(sessionWith(http));

      expect(loans).toBeUndefined();
    });
  });

  describe('getLoansOrFail', () => {
    it('returns the loans on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(loanListHtml));

      const loans = await loanService.getLoansOrFail(sessionWith(http));

      expect(loans).toEqual(mockLoans);
    });

    it('throws a descriptive error when the session is no longer valid', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(sessionExpiredHtml));

      await expect(loanService.getLoansOrFail(sessionWith(http))).rejects.toThrow(
        'session is no longer valid',
      );
    });
  });
});
