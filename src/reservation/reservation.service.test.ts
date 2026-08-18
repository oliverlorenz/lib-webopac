import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { Session } from '../session/index.js';
import { ReservationService } from './reservation.service.js';
import { mockReservations, reservationListHtml, sessionExpiredHtml } from './reservation.mocks.js';

function htmlResponse(data: string): AxiosResponse<string> {
  return { data } as AxiosResponse<string>;
}

function sessionWith(http: AxiosInstance): Session {
  return { http, csId: 'test-cs-id' };
}

const reservationService = ReservationService.createInstance();

describe('ReservationService', () => {
  describe('getReservations', () => {
    it('returns the parsed reservations on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(reservationListHtml));

      const reservations = await reservationService.getReservations(sessionWith(http));

      expect(reservations).toEqual(mockReservations);
    });

    it('returns undefined when the session is no longer valid', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(sessionExpiredHtml));

      const reservations = await reservationService.getReservations(sessionWith(http));

      expect(reservations).toBeUndefined();
    });
  });

  describe('getReservationsOrFail', () => {
    it('returns the reservations on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(reservationListHtml));

      const reservations = await reservationService.getReservationsOrFail(sessionWith(http));

      expect(reservations).toEqual(mockReservations);
    });

    it('throws a descriptive error when the session is no longer valid', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(sessionExpiredHtml));

      await expect(reservationService.getReservationsOrFail(sessionWith(http))).rejects.toThrow(
        'session is no longer valid',
      );
    });
  });
});
