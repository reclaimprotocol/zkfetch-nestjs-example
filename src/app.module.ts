import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ReclaimService } from './reclaim.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, ReclaimService],
})
export class AppModule {}
