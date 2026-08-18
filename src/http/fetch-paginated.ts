import * as cheerio from 'cheerio';
import type { AxiosInstance } from 'axios';

const NAVIGATE_PATTERN = /navigate\('([^']+)','(\d+)'\)/;
const ANZ_POS_PATTERN = /methodToCall=pos&(?:accountTyp=[^&]*&)?anzPos=(\d+)/;

function extractPageLinks(html: string): string[] {
  const $ = cheerio.load(html);
  const hrefs: string[] = [];

  $('.box-right a').each((_index, element) => {
    const $link = $(element);
    const onclick = $link.attr('onclick');
    const onclickMatch = onclick !== undefined ? NAVIGATE_PATTERN.exec(onclick) : null;
    if (onclickMatch !== null) {
      const [, accountTyp, anzPos] = onclickMatch;
      hrefs.push(`userAccount.do?methodToCall=pos&accountTyp=${accountTyp}&anzPos=${anzPos}`);
      return;
    }

    const href = $link.attr('href');
    if (href === undefined) return;
    const hrefMatch = ANZ_POS_PATTERN.exec(href);
    if (hrefMatch !== null && hrefMatch[1] !== '1') {
      hrefs.push(href);
    }
  });

  return hrefs;
}

export async function fetchAllPages(http: AxiosInstance, firstPageHtml: string): Promise<string[]> {
  const pages: string[] = [firstPageHtml];
  const visited = new Set<string>();
  const queue = extractPageLinks(firstPageHtml);

  while (queue.length > 0) {
    const href = queue.shift();
    if (href === undefined || visited.has(href)) continue;
    visited.add(href);

    const response = await http.get<string>(href);
    pages.push(response.data);

    for (const nextHref of extractPageLinks(response.data)) {
      if (!visited.has(nextHref)) queue.push(nextHref);
    }
  }

  return pages;
}
