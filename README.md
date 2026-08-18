# lib-webopac

A TypeScript client for SISIS-SunRise WebOPAC library systems (e.g. Stadtbibliothek Chemnitz) — log in to a
library account, read/manage loans and reservations, and search the catalog. There is no official public API
for these systems; this library works by driving the same HTTP endpoints the web interface uses.

## Installation

To install lib-webopac, use npm:

```bash
npm install @oliverlorenz/lib-webopac
```

## Usage

This package is ESM-only. Use `import`, not `require`.

```typescript
import { LoanService, ReservationService, SearchService, SessionService } from '@oliverlorenz/lib-webopac';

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

`SearchService.getSearchFields(session)` returns the library's searchable categories (`SearchField[]` —
`id`/`displayName` pairs; category codes are library-specific, discover them at runtime rather than
hardcoding). `search`/`searchOrFail(session, query: SearchQuery[])` search the catalog with one or more
`{ category, term }` pairs (AND-combined) and return `CatalogItem[]` — `id` (needed to place a reservation),
`title`, `mediaType`, and a free-text `details` string with the rest of the result row's text. `search`
resolves to `undefined` for an empty query or a server-reported error, and to `[]` when the library reports
no hits; `searchOrFail` throws on the `undefined` case. This is intentionally a v1: no result pagination and
no per-item detail/availability page yet.

```typescript
const searchService = SearchService.createInstance();
const results = await searchService.searchOrFail(session, [{ category: '4', term: 'Beispiel' }]);
```
