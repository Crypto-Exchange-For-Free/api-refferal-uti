import { Injectable } from '@nestjs/common';
import { format, formatDistanceToNow } from 'date-fns';
import { hideEmailCharacters, hideIDCharacters } from 'src/shared/helpers/hide';
import { ReferralConnectionsService } from 'src/shared/services/referral/connections.service';
import { ReferralDistributionsService } from 'src/shared/services/referral/distributions.service';
import { times } from 'number-precision';
import { toLower, toNumber } from 'lodash';
import _toString from 'lodash/toString';
import { PeatioService } from 'src/shared/services/peatio.service';
import { getRewardBalance } from 'src/shared/helpers/distribution';
import { RewardHistoryService } from 'src/shared/services/referral/reward-history.service';

@Injectable()
export class UserService {
  constructor(
    private readonly peatioService: PeatioService,
    private readonly referralConnectionsService: ReferralConnectionsService,
    private readonly referralDistributionsService: ReferralDistributionsService,
    private readonly rewardHistoryService: RewardHistoryService
  ) {}

  async fetchReferralHistory(uid: string) {
    try {
      const referralList =
        await this.referralConnectionsService.getReferralConnections(uid);
      const result = referralList.map((referral) => {
        return {
          id: referral.connectionId,
          email: hideEmailCharacters(referral.referralEmail),
          uid: hideIDCharacters(referral.referralUid),
          date: `${formatDistanceToNow(new Date(referral.referralDate), {
            addSuffix: true,
          })} - ${format(new Date(referral.referralDate), 'MM/dd/yyyy')}`,
        };
      });

      return result;
    } catch (error) {
      return [];
    }
  }

  async fetchUserCommission(
    uid: string,
    options?: { month: number; year: number }
  ) {
    const [currencies, distributions] = await Promise.all([
      this.peatioService.getAllCurrencies(),
      this.referralDistributionsService.getDistributions(uid, null, options),
    ]);
    const tradedReferralIds = [];
    const list = distributions.map(({ connection, ...distribution }) => {
      const currency = currencies.find(
        (cur) => toLower(cur.id) === toLower(distribution.tradeCurrency)
      );

      if (!tradedReferralIds.includes(connection.referralUid)) {
        tradedReferralIds.push(connection.referralUid);
      }

      const total = getRewardBalance(
        toNumber(distribution.tradeValue),
        toNumber(distribution.commissionRate)
      );

      return {
        id: distribution.id,
        referral_email: hideEmailCharacters(connection.referralEmail),
        referral_uid: hideIDCharacters(connection.referralUid),
        total: toNumber(total),
        currency_id: toLower(distribution.tradeCurrency),
        currency_icon: currency?.iconUrl || '',
        date: `${formatDistanceToNow(new Date(distribution.createdAt), {
          addSuffix: true,
        })} - ${format(new Date(distribution.createdAt), 'MM/dd/yyyy')}`,
        usd_value: times(
          toNumber(total),
          toNumber(distribution?.currencyPrice)
        ),
        status: distribution.status,
        createdAt: distribution.createdAt,
      };
    });

    return {
      list,
      tradedReferralCount: tradedReferralIds.length,
    };
  }

  async fetchRewardHistories(uid: string) {
    const response = await this.rewardHistoryService.getRewardHistories(uid);
    return response.map((reward) => {
      return {
        id: reward.id,
        top: reward.top,
        reward_amount: toNumber(reward.rewardAmount),
        currency_id: reward.rewardCurrencyId,
        season: reward.season,
        date: `${formatDistanceToNow(new Date(reward.createdAt), {
          addSuffix: true,
        })} - ${format(new Date(reward.createdAt), 'MM/dd/yyyy')}`,
        status: reward.status,
      };
    });
  }
}
