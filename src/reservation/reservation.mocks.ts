import type { Reservation } from './reservation.types.js';

export const reservationListHtml = `
<table class="data">
  <tr><th>Titel</th><th>Status</th></tr>
  <tr>
    <td><strong>Vorgemerktes Buch</strong><br>Max Mustermann</td>
    <td>Bereitgestellt<br>Zweigstelle Mitte</td>
    <td><a href="userAccount.do?methodToCall=cancelOrder&anzPos=1">Streichen</a></td>
  </tr>
  <tr>
    <td><strong>Zweites Buch</strong><br>Erika Musterfrau</td>
    <td>Vorgemerkt<br>Zweigstelle Süd</td>
    <td></td>
  </tr>
</table>
`;

export const mockReservations: Reservation[] = [
  {
    title: 'Vorgemerktes Buch',
    author: 'Max Mustermann',
    status: 'Bereitgestellt',
    branch: 'Zweigstelle Mitte',
    cancelHref: 'userAccount.do?methodToCall=cancelOrder&anzPos=1',
  },
  {
    title: 'Zweites Buch',
    author: 'Erika Musterfrau',
    status: 'Vorgemerkt',
    branch: 'Zweigstelle Süd',
    cancelHref: undefined,
  },
];

export const sessionExpiredHtml = `<div class="error">Diese Sitzung ist nicht mehr gültig!</div>`;

export const cancellationSuccessHtml = `<div>Vormerkung gestrichen</div>`;

export const cancellationRejectedHtml = `<div class="error">Streichen nicht möglich</div>`;
