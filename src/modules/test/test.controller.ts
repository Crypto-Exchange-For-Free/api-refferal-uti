import {
  Controller,
  Logger,
  Get,
  CACHE_MANAGER,
  Inject,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import NP from 'number-precision';
import { Cache } from 'cache-manager';
import { Test } from '@nestjs/testing';
import { PeatioService } from 'src/shared/services/peatio.service';

NP.enableBoundaryChecking(false);

@ApiTags('Test')
@Controller('Test')
export class ttcontroller {
  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    private readonly peaioService: PeatioService,
    private readonly logger: Logger = new Logger(Test.name)
  ) {}
  @Get()
  async getEthFeeAllCurrecnies() {
    return this.peaioService.getAllCurrencies();
  }
}
