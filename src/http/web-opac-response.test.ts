import { describe, expect, it } from 'vitest';
import { hasErrorMessage } from './web-opac-response.js';

describe('hasErrorMessage', () => {
  it('returns true when the HTML contains an element with the error class', () => {
    expect(hasErrorMessage('<div class="error">Falsche Zugangsdaten</div>')).toBe(true);
  });

  it('returns false when the HTML has no error element', () => {
    expect(hasErrorMessage('<div>Willkommen</div>')).toBe(false);
  });
});
