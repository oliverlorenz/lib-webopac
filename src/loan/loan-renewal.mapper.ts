import * as cheerio from 'cheerio';
import type { LoanRenewalResult } from './loan.types.js';

type Field = 'title' | 'author' | 'newDueDate' | 'message' | '';

export class LoanRenewalMapper {
  public static fromHtml(html: string): LoanRenewalResult[] {
    const $ = cheerio.load(html);
    const results: LoanRenewalResult[] = [];

    $('table.data tr td').each((_index, cell) => {
      const $cell = $(cell);
      const cellText = $cell.text();
      if (!cellText.includes('Titel') || !cellText.includes('Status')) return;

      const line = new Map<Field, string>();
      let nextField: Field = '';
      let hasTitle = false;

      $cell.contents().each((_i, node) => {
        const text = $(node).text().trim();
        if (text === '') return;

        if (text.includes('Titel:')) {
          nextField = 'title';
        } else if (text.includes('Verfasser:')) {
          nextField = 'author';
        } else if (text.includes('Leihfristende:')) {
          nextField = 'newDueDate';
        } else if (text.includes('Status:')) {
          nextField = 'message';
        } else if (text.includes('Mediennummer:')) {
          nextField = '';
        } else if (text.includes('Signatur:')) {
          nextField = hasTitle ? '' : 'title';
        } else if (nextField !== '') {
          if (nextField === 'title') hasTitle = true;
          line.set(nextField, text);
          nextField = '';
        }
      });

      results.push({
        title: line.get('title') ?? '',
        author: line.get('author') ?? '',
        newDueDate: line.get('newDueDate'),
        message: line.get('message'),
      });
    });

    return results;
  }
}
