import "server-only";

import crypto from "node:crypto";
import { getServerEnv } from "@/lib/env";

const serverEnv = getServerEnv();

type Primitive = string | number;

function buildQuery(params: Record<string, Primitive>) {
  return Object.keys(params)
    .sort()
    .map((key) => `${key}=${encodeURIComponent(String(params[key]))}`)
    .join("&");
}

export function signFlowParams(params: Record<string, Primitive>) {
  const data = buildQuery(params);
  return crypto
    .createHmac("sha256", serverEnv.FLOW_SECRET_KEY)
    .update(data)
    .digest("hex");
}

async function flowPost<T>(path: string, params: Record<string, Primitive>) {
  const signature = signFlowParams(params);
  const body = new URLSearchParams({ ...mapToString(params), s: signature });

  const response = await fetch(`${serverEnv.FLOW_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Flow request failed: ${response.status} ${text}`);
  }

  return (await response.json()) as T;
}

function mapToString(params: Record<string, Primitive>) {
  return Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  );
}

export interface FlowCreatePaymentResponse {
  token: string;
  url: string;
  flowOrder: number;
}

export interface FlowStatusResponse {
  flowOrder: number;
  commerceOrder: string;
  requestDate: string;
  status: number;
  subject: string;
  currency: string;
  amount: number;
  payer: string;
  optional: string;
  pending_info?: Record<string, unknown>;
  paymentData?: Array<Record<string, unknown>>;
}

export function mapFlowStatus(status: number) {
  if (status === 2) return "paid";
  if (status === 1) return "pending";
  if (status === 3) return "cancelled";
  if (status === 4) return "failed";
  return "pending";
}

export async function createFlowPayment(params: {
  commerceOrder: string;
  subject: string;
  amount: number;
  email: string;
  urlConfirmation: string;
  urlReturn: string;
  optional?: string;
}) {
  return flowPost<FlowCreatePaymentResponse>("/payment/create", {
    apiKey: serverEnv.FLOW_API_KEY,
    commerceOrder: params.commerceOrder,
    subject: params.subject,
    currency: "CLP",
    amount: params.amount,
    email: params.email,
    urlConfirmation: params.urlConfirmation,
    urlReturn: params.urlReturn,
    optional: params.optional ?? "",
  });
}

export async function getFlowPaymentStatus(token: string) {
  return flowPost<FlowStatusResponse>("/payment/getStatus", {
    apiKey: serverEnv.FLOW_API_KEY,
    token,
  });
}
