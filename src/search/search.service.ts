import { hasErrorMessage } from '../http/index.js';
import type { Session } from '../session/index.js';
import { SearchMapper } from './search.mapper.js';
import type { CatalogItem, SearchField, SearchQuery } from './search.types.js';

const SEARCH_FIELDS_PATH = 'search.do?methodToCall=switchSearchPage&SearchType=2';

export class SearchService {
  public static createInstance(): SearchService {
    return new SearchService();
  }

  public async getSearchFields(session: Session): Promise<SearchField[]> {
    const response = await session.http.get<string>(SEARCH_FIELDS_PATH);
    return SearchMapper.parseSearchFields(response.data);
  }

  public async search(session: Session, query: SearchQuery[]): Promise<CatalogItem[] | undefined> {
    if (query.length === 0) return undefined;

    const params = new URLSearchParams({
      methodToCall: 'submit',
      CSId: session.csId,
      methodToCallParameter: 'submitSearch',
      submitSearch: 'Suchen',
      callingPage: 'searchParameters',
      numberOfHits: '10',
    });

    query.forEach((entry, index) => {
      params.append(`searchCategories[${index}]`, entry.category);
      params.append(`searchString[${index}]`, entry.term);
      if (index > 0) {
        params.append(`combinationOperator[${index}]`, 'AND');
      }
    });

    const response = await session.http.get<string>(`search.do?${params.toString()}`);
    if (hasErrorMessage(response.data)) return undefined;
    if (SearchMapper.hasNoHits(response.data)) return [];

    return SearchMapper.parseResults(response.data);
  }

  public async searchOrFail(session: Session, query: SearchQuery[]): Promise<CatalogItem[]> {
    const results = await this.search(session, query);
    if (results === undefined) {
      throw new Error('Failed to search: invalid query or unexpected response');
    }
    return results;
  }
}
