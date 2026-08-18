import { describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import type { AxiosInstance, AxiosResponse } from 'axios';
import { fetchAllPages } from './fetch-paginated.js';

function htmlResponse(data: string): AxiosResponse<string> {
  return { data } as AxiosResponse<string>;
}

describe('fetchAllPages', () => {
  it('returns only the first page when there is no pagination control', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = '<table class="data"><tr><td>Nur eine Seite</td></tr></table>';

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage]);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('follows plain href pagination links until a page has none', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = `
      <div class="box-right">
        <a href="userAccount.do?methodToCall=pos&anzPos=1">1</a>
        <a href="userAccount.do?methodToCall=pos&anzPos=21">2</a>
      </div>
      <table class="data"><tr><td>Seite 1</td></tr></table>
    `;
    const secondPage = '<table class="data"><tr><td>Seite 2</td></tr></table>';
    http.get.mockResolvedValue(htmlResponse(secondPage));

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage, secondPage]);
    expect(http.get).toHaveBeenCalledTimes(1);
    expect(http.get).toHaveBeenCalledWith('userAccount.do?methodToCall=pos&anzPos=21');
  });

  it('follows onclick navigate() pagination links', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = `
      <div class="box-right">
        <a onclick="navigate('7','21')">2</a>
      </div>
      <table class="data"><tr><td>Seite 1</td></tr></table>
    `;
    const secondPage = '<table class="data"><tr><td>Seite 2</td></tr></table>';
    http.get.mockResolvedValue(htmlResponse(secondPage));

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage, secondPage]);
    expect(http.get).toHaveBeenCalledWith('userAccount.do?methodToCall=pos&accountTyp=7&anzPos=21');
  });

  it('ignores links inside the pagination control that have neither href nor onclick', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = `
      <div class="box-right">
        <a>Kein Ziel</a>
      </div>
      <table class="data"><tr><td>Seite 1</td></tr></table>
    `;

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage]);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('processes a href queued more than once only a single time', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = `
      <div class="box-right">
        <a href="userAccount.do?methodToCall=pos&anzPos=21">2</a>
        <a href="userAccount.do?methodToCall=pos&anzPos=21">2 (duplicate)</a>
      </div>
    `;
    const secondPage = '<table class="data"><tr><td>Seite 2</td></tr></table>';
    http.get.mockResolvedValue(htmlResponse(secondPage));

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage, secondPage]);
    expect(http.get).toHaveBeenCalledTimes(1);
  });

  it('does not revisit an already-fetched page', async () => {
    const http = mock<AxiosInstance>();
    const firstPage = `
      <div class="box-right">
        <a href="userAccount.do?methodToCall=pos&anzPos=21">2</a>
      </div>
    `;
    const secondPage = `
      <div class="box-right">
        <a href="userAccount.do?methodToCall=pos&anzPos=1">1</a>
        <a href="userAccount.do?methodToCall=pos&anzPos=21">2</a>
      </div>
    `;
    http.get.mockResolvedValue(htmlResponse(secondPage));

    const pages = await fetchAllPages(http, firstPage);

    expect(pages).toEqual([firstPage, secondPage]);
    expect(http.get).toHaveBeenCalledTimes(1);
  });
});
