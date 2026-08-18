import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { Session } from '../session/index.js';
import { LoanService } from './loan.service.js';
import {
  loanListHtml,
  mockLoanRenewalResults,
  mockLoans,
  renewAllHtml,
  renewalRejectedHtml,
  renewalSuccessHtml,
  sessionExpiredHtml,
} from './loan.mocks.js';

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

  describe('renewLoan', () => {
    it('returns true when the renewal request succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(renewalSuccessHtml));

      const renewed = await loanService.renewLoan(sessionWith(http), mockLoans[0]);

      expect(renewed).toBe(true);
      expect(http.get).toHaveBeenCalledWith(mockLoans[0].renewalHref);
    });

    it('returns false when the server rejects the renewal', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(renewalRejectedHtml));

      const renewed = await loanService.renewLoan(sessionWith(http), mockLoans[0]);

      expect(renewed).toBe(false);
    });

    it('returns false without a request when the loan has no renewal link', async () => {
      const http = mock<AxiosInstance>();

      const renewed = await loanService.renewLoan(sessionWith(http), mockLoans[1]);

      expect(renewed).toBe(false);
      expect(http.get).not.toHaveBeenCalled();
    });
  });

  describe('renewLoanOrFail', () => {
    it('resolves when the renewal succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(renewalSuccessHtml));

      await expect(
        loanService.renewLoanOrFail(sessionWith(http), mockLoans[0]),
      ).resolves.toBeUndefined();
    });

    it('throws a descriptive error when the renewal fails', async () => {
      const http = mock<AxiosInstance>();

      await expect(loanService.renewLoanOrFail(sessionWith(http), mockLoans[1])).rejects.toThrow(
        `Failed to renew loan "${mockLoans[1].title}"`,
      );
    });
  });

  describe('renewAllLoans', () => {
    it('returns the per-loan renewal results', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(renewAllHtml));

      const results = await loanService.renewAllLoans(sessionWith(http));

      expect(results).toEqual(mockLoanRenewalResults);
      expect(http.get).toHaveBeenCalledWith(
        'userAccount.do?methodToCall=renewalPossible&renewal=account',
      );
    });
  });
});
