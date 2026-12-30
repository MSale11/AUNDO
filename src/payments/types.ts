export type PaymentMethod = "creditcard" | "klarna";

export type PaymentStatus =
  | "open"
  | "pending"
  | "authorized"
  | "paid"
  | "canceled"
  | "expired"
  | "failed"
  | "refunded"
  | "charged_back";

export type PaymentCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  postalCode: string;
  city: string;
  country: "DE";
};

export type PaymentLine = {
  description: string;
  quantity: number;
  quantityUnit: string;
  unitPriceCents: number;
  totalCents: number;
};

export type CreatePaymentInput = {
  orderId: string;
  orderNumber: string;
  checkoutKey: string;
  amountCents: number;
  currency: string;
  description: string;
  redirectUrl: string;
  webhookUrl: string;
  method: PaymentMethod;
  customer: PaymentCustomer;
  lines: PaymentLine[];
};

export type Payment = {
  id: string;
  status: PaymentStatus;
  amountCents: number;
  currency: string;
  orderId: string;
  orderNumber: string;
  checkoutUrl: string | null;
  paidAt: string | null;
};

export type PaymentProvider = {
  createPayment: (input: CreatePaymentInput) => Promise<Payment>;
  getPayment: (paymentId: string) => Promise<Payment>;
};

export class PaymentProcessingError extends Error {
  constructor(
    public readonly code: string,
    public readonly statusCode: number,
    message = code,
  ) {
    super(message);
    this.name = "PaymentProcessingError";
  }
}
