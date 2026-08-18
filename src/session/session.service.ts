import * as cheerio from 'cheerio';
import { createWebOpacHttpClient } from '../http/index.js';
import type { Credentials, Session } from './session.types.js';

const LOGIN_PAGE_PATH = 'loginpage.do?methodToCall=showLogin';
const LOGIN_PATH = 'login.do';

export class SessionService {
  public static createInstance(baseUrl: string): SessionService {
    return new SessionService(baseUrl);
  }

  constructor(private readonly baseUrl: string) {}

  public async login(credentials: Credentials): Promise<Session | undefined> {
    const http = createWebOpacHttpClient(this.baseUrl);

    const loginPageResponse = await http.get<string>(LOGIN_PAGE_PATH);
    const csId = this.extractCsId(loginPageResponse.data);
    if (csId === undefined) return undefined;

    const loginResponse = await http.post<string>(
      LOGIN_PATH,
      new URLSearchParams({
        username: credentials.cardNumber,
        password: credentials.pin,
        CSId: csId,
        methodToCall: 'submit',
      }),
    );

    if (this.hasLoginError(loginResponse.data)) return undefined;

    return { http, csId };
  }

  public async loginOrFail(credentials: Credentials): Promise<Session> {
    const session = await this.login(credentials);
    if (session === undefined) {
      throw new Error('Failed to log in: invalid credentials or unexpected response');
    }
    return session;
  }

  private extractCsId(html: string): string | undefined {
    const $ = cheerio.load(html);
    const value = $('input[name="CSId"]').attr('value');
    return value !== undefined && value !== '' ? value : undefined;
  }

  private hasLoginError(html: string): boolean {
    const $ = cheerio.load(html);
    return $('.error').length > 0;
  }
}
