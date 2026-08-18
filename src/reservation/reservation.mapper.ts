import * as cheerio from 'cheerio';
import { splitCellLines } from '../http/index.js';
import type { Reservation } from './reservation.types.js';

export class ReservationMapper {
  public static fromHtml(html: string): Reservation[] {
    const $ = cheerio.load(html);
    const reservations: Reservation[] = [];

    $('.data tr').each((_index, row) => {
      const $row = $(row);
      const cells = $row.find('td');
      if (cells.length < 2) return;

      const title = cells.eq(0).find('strong').text().trim();
      if (title === '') return;

      const firstCellLines = splitCellLines(cells.eq(0).html() ?? '');
      const secondCellLines = splitCellLines(cells.eq(1).html() ?? '');

      const links = $row.find('a');
      const cancelHref = links.length === 1 ? links.attr('href') : undefined;

      reservations.push({
        title,
        author: firstCellLines[1] ?? '',
        status: secondCellLines[0] ?? '',
        branch: secondCellLines[1] ?? '',
        cancelHref,
      });
    });

    return reservations;
  }
}
