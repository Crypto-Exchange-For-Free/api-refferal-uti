import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accounts } from 'src/shared/database/peatio_production/entities/Accounts';
import { Blockchains } from 'src/shared/database/peatio_production/entities/Blockchains';
import { Currencies } from 'src/shared/database/peatio_production/entities/Currencies';
import { Deposits } from 'src/shared/database/peatio_production/entities/Deposits';
import { Members } from 'src/shared/database/peatio_production/entities/Members';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { PeatioService } from 'src/shared/services/peatio.service';
import { ttcontroller } from './test.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Members, Accounts, Currencies, Withdraws, Blockchains, Deposits],
      'peatioConnection'
    ),
  ],
  controllers: [ttcontroller],
  providers: [PeatioService, Logger],
  exports: [],
})
export class HostModule {}
