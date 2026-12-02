import { createHmac } from "node:crypto";

import { ExecutionContext, ForbiddenException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { WebhookSignatureGuard } from "../../../../src/features/messaging/webhook-signature.guard.js";

const APP_SECRET = "test-app-secret";
const BODY = Buffer.from(JSON.stringify({ object: "whatsapp_business_account" }));

function sign(body: Buffer, secret = APP_SECRET): string {
  return "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
}

function makeGuard(appSecret: string | undefined = APP_SECRET): WebhookSignatureGuard {
  return new WebhookSignatureGuard({ get: () => appSecret } as unknown as ConfigService);
}

function makeContext(signature: unknown, rawBody: Buffer | undefined = BODY): ExecutionContext {
  const request = { headers: { "x-hub-signature-256": signature }, rawBody };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe("WebhookSignatureGuard", () => {
  it("lets through a body signed with the app secret", () => {
    expect(makeGuard().canActivate(makeContext(sign(BODY)))).toBe(true);
  });

  it("rejects a signature made with a different secret", () => {
    const context = makeContext(sign(BODY, "someone-elses-secret"));

    expect(() => makeGuard().canActivate(context)).toThrow(ForbiddenException);
  });

  it("rejects a body that was changed after it was signed", () => {
    const context = makeContext(sign(BODY), Buffer.from('{"object":"tampered"}'));

    expect(() => makeGuard().canActivate(context)).toThrow(ForbiddenException);
  });

  it("rejects a request without the signature header", () => {
    expect(() => makeGuard().canActivate(makeContext(undefined))).toThrow(ForbiddenException);
  });

  it("rejects a signature of the wrong length without crashing", () => {
    expect(() => makeGuard().canActivate(makeContext("sha256=abc"))).toThrow(ForbiddenException);
  });

  it("rejects a request whose raw body is missing", () => {
    const request = { headers: { "x-hub-signature-256": sign(BODY) } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    expect(() => makeGuard().canActivate(context)).toThrow(ForbiddenException);
  });

  it("rejects everything when the app secret is not configured", () => {
    const signedWithEmptySecret = sign(BODY, "");

    expect(() => makeGuard("").canActivate(makeContext(signedWithEmptySecret))).toThrow(
      ForbiddenException,
    );
  });
});
