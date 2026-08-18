import { describe, expect, it } from 'vitest';
import { ReservationMapper } from './reservation.mapper.js';
import { mockReservations, reservationListHtml } from './reservation.mocks.js';

describe('ReservationMapper', () => {
  describe('fromHtml', () => {
    it('parses every reservation row into a Reservation', () => {
      const reservations = ReservationMapper.fromHtml(reservationListHtml);

      expect(reservations).toEqual(mockReservations);
    });

    it('returns an empty array when there are no reservation rows', () => {
      const reservations = ReservationMapper.fromHtml(
        '<table class="data"><tr><th>Titel</th></tr></table>',
      );

      expect(reservations).toEqual([]);
    });

    it('skips rows without a title', () => {
      const html = `
        <table class="data">
          <tr>
            <td>Autor</td>
            <td>Vorgemerkt<br>Zweigstelle</td>
          </tr>
        </table>
      `;

      expect(ReservationMapper.fromHtml(html)).toEqual([]);
    });

    it('defaults author, status, and branch to an empty string when missing', () => {
      const html = `
        <table class="data">
          <tr>
            <td><strong>Buch ohne Details</strong></td>
            <td></td>
          </tr>
        </table>
      `;

      expect(ReservationMapper.fromHtml(html)).toEqual([
        {
          title: 'Buch ohne Details',
          author: '',
          status: '',
          branch: '',
          cancelHref: undefined,
        },
      ]);
    });

    it('leaves cancelHref undefined when a row has more than one link', () => {
      const html = `
        <table class="data">
          <tr>
            <td><strong>Buch</strong><br>Autor</td>
            <td>Vorgemerkt<br>Zweigstelle</td>
            <td><a href="a.do">A</a><a href="b.do">B</a></td>
          </tr>
        </table>
      `;

      const [reservation] = ReservationMapper.fromHtml(html);

      expect(reservation.cancelHref).toBeUndefined();
    });
  });
});
