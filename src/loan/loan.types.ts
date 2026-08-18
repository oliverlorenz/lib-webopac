export type Loan = {
  title: string;
  author: string;
  barcode: string;
  dueDate: Date;
  branch: string;
  renewable: boolean;
  renewalHref: string | undefined;
};
