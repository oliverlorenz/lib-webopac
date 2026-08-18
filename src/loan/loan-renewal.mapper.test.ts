import { describe, expect, it } from 'vitest';
import { LoanRenewalMapper } from './loan-renewal.mapper.js';
import { mockLoanRenewalResults, renewAllHtml } from './loan.mocks.js';

describe('LoanRenewalMapper', () => {
  describe('fromHtml', () => {
    it('parses every renewal result cell', () => {
      const results = LoanRenewalMapper.fromHtml(renewAllHtml);

      expect(results).toEqual(mockLoanRenewalResults);
    });

    it('returns an empty array when there are no renewal result cells', () => {
      const results = LoanRenewalMapper.fromHtml(
        '<table class="data"><tr><td>Keine Ausleihen</td></tr></table>',
      );

      expect(results).toEqual([]);
    });

    it('falls back to Signatur as the title when Titel has no value', () => {
      const html = `
        <table class="data">
          <tr>
            <td>
              Titel:<br>Status:<br>
              Signatur:<br>ABC-123<br>
              Status:<br>Verlängerung erfolgreich
            </td>
          </tr>
        </table>
      `;

      const results = LoanRenewalMapper.fromHtml(html);

      expect(results).toEqual([
        {
          title: 'ABC-123',
          author: '',
          newDueDate: undefined,
          message: 'Verlängerung erfolgreich',
        },
      ]);
    });
  });
});
