import type { Loan, LoanRenewalResult } from './loan.types.js';

export const loanListHtml = `
<table class="data">
  <tr><th>Titel</th><th>Fälligkeit</th><th></th></tr>
  <tr>
    <td><strong>Beispielbuch</strong><br>Max Mustermann<br>Barcode: 12345678</td>
    <td>12.09.2026<br>Zweigstelle Mitte</td>
    <td><a href="userAccount.do?methodToCall=renewalPossible&renewal=account&offset=0">Verlängern</a></td>
  </tr>
  <tr>
    <td><strong>Zweites Buch</strong><br>Erika Musterfrau<br>Barcode: 87654321</td>
    <td>01.01.2026<br>Zweigstelle Süd</td>
    <td></td>
  </tr>
</table>
`;

export const mockLoans: Loan[] = [
  {
    title: 'Beispielbuch',
    author: 'Max Mustermann',
    barcode: 'Barcode: 12345678',
    dueDate: new Date(2026, 8, 12),
    branch: 'Zweigstelle Mitte',
    renewable: true,
    renewalHref: 'userAccount.do?methodToCall=renewalPossible&renewal=account&offset=0',
  },
  {
    title: 'Zweites Buch',
    author: 'Erika Musterfrau',
    barcode: 'Barcode: 87654321',
    dueDate: new Date(2026, 0, 1),
    branch: 'Zweigstelle Süd',
    renewable: false,
    renewalHref: undefined,
  },
];

export const sessionExpiredHtml = `<div class="error">Diese Sitzung ist nicht mehr gültig!</div>`;

export const renewalSuccessHtml = `<div>Verlängerung erfolgreich</div>`;

export const renewalRejectedHtml = `<div class="error">Verlängerung nicht möglich</div>`;

export const renewAllHtml = `
<table class="data">
  <tr>
    <td>
      Titel:<br>Beispielbuch<br>
      Verfasser:<br>Max Mustermann<br>
      Leihfristende:<br>12.09.2026<br>
      Status:<br>Verlängerung erfolgreich
    </td>
  </tr>
  <tr>
    <td>
      Titel:<br>Nicht verlängerbares Buch<br>
      Verfasser:<br>Erika Musterfrau<br>
      Status:<br>Vormerkung vorhanden
    </td>
  </tr>
</table>
`;

export const mockLoanRenewalResults: LoanRenewalResult[] = [
  {
    title: 'Beispielbuch',
    author: 'Max Mustermann',
    newDueDate: '12.09.2026',
    message: 'Verlängerung erfolgreich',
  },
  {
    title: 'Nicht verlängerbares Buch',
    author: 'Erika Musterfrau',
    newDueDate: undefined,
    message: 'Vormerkung vorhanden',
  },
];
