import { Injectable, Logger } from "@nestjs/common";

import type { IIncomingMessage, IWebhookChangeValue, IWebhookPayload } from "./webhook.types.js";

@Injectable()
export class IncomingMessageService {
  private readonly logger = new Logger(IncomingMessageService.name);

  /**
   * Reads the customer messages out of a verified webhook payload.
   * Saving them to the database plugs in here once the Message table exists.
   */
  handle(payload: IWebhookPayload): IIncomingMessage[] {
    const messages = this.extractMessages(payload);

    for (const message of messages) {
      // Never log the message body or the full phone number.
      this.logger.log(`Incoming ${message.type} message ${message.waMessageId}`);
    }

    return messages;
  }

  private extractMessages(payload: IWebhookPayload): IIncomingMessage[] {
    if (payload.object !== "whatsapp_business_account") {
      return [];
    }

    return (payload.entry ?? [])
      .flatMap((entry) => entry.changes ?? [])
      .filter((change) => change.field === "messages")
      .flatMap((change) => this.fromChangeValue(change.value ?? {}));
  }

  private fromChangeValue(value: IWebhookChangeValue): IIncomingMessage[] {
    const namesByWaId = new Map(
      (value.contacts ?? []).map((contact) => [contact.wa_id, contact.profile?.name ?? null]),
    );

    return (value.messages ?? []).map((message) => ({
      waMessageId: message.id,
      from: message.from,
      customerName: namesByWaId.get(message.from) ?? null,
      type: message.type,
      text: message.text?.body ?? null,
      sentAt: new Date(Number(message.timestamp) * 1000),
    }));
  }
}
