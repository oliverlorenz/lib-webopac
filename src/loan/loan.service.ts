import type { Session } from '../session/index.js';
import { LoanMapper } from './loan.mapper.js';
import type { Loan } from './loan.types.js';

const LOANS_PATH = 'userAccount.do?methodToCall=showAccount&typ=1';
const SESSION_EXPIRED_MARKER = 'nicht mehr gültig';

export class LoanService {
  public static createInstance(): LoanService {
    return new LoanService();
  }

  public async getLoans(session: Session): Promise<Loan[] | undefined> {
    const response = await session.http.get<string>(LOANS_PATH);
    if (response.data.includes(SESSION_EXPIRED_MARKER)) return undefined;
    return LoanMapper.fromHtml(response.data);
  }

  public async getLoansOrFail(session: Session): Promise<Loan[]> {
    const loans = await this.getLoans(session);
    if (loans === undefined) {
      throw new Error('Failed to get loans: session is no longer valid');
    }
    return loans;
  }
}
