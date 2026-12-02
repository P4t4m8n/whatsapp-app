import { Logger } from "@nestjs/common";

import { IncomingMessageService } from "../../../../src/features/messaging/incoming-message.service.js";
import type { IWebhookPayload } from "../../../../src/features/messaging/webhook.types.js";

function makeTextPayload(): IWebhookPayload {
  return {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "100000000000001",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: { display_phone_number: "15550000000", phone_number_id: "200000000000002" },
              contacts: [{ profile: { name: "Test Customer" }, wa_id: "972500000000" }],
              messages: [
                {
                  from: "972500000000",
                  id: "wamid.TEST1",
                  timestamp: "1796230109",
                  type: "text",
                  text: { body: "Hello" },
                },
              ],
            },
          },
        ],
      },
    ],
  };
}

describe("IncomingMessageService", () => {
  let service: IncomingMessageService;

  beforeEach(() => {
    vi.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);
    service = new IncomingMessageService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads a text message with its sender, name and time", () => {
    expect(service.handle(makeTextPayload())).toEqual([
      {
        waMessageId: "wamid.TEST1",
        from: "972500000000",
        customerName: "Test Customer",
        type: "text",
        text: "Hello",
        sentAt: new Date(1796230109 * 1000),
      },
    ]);
  });

  it("leaves the name and text empty when Meta does not send them", () => {
    const payload = makeTextPayload();
    const value = payload.entry?.[0]?.changes?.[0]?.value;
    if (value?.messages?.[0]) {
      value.contacts = undefined;
      value.messages[0] = {
        from: "972500000000",
        id: "wamid.TEST2",
        timestamp: "1796230109",
        type: "image",
      };
    }

    expect(service.handle(payload)).toMatchObject([
      { waMessageId: "wamid.TEST2", type: "image", customerName: null, text: null },
    ]);
  });

  it("returns nothing for a payload that only carries status updates", () => {
    const payload: IWebhookPayload = {
      object: "whatsapp_business_account",
      entry: [{ changes: [{ field: "messages", value: { messaging_product: "whatsapp" } }] }],
    };

    expect(service.handle(payload)).toEqual([]);
  });

  it("ignores changes for other webhook fields", () => {
    const payload = makeTextPayload();
    const change = payload.entry?.[0]?.changes?.[0];
    if (change) {
      change.field = "account_update";
    }

    expect(service.handle(payload)).toEqual([]);
  });

  it("ignores a payload that is not from a WhatsApp business account", () => {
    expect(service.handle({ object: "page", entry: [] })).toEqual([]);
    expect(service.handle({})).toEqual([]);
  });

  it("never logs the message body or the phone number", () => {
    const log = vi.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);

    service.handle(makeTextPayload());

    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain("wamid.TEST1");
    expect(logged).not.toContain("Hello");
    expect(logged).not.toContain("972500000000");
  });
});
