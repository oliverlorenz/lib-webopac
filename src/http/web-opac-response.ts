import * as cheerio from 'cheerio';

const SESSION_EXPIRED_MARKER = 'nicht mehr gültig';

export function hasErrorMessage(html: string): boolean {
  const $ = cheerio.load(html);
  return $('.error').length > 0;
}

export function isSessionExpired(html: string): boolean {
  return html.includes(SESSION_EXPIRED_MARKER);
}

export function splitCellLines(html: string): string[] {
  return html
    .split(/<br\s*\/?>/i)
    .map((line) => line.replace(/<[^>]+>/g, '').trim())
    .filter((line) => line !== '');
}
