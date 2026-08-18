import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { Session } from '../session/index.js';
import { SearchService } from './search.service.js';
import {
  mockCatalogItems,
  mockSearchFields,
  noHitsHtml,
  searchErrorHtml,
  searchFieldsHtml,
  searchResultsHtml,
} from './search.mocks.js';

function htmlResponse(data: string): AxiosResponse<string> {
  return { data } as AxiosResponse<string>;
}

function sessionWith(http: AxiosInstance): Session {
  return { http, csId: 'test-cs-id' };
}

const searchService = SearchService.createInstance();

describe('SearchService', () => {
  describe('getSearchFields', () => {
    it('returns the parsed search fields', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(searchFieldsHtml));

      const fields = await searchService.getSearchFields(sessionWith(http));

      expect(fields).toEqual(mockSearchFields);
    });
  });

  describe('search', () => {
    it('returns the parsed results on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(searchResultsHtml));

      const results = await searchService.search(sessionWith(http), [
        { category: '4', term: 'Beispiel' },
      ]);

      expect(results).toEqual(mockCatalogItems);
      expect(http.get).toHaveBeenCalledWith(
        expect.stringContaining('search.do?methodToCall=submit'),
      );
    });

    it('returns an empty array when the library reports no hits', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(noHitsHtml));

      const results = await searchService.search(sessionWith(http), [
        { category: '4', term: 'Unbekannt' },
      ]);

      expect(results).toEqual([]);
    });

    it('returns undefined when the server responds with an error', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(searchErrorHtml));

      const results = await searchService.search(sessionWith(http), [{ category: '4', term: '' }]);

      expect(results).toBeUndefined();
    });

    it('returns undefined without a request when the query is empty', async () => {
      const http = mock<AxiosInstance>();

      const results = await searchService.search(sessionWith(http), []);

      expect(results).toBeUndefined();
      expect(http.get).not.toHaveBeenCalled();
    });

    it('combines multiple query fields with AND', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(searchResultsHtml));

      await searchService.search(sessionWith(http), [
        { category: '4', term: 'Beispiel' },
        { category: '5', term: 'Mustermann' },
      ]);

      const calledUrl = http.get.mock.calls[0]?.[0] as string;
      expect(calledUrl).toContain('combinationOperator%5B1%5D=AND');
    });
  });

  describe('searchOrFail', () => {
    it('returns the results on success', async () => {
      const http = mock<AxiosInstance>();
      http.get.mockResolvedValue(htmlResponse(searchResultsHtml));

      const results = await searchService.searchOrFail(sessionWith(http), [
        { category: '4', term: 'Beispiel' },
      ]);

      expect(results).toEqual(mockCatalogItems);
    });

    it('throws a descriptive error when the query is empty', async () => {
      const http = mock<AxiosInstance>();

      await expect(searchService.searchOrFail(sessionWith(http), [])).rejects.toThrow(
        'Failed to search',
      );
    });
  });
});
