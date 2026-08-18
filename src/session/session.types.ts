import type { AxiosInstance } from 'axios';

export type Credentials = {
  cardNumber: string;
  pin: string;
};

export type Session = {
  http: AxiosInstance;
  csId: string;
};
