import { createHmac, timingSafeEqual } from "node:crypto";

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  type RawBodyRequest,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request } from "express";

const SIGNATURE_HEADER = "x-hub-signature-256";
const SIGNATURE_PREFIX = "sha256=";

/**
 * Lets a webhook through only when Meta signed it with our app secret.
 * the signature covers the exact bytes Meta sent.
 */
@Injectable()
export class WebhookSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RawBodyRequest<Request>>();
    const appSecret = this.config.get<string>("WA_APP_SECRET");
    const received = request.headers[SIGNATURE_HEADER];

    // An empty secret must never count as valid: anyone could sign with it.
    if (!appSecret || typeof received !== "string" || !request.rawBody) {
      throw new ForbiddenException("Invalid webhook signature");
    }

    const expected =
      SIGNATURE_PREFIX + createHmac("sha256", appSecret).update(request.rawBody).digest("hex");

    if (!this.isSameSignature(received, expected)) {
      throw new ForbiddenException("Invalid webhook signature");
    }

    return true;
  }

  private isSameSignature(received: string, expected: string): boolean {
    const receivedBytes = Buffer.from(received);
    const expectedBytes = Buffer.from(expected);

    // timingSafeEqual throws when the lengths differ, so check that first.
    return (
      receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes)
    );
  }
}
