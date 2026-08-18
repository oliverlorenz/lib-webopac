import { fetchAllPages, hasErrorMessage, isSessionExpired } from '../http/index.js';
import type { Session } from '../session/index.js';
import { LoanMapper } from './loan.mapper.js';
import type { Loan } from './loan.types.js';

const LOANS_PATH = 'userAccount.do?methodToCall=showAccount&typ=1';

export class LoanService {
  public static createInstance(): LoanService {
    return new LoanService();
  }

  public async getLoans(session: Session): Promise<Loan[] | undefined> {
    const response = await session.http.get<string>(LOANS_PATH);
    if (isSessionExpired(response.data)) return undefined;

    const pages = await fetchAllPages(session.http, response.data);
    return pages.flatMap((html) => LoanMapper.fromHtml(html));
  }

  public async getLoansOrFail(session: Session): Promise<Loan[]> {
    const loans = await this.getLoans(session);
    if (loans === undefined) {
      throw new Error('Failed to get loans: session is no longer valid');
    }
    return loans;
  }

  public async renewLoan(session: Session, loan: Loan): Promise<boolean> {
    if (loan.renewalHref === undefined) return false;

    const response = await session.http.get<string>(loan.renewalHref);
    return !hasErrorMessage(response.data);
  }

  public async renewLoanOrFail(session: Session, loan: Loan): Promise<void> {
    const renewed = await this.renewLoan(session, loan);
    if (!renewed) {
      throw new Error(`Failed to renew loan "${loan.title}": renewal was rejected or not possible`);
    }
  }
}
