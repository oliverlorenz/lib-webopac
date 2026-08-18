import * as cheerio from 'cheerio';
import type { CatalogItem, SearchField } from './search.types.js';

const IDENTIFIER_PATTERN = /[?&]identifier=([^&]+)/;

export class SearchMapper {
  public static parseSearchFields(html: string): SearchField[] {
    const $ = cheerio.load(html);
    const fields: SearchField[] = [];

    $('select[name="searchCategories[0]"] option').each((_index, option) => {
      const $option = $(option);
      const id = $option.attr('value');
      if (id === undefined || id === '') return;

      fields.push({ id, displayName: $option.text().trim() });
    });

    return fields;
  }

  public static hasNoHits(html: string): boolean {
    const $ = cheerio.load(html);
    if ($('.nohits').length > 0) return true;

    return $('.box-header h2, #nohits, .hitlist h1, .hitlistacq h1')
      .text()
      .includes('keine Treffer');
  }

  public static parseResults(html: string): CatalogItem[] {
    const $ = cheerio.load(html);
    const items: CatalogItem[] = [];

    $('table.data tbody tr').each((_index, row) => {
      const $row = $(row);
      const link = $row.find('a[href*="singleHit.do"]').first();
      if (link.length === 0) return;

      const href = link.attr('href');
      const idMatch = href !== undefined ? IDENTIFIER_PATTERN.exec(href) : null;
      if (idMatch === null) return;

      const title = link.text().trim();
      if (title === '') return;

      items.push({
        id: decodeURIComponent(idMatch[1]),
        title,
        mediaType: $row.find('img[title]').first().attr('title'),
        details: $row.text().replace(/\s+/g, ' ').trim(),
      });
    });

    return items;
  }
}
