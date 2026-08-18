import type { CatalogItem, SearchField } from './search.types.js';

export const searchFieldsHtml = `
<select name="searchCategories[0]">
  <option value="331">Freie Suche</option>
  <option value="4">Titel</option>
  <option value="5">Verfasser</option>
</select>
`;

export const mockSearchFields: SearchField[] = [
  { id: '331', displayName: 'Freie Suche' },
  { id: '4', displayName: 'Titel' },
  { id: '5', displayName: 'Verfasser' },
];

export const searchResultsHtml = `
<table class="data">
  <tbody>
    <tr>
      <td><img title="Buch" src="buch.png"></td>
      <td>
        <a href="singleHit.do?methodToCall=showHit&curPos=1&identifier=123-abc">Beispielbuch</a>
        <br>Max Mustermann (2024)
      </td>
    </tr>
    <tr>
      <td><img title="DVD" src="dvd.png"></td>
      <td>
        <a href="singleHit.do?methodToCall=showHit&curPos=2&identifier=456-def">Zweiter Titel</a>
        <br>Erika Musterfrau (2020)
      </td>
    </tr>
  </tbody>
</table>
`;

export const mockCatalogItems: CatalogItem[] = [
  {
    id: '123-abc',
    title: 'Beispielbuch',
    mediaType: 'Buch',
    details: 'Beispielbuch Max Mustermann (2024)',
  },
  {
    id: '456-def',
    title: 'Zweiter Titel',
    mediaType: 'DVD',
    details: 'Zweiter Titel Erika Musterfrau (2020)',
  },
];

export const noHitsHtml = `<div class="nohits">Keine Treffer gefunden</div>`;

export const searchErrorHtml = `<div class="error">Bitte geben Sie einen Suchbegriff ein</div>`;
