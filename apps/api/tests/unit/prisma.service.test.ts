import { ConfigService } from "@nestjs/config";

import { PrismaService } from "../../src/prisma.service.js";

describe("PrismaService", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("refuses to start when DATABASE_URL is missing", () => {
    vi.stubEnv("DATABASE_URL", undefined);

    expect(() => new PrismaService(new ConfigService({}))).toThrow(/DATABASE_URL/);
  });

  it("disconnects cleanly when the module is destroyed", async () => {
    const service = new PrismaService(
      new ConfigService({ DATABASE_URL: "postgresql://user:password@localhost:5432/unused" }),
    );

    await expect(service.onModuleDestroy()).resolves.toBeUndefined();
  });
});
