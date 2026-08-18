import { isSessionExpired } from '../http/index.js';
import type { Session } from '../session/index.js';
import { ReservationMapper } from './reservation.mapper.js';
import type { Reservation } from './reservation.types.js';

const RESERVATIONS_PATH = 'userAccount.do?methodToCall=showAccount&typ=7';

export class ReservationService {
  public static createInstance(): ReservationService {
    return new ReservationService();
  }

  public async getReservations(session: Session): Promise<Reservation[] | undefined> {
    const response = await session.http.get<string>(RESERVATIONS_PATH);
    if (isSessionExpired(response.data)) return undefined;
    return ReservationMapper.fromHtml(response.data);
  }

  public async getReservationsOrFail(session: Session): Promise<Reservation[]> {
    const reservations = await this.getReservations(session);
    if (reservations === undefined) {
      throw new Error('Failed to get reservations: session is no longer valid');
    }
    return reservations;
  }
}
