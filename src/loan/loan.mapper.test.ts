import { describe, expect, it } from 'vitest';
import { LoanMapper } from './loan.mapper.js';
import { loanListHtml, mockLoans } from './loan.mocks.js';

describe('LoanMapper', () => {
  describe('fromHtml', () => {
    it('parses every loan row into a Loan', () => {
      const loans = LoanMapper.fromHtml(loanListHtml);

      expect(loans).toEqual(mockLoans);
    });

    it('returns an empty array when there are no loan rows', () => {
      const loans = LoanMapper.fromHtml('<table class="data"><tr><th>Titel</th></tr></table>');

      expect(loans).toEqual([]);
    });

    it('skips rows with an unparsable due date', () => {
      const html = `
        <table class="data">
          <tr>
            <td><strong>Buch</strong><br>Autor<br>Barcode</td>
            <td>invalid-date<br>Zweigstelle</td>
          </tr>
        </table>
      `;

      expect(LoanMapper.fromHtml(html)).toEqual([]);
    });

    it('skips rows without a title', () => {
      const html = `
        <table class="data">
          <tr>
            <td>Autor<br>Barcode</td>
            <td>12.09.2026<br>Zweigstelle</td>
          </tr>
        </table>
      `;

      expect(LoanMapper.fromHtml(html)).toEqual([]);
    });

    it('defaults author, barcode, and branch to an empty string when missing', () => {
      const html = `
        <table class="data">
          <tr>
            <td><strong>Buch ohne Details</strong></td>
            <td>12.09.2026</td>
          </tr>
        </table>
      `;

      expect(LoanMapper.fromHtml(html)).toEqual([
        {
          title: 'Buch ohne Details',
          author: '',
          barcode: '',
          dueDate: new Date(2026, 8, 12),
          branch: '',
          renewable: false,
          renewalHref: undefined,
        },
      ]);
    });
  });
});
