export type Loan = {
  title: string;
  author: string;
  barcode: string;
  dueDate: Date;
  branch: string;
  renewable: boolean;
  renewalHref: string | undefined;
};

export type LoanRenewalResult = {
  title: string;
  author: string;
  newDueDate: string | undefined;
  message: string | undefined;
};
