import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { IncomingMessageService } from "./incoming-message.service.js";
import type { IWebhookPayload } from "./webhook.types.js";
import { WebhookSignatureGuard } from "./webhook-signature.guard.js";

@Controller("webhook")
export class WebhookController {
  constructor(
    private readonly config: ConfigService,
    private readonly incomingMessages: IncomingMessageService,
  ) {}

  /** Meta calls this once, when the callback URL is saved in the dashboard. */
  @Get()
  verify(
    @Query("hub.mode") mode?: string,
    @Query("hub.verify_token") token?: string,
    @Query("hub.challenge") challenge?: string,
  ): string {
    const verifyToken = this.config.get<string>("WA_VERIFY_TOKEN");

    // An empty configured token must never match an empty query value.
    if (!verifyToken || mode !== "subscribe" || token !== verifyToken || !challenge) {
      throw new ForbiddenException("Webhook verification failed");
    }

    return challenge;
  }

  /** Meta calls this for every incoming message and status update. */
  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookSignatureGuard)
  receive(@Body() payload: IWebhookPayload): void {
    this.incomingMessages.handle(payload);
  }
}
