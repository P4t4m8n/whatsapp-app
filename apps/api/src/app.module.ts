import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { MessagingModule } from "./features/messaging/messaging.module.js";
import { PrismaService } from "./prisma.service.js";
import { HealthController } from "./shared/health/health.controller.js";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: "../../.env" }), MessagingModule],
  controllers: [AppController, HealthController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
