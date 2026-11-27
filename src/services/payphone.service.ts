import axios from "axios";
import { env } from "../config/env";

export const isPayphoneConfigured = () => Boolean(env.PAYPHONE_TOKEN && env.PAYPHONE_STORE_ID);

export interface PayphoneConfirmation {
  statusCode: number; // 3 = aprobada, 2 = cancelada
  transactionStatus: string;
  amount: number;
  clientTransactionId: string;
  transactionId: number;
  authorizationCode?: string;
  message?: string;
  [key: string]: unknown;
}

/** Confirma el pago en Payphone. Hay que llamarlo antes de 5 min o Payphone reversa el cobro. */
export async function confirm(id: number, clientTxId: string): Promise<PayphoneConfirmation> {
  const { data } = await axios.post(
    "https://paymentbox.payphonetodoesposible.com/api/confirm",
    { id, clientTxId },
    { headers: { Authorization: `Bearer ${env.PAYPHONE_TOKEN}` }, timeout: 20000 },
  );
  return data;
}
