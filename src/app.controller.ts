import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ReclaimService } from './reclaim.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly reclaimService: ReclaimService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('generateProof')
  async generateProof() {
    return await this.reclaimService.generateProof();
  }
}
