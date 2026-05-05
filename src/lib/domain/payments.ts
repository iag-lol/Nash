export type CheckoutType = "subscription" | "purchase" | "donation";

export interface CheckoutPayload {
  type: CheckoutType;
  postId?: string;
  amount?: number;
  message?: string;
}

export interface CheckoutMetadata {
  type: CheckoutType;
  userId: string;
  postId?: string;
  message?: string;
}
