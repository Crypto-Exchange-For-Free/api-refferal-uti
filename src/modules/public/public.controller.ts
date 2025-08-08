import { Controller, Get, Query, UseFilters } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import _get from 'lodash/get';
import _toString from 'lodash/toString';
import Redis from 'ioredis';
import { InjectRedis } from '@liaoliaots/nestjs-redis';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import NP from 'number-precision';
import { hideIDCharacters } from 'src/shared/helpers/hide';
import { ReferralRankingService } from 'src/shared/services/referral/ranking.service';
import { PackageService } from 'src/shared/services/package.service';
import { RewardConfigService } from 'src/shared/services/referral/reward-config.service';
import { toLower, toNumber, toUpper } from 'lodash';
import { PeatioService } from 'src/shared/services/peatio.service';
import { format } from 'date-fns';

NP.enableBoundaryChecking(false);

@ApiTags('Public Controller')
@Controller('public') // Use lowercase for the route path
export class PublicController {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly referralRankingService: ReferralRankingService,
    private readonly packageService: PackageService,
    private readonly rewardConfigService: RewardConfigService,
    private readonly peatioService: PeatioService
  ) {}

  @Get('version')
  @UseFilters(HttpExceptionFilter)
  getVersion() {
    return this.packageService.getVersion();
  }

  @Get('top-trade-ranks')
  @ApiQuery({
    name: 'removeCache',
    required: false,
    type: Boolean,
    description: 'Remove the cache',
  })
  @ApiQuery({
    name: 'hidden',
    required: false,
    type: Boolean,
    description: 'Hide the ID characters',
  })
  @UseFilters(HttpExceptionFilter)
  async fetchTopRanks(
    @Query('removeCache') removeCache: string,
    @Query('hidden') hidden: string
  ) {
    const removeCacheBoolean = removeCache === 'true';
    const [rewardConfigs, { data: ranks, cached }, currencies] =
      await Promise.all([
        this.rewardConfigService.getRewardConfigs({
          useCache: !removeCacheBoolean,
        }),
        this.referralRankingService.getRanks({
          removeCache: removeCacheBoolean,
        }),
        this.peatioService.getAllCurrencies(),
      ]);

    const data = rewardConfigs.map((item) => {
      const currency = currencies.find(
        (currency) => currency.id === item.currencyId
      );

      const rank = ranks.find(
        (rank) => toNumber(rank.top) === toNumber(item.id)
      );
      const uid = rank
        ? hidden === 'false'
          ? rank.uid
          : hideIDCharacters(rank.uid)
        : '-----';

      return {
        top: item.id,
        uid,
        total_trade_amount: `$${rank?.total_trade_amount || 0}`,
        reward: `${item.rewardAmount} ${toUpper(item.currencyId)}`,
        currency_icon: currency?.iconUrl || '',
        currency_alt: toLower(item.currencyId) || '',
        distribute_date: `${format(new Date(), 'yyyy-MM')}-29`,
      };
    });

    return {
      cached,
      data,
    };
  }
}
