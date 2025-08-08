import { Module, Logger } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { PeatioService } from '../../shared/services/peatio.service';
import { Members } from '../../shared/database/peatio_production/entities/Members';
import { Accounts } from '../../shared/database/peatio_production/entities/Accounts';
import { Currencies } from '../../shared/database/peatio_production/entities/Currencies';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { Blockchains } from 'src/shared/database/peatio_production/entities/Blockchains';
import { Deposits } from 'src/shared/database/peatio_production/entities/Deposits';
import { ReferralConnectionsService } from 'src/shared/services/referral/connections.service';
import { Connections } from 'src/shared/database/referral_production/entities/Connections';
import { Distribution } from 'src/shared/database/referral_production/entities/Distribution';
import { RewardHistory } from 'src/shared/database/referral_production/entities/RewardHistory';
import { ReferralConfigService } from 'src/shared/services/referral/config.service';
import { ReferralDistributionsService } from 'src/shared/services/referral/distributions.service';
import { Config } from 'src/shared/database/referral_production/entities/Config';
import { RewardConfig } from 'src/shared/database/referral_production/entities/RewardConfig';
import { RewardConfigService } from 'src/shared/services/referral/reward-config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Config, Connections, Distribution, RewardHistory, RewardConfig],
      'referralConnection'
    ),
    TypeOrmModule.forFeature(
      [Members, Accounts, Currencies, Withdraws, Blockchains, Deposits],
      'peatioConnection'
    ),
  ],
  controllers: [AdminController],
  providers: [
    PeatioService,
    ReferralConnectionsService,
    ReferralConfigService,
    ReferralDistributionsService,
    RewardConfigService,
    Logger,
  ],
})
export class AdminModule {}
