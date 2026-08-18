import * as cheerio from 'cheerio';
import type { Loan } from './loan.types.js';

const DUE_DATE_PATTERN = /^(\d{2})\.(\d{2})\.(\d{4})$/;
const RENEWAL_LINK_SELECTOR = 'a[href*="methodToCall=renewalPossible"]';

export class LoanMapper {
  public static fromHtml(html: string): Loan[] {
    const $ = cheerio.load(html);
    const loans: Loan[] = [];

    $('.data tr').each((_index, row) => {
      const $row = $(row);
      const cells = $row.find('td');
      if (cells.length < 2) return;

      const title = cells.eq(0).find('strong').text().trim();
      if (title === '') return;

      const firstCellLines = LoanMapper.splitLines(cells.eq(0).html() ?? '');
      const secondCellLines = LoanMapper.splitLines(cells.eq(1).html() ?? '');

      const dueDate = LoanMapper.parseDueDate(secondCellLines[0] ?? '');
      if (dueDate === undefined) return;

      const renewalHref = $row.find(RENEWAL_LINK_SELECTOR).attr('href');

      loans.push({
        title,
        author: firstCellLines[1] ?? '',
        barcode: firstCellLines[2] ?? '',
        dueDate,
        branch: secondCellLines[1] ?? '',
        renewable: renewalHref !== undefined,
        renewalHref,
      });
    });

    return loans;
  }

  private static splitLines(html: string): string[] {
    return html
      .split(/<br\s*\/?>/i)
      .map((line) => line.replace(/<[^>]+>/g, '').trim())
      .filter((line) => line !== '');
  }

  private static parseDueDate(text: string): Date | undefined {
    const match = DUE_DATE_PATTERN.exec(text);
    if (match === null) return undefined;
    const [, day, month, year] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }
}
