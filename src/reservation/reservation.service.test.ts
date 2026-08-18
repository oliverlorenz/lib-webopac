import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { Session } from '../session/index.js';
import { ReservationService } from './reservation.service.js';
import {
  cancellationRejectedHtml,
  cancellationSuccessHtml,
  mockReservations,
  reservationListHtml,
  sessionExpiredHtml,
} from './reservation.mocks.js';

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

  describe('cancelReservation', () => {
    it('returns true when the cancellation request succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(cancellationSuccessHtml));

      const cancelled = await reservationService.cancelReservation(
        sessionWith(http),
        mockReservations[0],
      );

      expect(cancelled).toBe(true);
      expect(http.get).toHaveBeenCalledWith(mockReservations[0].cancelHref);
    });

    it('returns false when the server rejects the cancellation', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(cancellationRejectedHtml));

      const cancelled = await reservationService.cancelReservation(
        sessionWith(http),
        mockReservations[0],
      );

      expect(cancelled).toBe(false);
    });

    it('returns false without a request when the reservation has no cancel link', async () => {
      const http = mock<AxiosInstance>();

      const cancelled = await reservationService.cancelReservation(
        sessionWith(http),
        mockReservations[1],
      );

      expect(cancelled).toBe(false);
      expect(http.get).not.toHaveBeenCalled();
    });
  });

  describe('cancelReservationOrFail', () => {
    it('resolves when the cancellation succeeds', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(cancellationSuccessHtml));

      await expect(
        reservationService.cancelReservationOrFail(sessionWith(http), mockReservations[0]),
      ).resolves.toBeUndefined();
    });

    it('throws a descriptive error when the cancellation fails', async () => {
      const http = mock<AxiosInstance>();

      await expect(
        reservationService.cancelReservationOrFail(sessionWith(http), mockReservations[1]),
      ).rejects.toThrow(`Failed to cancel reservation "${mockReservations[1].title}"`);
    });
  });
});
