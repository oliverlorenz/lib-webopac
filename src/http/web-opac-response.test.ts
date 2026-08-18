import { describe, expect, it } from 'vitest';
import { hasErrorMessage, isSessionExpired, splitCellLines } from './web-opac-response.js';

describe('hasErrorMessage', () => {
  it('returns true when the HTML contains an element with the error class', () => {
    expect(hasErrorMessage('<div class="error">Falsche Zugangsdaten</div>')).toBe(true);
  });

  it('returns false when the HTML has no error element', () => {
    expect(hasErrorMessage('<div>Willkommen</div>')).toBe(false);
  });
});

describe('isSessionExpired', () => {
  it('returns true when the HTML contains the session-expired marker', () => {
    expect(isSessionExpired('<div>Diese Sitzung ist nicht mehr gültig!</div>')).toBe(true);
  });

  it('returns false when the HTML does not contain the session-expired marker', () => {
    expect(isSessionExpired('<div>Willkommen</div>')).toBe(false);
  });
});

describe('splitCellLines', () => {
  it('splits <br>-separated HTML into trimmed, non-empty text lines', () => {
    expect(splitCellLines('<strong>Titel</strong><br> Autor <br><br>')).toEqual(['Titel', 'Autor']);
  });

  it('returns an empty array for empty HTML', () => {
    expect(splitCellLines('')).toEqual([]);
  });
});
