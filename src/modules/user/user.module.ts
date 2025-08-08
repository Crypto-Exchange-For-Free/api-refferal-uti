import { Module, Logger } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { PeatioService } from '../../shared/services/peatio.service';
import { Members } from '../../shared/database/peatio_production/entities/Members';
import { Accounts } from '../../shared/database/peatio_production/entities/Accounts';
import { Currencies } from '../../shared/database/peatio_production/entities/Currencies';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { Blockchains } from 'src/shared/database/peatio_production/entities/Blockchains';
import { Deposits } from 'src/shared/database/peatio_production/entities/Deposits';
import { UserController } from './user.controller';
import { ReferralConnectionsService } from 'src/shared/services/referral/connections.service';
import { Connections } from 'src/shared/database/referral_production/entities/Connections';
import { Distribution } from 'src/shared/database/referral_production/entities/Distribution';
import { RewardHistory } from 'src/shared/database/referral_production/entities/RewardHistory';
import { ReferralDistributionsService } from 'src/shared/services/referral/distributions.service';
import { ReferralConfigService } from 'src/shared/services/referral/config.service';
import { Config } from 'src/shared/database/referral_production/entities/Config';
import { UserService } from './user.service';
import { RewardHistoryService } from 'src/shared/services/referral/reward-history.service';
import { TrashDistribution } from 'src/shared/database/referral_production/entities/TrashDistribution';
import { ReferralRankingService } from 'src/shared/services/referral/ranking.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Config, Connections, Distribution, RewardHistory, TrashDistribution],
      'referralConnection'
    ),
    TypeOrmModule.forFeature(
      [Members, Accounts, Currencies, Withdraws, Blockchains, Deposits],
      'peatioConnection'
    ),
  ],
  controllers: [UserController],
  providers: [
    ReferralConfigService,
    PeatioService,
    ReferralConnectionsService,
    ReferralDistributionsService,
    RewardHistoryService,
    ReferralRankingService,
    UserService,
    Logger,
  ],
})
export class UserModule {}
