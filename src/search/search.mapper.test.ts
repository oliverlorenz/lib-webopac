import { describe, expect, it } from 'vitest';
import { SearchMapper } from './search.mapper.js';
import {
  mockCatalogItems,
  mockSearchFields,
  noHitsHtml,
  searchFieldsHtml,
  searchResultsHtml,
} from './search.mocks.js';

describe('SearchMapper', () => {
  describe('parseSearchFields', () => {
    it('parses every search category option', () => {
      expect(SearchMapper.parseSearchFields(searchFieldsHtml)).toEqual(mockSearchFields);
    });

    it('returns an empty array when there are no options', () => {
      expect(
        SearchMapper.parseSearchFields('<select name="searchCategories[0]"></select>'),
      ).toEqual([]);
    });
  });

  describe('hasNoHits', () => {
    it('returns true when the response has a .nohits element', () => {
      expect(SearchMapper.hasNoHits(noHitsHtml)).toBe(true);
    });

    it('returns true when a result header mentions "keine Treffer"', () => {
      expect(SearchMapper.hasNoHits('<div class="hitlist"><h1>keine Treffer</h1></div>')).toBe(
        true,
      );
    });

    it('returns false when the response has results', () => {
      expect(SearchMapper.hasNoHits(searchResultsHtml)).toBe(false);
    });
  });

  describe('parseResults', () => {
    it('parses every result row into a CatalogItem', () => {
      expect(SearchMapper.parseResults(searchResultsHtml)).toEqual(mockCatalogItems);
    });

    it('returns an empty array when there are no result rows', () => {
      expect(SearchMapper.parseResults('<table class="data"><tbody></tbody></table>')).toEqual([]);
    });

    it('skips rows without a singleHit.do link', () => {
      const html = `
        <table class="data">
          <tbody>
            <tr><td>Kein Treffer-Link hier</td></tr>
          </tbody>
        </table>
      `;

      expect(SearchMapper.parseResults(html)).toEqual([]);
    });

    it('skips rows whose singleHit.do link has no identifier', () => {
      const html = `
        <table class="data">
          <tbody>
            <tr><td><a href="singleHit.do?methodToCall=showHit">Ohne Identifier</a></td></tr>
          </tbody>
        </table>
      `;

      expect(SearchMapper.parseResults(html)).toEqual([]);
    });

    it('skips rows whose singleHit.do link has empty text', () => {
      const html = `
        <table class="data">
          <tbody>
            <tr><td><a href="singleHit.do?methodToCall=showHit&identifier=123"></a></td></tr>
          </tbody>
        </table>
      `;

      expect(SearchMapper.parseResults(html)).toEqual([]);
    });

    it('leaves mediaType undefined when there is no img with a title', () => {
      const html = `
        <table class="data">
          <tbody>
            <tr><td><a href="singleHit.do?methodToCall=showHit&identifier=123">Titel</a></td></tr>
          </tbody>
        </table>
      `;

      expect(SearchMapper.parseResults(html)).toEqual([
        { id: '123', title: 'Titel', mediaType: undefined, details: 'Titel' },
      ]);
    });
  });
});
