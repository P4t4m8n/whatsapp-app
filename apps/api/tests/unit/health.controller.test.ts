import { ServiceUnavailableException } from "@nestjs/common";

import { PrismaService } from "../../src/prisma.service.js";
import { HealthController } from "../../src/shared/health/health.controller.js";

function makeController(queryRaw: () => Promise<unknown>): HealthController {
  return new HealthController({ $queryRaw: queryRaw } as unknown as PrismaService);
}

describe("HealthController", () => {
  it("reports ok when the database answers", async () => {
    const controller = makeController(() => Promise.resolve([{ "?column?": 1 }]));

    await expect(controller.check()).resolves.toEqual({ status: "ok", database: "up" });
  });

  it("answers 503 with the database marked down when the query fails", async () => {
    const controller = makeController(() => Promise.reject(new Error("connection refused")));

    const error: unknown = await controller.check().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as ServiceUnavailableException).getResponse()).toEqual({
      status: "error",
      database: "down",
    });
  });
});
