import { Module } from "@nestjs/common";

import { IncomingMessageService } from "./incoming-message.service.js";
import { WebhookController } from "./webhook.controller.js";
import { WebhookSignatureGuard } from "./webhook-signature.guard.js";

@Module({
  controllers: [WebhookController],
  providers: [IncomingMessageService, WebhookSignatureGuard],
  exports: [IncomingMessageService],
})
export class MessagingModule {}
