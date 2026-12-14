import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { DisclosureService } from "./disclosure.service";

@Module({
  controllers: [AdminController],
  providers: [AdminService, DisclosureService],
  exports: [AdminService, DisclosureService],
})
export class AdminModule {}
