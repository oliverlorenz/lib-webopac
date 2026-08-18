# lib-webopac

A TypeScript client for SISIS-SunRise WebOPAC library systems (e.g. Stadtbibliothek Chemnitz) — log in to a
library account and read loans and reservations. There is no official public API for these systems; this
library works by driving the same HTTP endpoints the web interface uses.

## Installation

To install lib-webopac, use npm:

```bash
npm install @oliverlorenz/lib-webopac
```

## Usage

This package is ESM-only. Use `import`, not `require`.

```typescript
import { LoanService, ReservationService, SessionService } from '@oliverlorenz/lib-webopac';

const sessionService = SessionService.createInstance('https://opac2.stadtbibliothek-chemnitz.de/webOPACClient/');

const session = await sessionService.loginOrFail({
  cardNumber: '123456789',
  pin: '1234',
});

const loanService = LoanService.createInstance();
const loans = await loanService.getLoansOrFail(session);

const renewableLoan = loans.find((loan) => loan.renewable);
if (renewableLoan) {
  await loanService.renewLoanOrFail(session, renewableLoan);
}

const reservationService = ReservationService.createInstance();
const reservations = await reservationService.getReservationsOrFail(session);

const cancellableReservation = reservations.find((reservation) => reservation.cancelHref !== undefined);
if (cancellableReservation) {
  await reservationService.cancelReservationOrFail(session, cancellableReservation);
}
```

`login` returns `Session | undefined` (`undefined` on invalid credentials); `loginOrFail` throws instead. The
resulting `Session` carries the authenticated HTTP client and is passed to other domain services to perform
authenticated requests.

`getLoans`/`getLoansOrFail` return the account's current loans (`Loan[]`) — title, author, barcode, due date,
branch, and whether the loan is currently renewable. `getLoans` returns `undefined` if the session is no
longer valid; `getLoansOrFail` throws instead. Loans spanning multiple account pages are followed and merged
automatically.

`renewLoan`/`renewLoanOrFail` renew a loan returned by `getLoans`. `renewLoan` resolves to `false` when the
loan isn't renewable or the library rejects the renewal; `renewLoanOrFail` throws instead.

`renewAllLoans` renews every loan on the account in a single request and returns a `LoanRenewalResult[]` —
one entry per loan with its title, author, the new due date (if renewed), and the library's status message
(e.g. why a loan couldn't be renewed).

`getReservations`/`getReservationsOrFail` return the account's current holds (`Reservation[]`) — title,
author, status (e.g. "Vorgemerkt", "Bereitgestellt"), and branch. Same `undefined`-vs-throw behavior and
multi-page merging as the loan methods above.

`cancelReservation`/`cancelReservationOrFail` cancel a reservation returned by `getReservations`.
`cancelReservation` resolves to `false` when the reservation has no cancel link or the library rejects the
cancellation; `cancelReservationOrFail` throws instead.
