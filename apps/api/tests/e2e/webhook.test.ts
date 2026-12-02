import { createHmac } from "node:crypto";

import { INestApplication } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types.js";

import { MessagingModule } from "../../src/features/messaging/messaging.module.js";

const APP_SECRET = "e2e-app-secret";
const VERIFY_TOKEN = "e2e-verify-token";

function sign(body: string): string {
  return "sha256=" + createHmac("sha256", APP_SECRET).update(body).digest("hex");
}

describe("Webhook (e2e)", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          ignoreEnvVars: true,
          load: [() => ({ WA_APP_SECRET: APP_SECRET, WA_VERIFY_TOKEN: VERIFY_TOKEN })],
        }),
        MessagingModule,
      ],
    }).compile();

    // The same option main.ts sets: the signature is checked on the raw bytes.
    app = moduleFixture.createNestApplication({ rawBody: true });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it("GET /webhook answers Meta's verification with the challenge", () => {
    return request(app.getHttpServer())
      .get("/webhook")
      .query({
        "hub.mode": "subscribe",
        "hub.verify_token": VERIFY_TOKEN,
        "hub.challenge": "1158201444",
      })
      .expect(200)
      .expect("1158201444");
  });

  it("GET /webhook rejects a wrong verify token", () => {
    return request(app.getHttpServer())
      .get("/webhook")
      .query({
        "hub.mode": "subscribe",
        "hub.verify_token": "wrong",
        "hub.challenge": "1158201444",
      })
      .expect(403);
  });

  it("POST /webhook accepts a correctly signed message", () => {
    const body = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                contacts: [{ profile: { name: "Test Customer" }, wa_id: "972500000000" }],
                messages: [
                  {
                    from: "972500000000",
                    id: "wamid.E2E",
                    timestamp: "1796230109",
                    type: "text",
                    text: { body: "Hi" },
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    return request(app.getHttpServer())
      .post("/webhook")
      .set("Content-Type", "application/json")
      .set("X-Hub-Signature-256", sign(body))
      .send(body)
      .expect(200);
  });

  it("POST /webhook rejects a wrong signature", () => {
    const body = JSON.stringify({ object: "whatsapp_business_account", entry: [] });

    return request(app.getHttpServer())
      .post("/webhook")
      .set("Content-Type", "application/json")
      .set("X-Hub-Signature-256", sign(body + " "))
      .send(body)
      .expect(403);
  });

  it("POST /webhook rejects a request without a signature", () => {
    return request(app.getHttpServer())
      .post("/webhook")
      .send({ object: "whatsapp_business_account", entry: [] })
      .expect(403);
  });
});
