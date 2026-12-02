// The parts of Meta's webhook payload that this app reads.
// A real example is in docs/sample-webhook.json at the repository root.

export interface IWebhookContact {
  wa_id: string;
  profile?: { name?: string };
}

export interface IWebhookMessage {
  id: string;
  from: string;
  timestamp: string;
  type: string;
  text?: { body: string };
}

export interface IWebhookChangeValue {
  messaging_product?: string;
  metadata?: { display_phone_number?: string; phone_number_id?: string };
  contacts?: IWebhookContact[];
  messages?: IWebhookMessage[];
}

export interface IWebhookChange {
  field?: string;
  value?: IWebhookChangeValue;
}

export interface IWebhookEntry {
  id?: string;
  changes?: IWebhookChange[];
}

export interface IWebhookPayload {
  object?: string;
  entry?: IWebhookEntry[];
}

/** One incoming customer message, in the shape the rest of the app uses. */
export interface IIncomingMessage {
  waMessageId: string;
  from: string;
  customerName: string | null;
  type: string;
  text: string | null;
  sentAt: Date;
}
