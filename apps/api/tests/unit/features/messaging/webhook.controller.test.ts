import { ForbiddenException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { IncomingMessageService } from "../../../../src/features/messaging/incoming-message.service.js";
import { WebhookController } from "../../../../src/features/messaging/webhook.controller.js";

const VERIFY_TOKEN = "test-verify-token";

function makeController(verifyToken: string | undefined = VERIFY_TOKEN) {
  const handle = vi.fn();
  const controller = new WebhookController(
    { get: () => verifyToken } as unknown as ConfigService,
    { handle } as unknown as IncomingMessageService,
  );
  return { controller, handle };
}

describe("WebhookController", () => {
  describe("verify", () => {
    it("answers with the challenge when the verify token matches", () => {
      const { controller } = makeController();

      expect(controller.verify("subscribe", VERIFY_TOKEN, "1158201444")).toBe("1158201444");
    });

    it("rejects a wrong verify token", () => {
      const { controller } = makeController();

      expect(() => controller.verify("subscribe", "wrong-token", "1158201444")).toThrow(
        ForbiddenException,
      );
    });

    it("rejects a mode other than subscribe", () => {
      const { controller } = makeController();

      expect(() => controller.verify("unsubscribe", VERIFY_TOKEN, "1158201444")).toThrow(
        ForbiddenException,
      );
    });

    it("rejects a request without a challenge", () => {
      const { controller } = makeController();

      expect(() => controller.verify("subscribe", VERIFY_TOKEN, undefined)).toThrow(
        ForbiddenException,
      );
    });

    it("rejects an empty token when no verify token is configured", () => {
      const { controller } = makeController("");

      expect(() => controller.verify("subscribe", "", "1158201444")).toThrow(ForbiddenException);
    });
  });

  describe("receive", () => {
    it("passes the payload to the incoming message service", () => {
      const { controller, handle } = makeController();
      const payload = { object: "whatsapp_business_account", entry: [] };

      controller.receive(payload);

      expect(handle).toHaveBeenCalledWith(payload);
    });
  });
});
