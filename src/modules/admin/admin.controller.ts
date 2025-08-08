import {
  Controller,
  Get,
  UseFilters,
  Body,
  Put,
  Post,
  BadRequestException,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import _get from 'lodash/get';
import _toString from 'lodash/toString';

import { HttpExceptionFilter } from '../../shared/http-exception.filter';
import { PeatioService } from 'src/shared/services/peatio.service';
import { ReferralConnectionsService } from 'src/shared/services/referral/connections.service';
import { format, formatDistance, subDays } from 'date-fns';
import { groupBy, toLower, toNumber } from 'lodash';
import { ReferralConfigService } from 'src/shared/services/referral/config.service';
import { ReferralDistributionsService } from 'src/shared/services/referral/distributions.service';
import { UpdateReferralConfigDto } from './dto/UpdateReferralConfig';
import { RewardConfigService } from 'src/shared/services/referral/reward-config.service';
import { CreateReferralRewardDto } from './dto/CreateReferralReward';
import { InjectRedis } from '@liaoliaots/nestjs-redis';
import Redis from 'ioredis';
import { REFERRAL_CRONJOB_CACHE_KEY } from 'src/shared/constants/cacheKey';
import {
  getCurrencyDistributuionStatistics,
  getDistributionHistory,
} from 'src/shared/helpers/distribution';

@ApiTags('Admin Controller')
@Controller('admin') // Use lowercase for the route path
export class AdminController {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly peatioService: PeatioService,
    private readonly referallConnectionsService: ReferralConnectionsService,
    private readonly referallDistributionsService: ReferralDistributionsService,
    private readonly referallConfigService: ReferralConfigService,
    private readonly rewardConfigService: RewardConfigService
  ) {}

  @Get('config')
  @UseFilters(HttpExceptionFilter)
  getConfig() {
    return this.referallConfigService.getConfig();
  }

  @Put('config')
  @UseFilters(HttpExceptionFilter)
  async updateConfig(@Body() body: UpdateReferralConfigDto) {
    return this.referallConfigService.updateConfig({
      commissionRate: body.commissionRate,
    });
  }

  @Get('dashboard')
  @UseFilters(HttpExceptionFilter)
  async getAnalytics() {
    const now = new Date();
    const fromDate = subDays(now, 30);
    const fromDateArrayToNow = Array.from({ length: 30 }, (_, i) =>
      subDays(now, i)
    );

    const numberOfReferrals =
      await this.referallConnectionsService.scanReferralsFromDate(fromDate);
    const groupedReferralsByDate = groupBy(numberOfReferrals, (referral) => {
      return format(referral.referralDate, 'yyyy-MM-dd');
    });
    const chartsData = fromDateArrayToNow.reverse().map((date) => {
      const formattedDate = format(date, 'yyyy-MM-dd');
      return {
        date: formattedDate,
        referrals: groupedReferralsByDate[formattedDate] || [],
      };
    });

    const config = await this.referallConfigService.getConfig();
    const [
      referralScanReferral,
      referralScanCommision,
      referralDistributeReward,
    ] = await Promise.all([
      this.redis.get(REFERRAL_CRONJOB_CACHE_KEY.REFERRAL_SCAN_REFERRAL),
      this.redis.get(REFERRAL_CRONJOB_CACHE_KEY.REFERRAL_SCAN_COMMISION),
      this.redis.get(REFERRAL_CRONJOB_CACHE_KEY.REFERRAL_DISTRIBUTE_REWARD),
    ]);

    return {
      charts: {
        labels: chartsData.map((data) => format(data.date, 'dd/MM')),
        data: chartsData.map((data) => data.referrals.length),
      },
      config: {
        commissionRate: config.commissionRate,
      },
      totalReferralsToday: numberOfReferrals.filter(
        (referral) =>
          format(referral.createdAt, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd')
      ).length,
      cronjobStatus: {
        scanReferral: formatDistance(
          new Date(toNumber(referralScanReferral)),
          new Date(),
          { addSuffix: true }
        ),
        scanCommision: formatDistance(
          new Date(toNumber(referralScanCommision)),
          new Date(),
          { addSuffix: true }
        ),
        distributeReward: formatDistance(
          new Date(toNumber(referralDistributeReward)),
          new Date(),
          { addSuffix: true }
        ),
      },
    };
  }

  @Get('rewards')
  @UseFilters(HttpExceptionFilter)
  getReferralRewards() {
    return this.rewardConfigService.getRewardConfigs();
  }

  @Post('create-reward')
  @UseFilters(HttpExceptionFilter)
  async createReward(@Body() body: CreateReferralRewardDto) {
    try {
      if (!body.amount) {
        throw new BadRequestException('Invalid amount');
      }

      const rewards = await this.rewardConfigService.getRewardConfigs();
      let latestId = 0;

      if (rewards.length > 0) {
        const latestReward = rewards[rewards.length - 1];
        latestId = latestReward.id;
      }

      const currency = await this.peatioService.getCurrency(
        toLower(body.currencyId)
      );

      if (!currency) {
        throw new BadRequestException('Invalid currency in peatio');
      }

      await this.rewardConfigService.createReward(
        latestId + 1,
        body.amount,
        body.currencyId
      );

      return { message: 'Create successfully!' };
    } catch (error) {
      throw new BadRequestException(error?.message || 'Error');
    }
  }

  @Delete('delete-reward/:id')
  @UseFilters(HttpExceptionFilter)
  async deleteReward(@Param('id') id: string) {
    const rewards = await this.getReferralRewards();

    if (rewards.length === 0) {
      throw new BadRequestException('No rewards');
    }

    const latestReward = rewards[rewards.length - 1];
    const latestId = latestReward.id;

    if (toNumber(id) === toNumber(latestId)) {
      await this.rewardConfigService.deleteReward(latestId);
      return 'Deleted';
    } else {
      throw new BadRequestException('Only allow to delete the lastest reward');
    }
  }

  @Get('distributions-statistic')
  @ApiQuery({
    name: 'date',
    required: false,
    type: 'string',
    example: format(new Date(), 'yyyy-MM-dd'),
  })
  @UseFilters(HttpExceptionFilter)
  async getDistributionsAnalytic(@Query('date') date: string) {
    const [distributions, currencies, connections] = await Promise.all([
      this.referallDistributionsService.getDistributionsInCurrentMonth(),
      this.peatioService.getAllCurrencies(),
      this.referallConnectionsService.getAllConnections(),
    ]);
    const groupedByDate = groupBy(distributions, (distribution) => {
      return format(distribution.createdAt, 'yyyy-MM-dd');
    });
    const dateKeys = Object.keys(groupedByDate);
    const analytics = dateKeys.map((date) => {
      return {
        date,
        currency_distribution: getCurrencyDistributuionStatistics(
          groupedByDate[date],
          currencies
        ),
        distributions: getDistributionHistory(
          groupedByDate[date],
          connections,
          currencies
        ),
      };
    });

    return analytics;
  }
}
