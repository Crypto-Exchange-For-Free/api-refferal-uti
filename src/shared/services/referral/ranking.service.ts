import { InjectRedis } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { PeatioService } from '../peatio.service';
import { ReferralConnectionsService } from './connections.service';
import { ReferralDistributionsService } from './distributions.service';
import { groupBy, toLower, toNumber } from 'lodash';
import { plus, times, enableBoundaryChecking } from 'number-precision';
import { REFERRAL_TOP_TRADE_RANKS_CACHE_KEY } from 'src/shared/constants/cacheKey';
import { getTTL } from 'src/shared/utils/getTTL';
import { getRewardBalance } from 'src/shared/helpers/distribution';

enableBoundaryChecking(false);

@Injectable()
export class ReferralRankingService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly peatioService: PeatioService,
    private readonly referralConnectionsService: ReferralConnectionsService,
    private readonly referralDistributionService: ReferralDistributionsService
  ) {}

  async getRanks({ removeCache = false }) {
    const cached = await this.redis.get(REFERRAL_TOP_TRADE_RANKS_CACHE_KEY);

    if (cached && !removeCache) {
      return {
        data: JSON.parse(cached),
        cached: true,
      };
    }

    const currencies = await this.peatioService.getAllCurrencies();
    const distributionsInCurrentMonth =
      await this.referralDistributionService.getDistributionsInCurrentMonth();
    const groupedDistribution = groupBy(distributionsInCurrentMonth, 'mainId');

    const mainIds = Object.keys(groupedDistribution);
    const calculatedTotalTradeAmounts = mainIds.map((mainId) => {
      const distributions = groupedDistribution[mainId];
      const totalAmount = distributions.reduce((acc, distribution) => {
        const currency = currencies.find(
          (currency) =>
            toLower(currency.id) === toLower(distribution.tradeCurrency)
        );

        if (!currency) return acc;

        const total = getRewardBalance(
          toNumber(distribution.tradeValue),
          toNumber(distribution.commissionRate)
        );

        return plus(acc, times(total, currency.price));
      }, 0);

      return {
        mainId,
        totalAmount,
      };
    });
    const sortedTotalTradeAmounts = calculatedTotalTradeAmounts.sort(
      (a, b) => b.totalAmount - a.totalAmount
    );
    const allConnections =
      await this.referralConnectionsService.getAllConnections();
    const result = sortedTotalTradeAmounts.map((rank, index) => {
      const connection = allConnections.find(
        (connection) => toNumber(connection.mainId) === toNumber(rank.mainId)
      );

      return {
        top: index + 1,
        uid: connection?.mainUid,
        member_id: connection?.mainId,
        total_trade_amount: toNumber(rank.totalAmount).toFixed(2),
      };
    });

    await this.redis.set(
      REFERRAL_TOP_TRADE_RANKS_CACHE_KEY,
      JSON.stringify(result),
      'EX',
      getTTL(0.25)
    );

    return {
      data: result,
      cached: false,
    };
  }
}
