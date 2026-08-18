import * as cheerio from 'cheerio';

export function hasErrorMessage(html: string): boolean {
  const $ = cheerio.load(html);
  return $('.error').length > 0;
}
