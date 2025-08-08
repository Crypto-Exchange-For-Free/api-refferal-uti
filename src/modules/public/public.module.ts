import { Module, Logger } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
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
import { ReferralDistributionsService } from 'src/shared/services/referral/distributions.service';
import { ReferralConfigService } from 'src/shared/services/referral/config.service';
import { Config } from 'src/shared/database/referral_production/entities/Config';
import { PublicController } from './public.controller';
import { ReferralRankingService } from 'src/shared/services/referral/ranking.service';
import { PackageService } from 'src/shared/services/package.service';
import { RewardConfigService } from 'src/shared/services/referral/reward-config.service';
import { RewardConfig } from 'src/shared/database/referral_production/entities/RewardConfig';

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
  controllers: [PublicController],
  providers: [
    ReferralConfigService,
    PeatioService,
    ReferralConnectionsService,
    ReferralDistributionsService,
    ReferralRankingService,
    RewardConfigService,
    PackageService,
    Logger,
  ],
})
export class PublicModule {}
