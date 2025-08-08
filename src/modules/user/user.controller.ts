import {
  Controller,
  Get,
  UseFilters,
  Req,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import _get from 'lodash/get';
import _toString from 'lodash/toString';
import Redis from 'ioredis';
import { InjectRedis } from '@liaoliaots/nestjs-redis';
import { HttpExceptionFilter } from '../../shared/http-exception.filter';
import { UserSession } from 'src/shared/interfaces/user-sesstion.interface';
import { UserService } from './user.service';
import { plus } from 'number-precision';
import { isEmpty, toNumber } from 'lodash';
import { REFERRAL_TOP_TRADE_RANKS_CACHE_KEY } from 'src/shared/constants/cacheKey';
import { format } from 'date-fns';
import { sleep } from 'src/shared/helpers';
import { ReferralRankingService } from 'src/shared/services/referral/ranking.service';
import { hideIDCharacters } from 'src/shared/helpers/hide';
import { getTTL } from 'src/shared/utils/getTTL';

@ApiTags('User Controller')
@Controller('user') // Use lowercase for the route path
export class UserController {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly userService: UserService,
    private readonly referralRankingService: ReferralRankingService
  ) {}

  @Get('referral-dashboard')
  @ApiQuery({ name: 'removeCache', required: false })
  @ApiQuery({
    name: 'month',
    required: false,
    type: Number,
    example: new Date().getMonth() + 1,
  })
  @ApiQuery({
    name: 'year',
    required: false,
    type: Number,
    example: new Date().getFullYear(),
  })
  @ApiQuery({
    name: 'uid',
    required: false,
    type: String,
    example: 'ID123456789',
    description: 'This is for testing purposes only',
  })
  @UseFilters(HttpExceptionFilter)
  async fetchReferralDashboardData(
    @Req() req: Request,
    @Query('removeCache') removeCache: string = 'false',
    @Query('month') month: number = new Date().getMonth() + 1,
    @Query('year') year: number = new Date().getFullYear(),
    @Query('uid') uid: string = ''
  ) {
    try {
      const userSession: UserSession = isEmpty(uid)
        ? _get(req, 'session', null)
        : { uid };

      if (!userSession || !userSession.uid) {
        throw new BadRequestException('Invalid user session');
      }

      const cacheKey = `referral-fetch:${userSession.uid}-${month}-${year}`;
      const cached = await this.redis.get(cacheKey);

      if (
        cached &&
        !isEmpty(JSON.parse(cached)) &&
        _toString(removeCache) !== 'true'
      ) {
        const data = JSON.parse(cached);

        return {
          ...data,
          cached: true,
          query: {
            month,
            year,
            uid: hideIDCharacters(userSession.uid),
          },
        };
      }

      const [
        referralHistory,
        { list: commissions, tradedReferralCount },
        { data: ranks },
        rewardHistories,
      ] = await Promise.all([
        this.userService.fetchReferralHistory(userSession.uid),
        this.userService.fetchUserCommission(userSession.uid, {
          month: toNumber(month),
          year: toNumber(year),
        }),
        this.referralRankingService.getRanks({ removeCache: false }),
        this.userService.fetchRewardHistories(userSession.uid),
      ]);

      let cachedRanks = await this.redis.get(
        REFERRAL_TOP_TRADE_RANKS_CACHE_KEY
      );

      if (!cachedRanks) {
        await sleep(3000);
        cachedRanks = await this.redis.get(REFERRAL_TOP_TRADE_RANKS_CACHE_KEY);
      }

      const currentRank = (ranks || []).find((rank) => rank.uid === userSession.uid);

      const estimated_earnings = commissions.reduce((acc, commission) => {
        return plus(acc, commission.usd_value);
      }, 0);

      const usdCommisions = commissions.map((commission) => ({
        ...commission,
        usd_value: `${commission.usd_value.toFixed(2)} USD`,
      }));

      const result = {
        cached: false,
        query: {
          month,
          year,
          uid: hideIDCharacters(userSession.uid),
        },
        referral_history: referralHistory,
        referral_count: referralHistory.length,
        commissions: usdCommisions,
        estimated_earnings: `$${estimated_earnings?.toFixed(2)}`,
        traded_referral_count: tradedReferralCount,
        rank: {
          current: currentRank?.top,
          total: ranks?.length,
        },
        reward_histories: rewardHistories.map((reward) => ({
          ...reward,
          reward_amount: toNumber(reward.reward_amount),
        })),
        today_commissions: usdCommisions.filter(
          (commission) =>
            format(new Date(), 'yyyy-MM-dd') ===
            format(new Date(commission.createdAt), 'yyyy-MM-dd')
        ),
      };

      await this.redis.set(cacheKey, JSON.stringify(result), 'EX', getTTL(0.25));

      return result;
    } catch (error) {
      throw new BadRequestException(error?.message || 'Invalid request');
    }
  }
}
